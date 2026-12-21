package br.com.ites.server.services.Ites;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class DemandService {
    private static final int REVIEW_PAGE_SIZE = 100;
    private static final Set<String> URGENCIES = Set.of("LOW", "MEDIUM", "HIGH");
    private static final Set<String> STATUSES = Set.of("Pendente", "Aceita para atendimento", "Em atendimento",
            "Concluída", "Recusada", "Cancelada");
    private static final Set<String> OPEN_STATUSES = Set.of("Pendente", "Aceita para atendimento", "Em atendimento");

    private final JdbcTemplate jdbc;
    private final ItesAccessService access;

    public DemandService(JdbcTemplate jdbc, ItesAccessService access) {
        this.jdbc = jdbc;
        this.access = access;
    }

    public record NewDemand(UUID organizationId, String capacity, String capacityOther,
                            String service, String description, String urgency) {}
    public record Decision(String status, String justification, String completionNote, String expectedStatus) {}
    public record Assignment(UUID assigneeId, UUID expectedAssigneeId) {}
    public record ReviewPage(List<Map<String, Object>> rows, boolean hasNext) {}

    public Map<String, Object> create(UUID userId, NewDemand request) {
        if (request == null || request.capacity() == null || request.service() == null
                || request.description() == null || request.urgency() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Dados obrigatórios ausentes");
        }
        if (request.organizationId() != null) {
            Boolean associated = jdbc.queryForObject("""
                    SELECT EXISTS(SELECT 1 FROM organization_memberships WHERE organization_id=? AND user_id=? AND state='ACTIVE')
                    """, Boolean.class, request.organizationId(), userId);
            if (!Boolean.TRUE.equals(associated)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Organização não associada ao solicitante");
            }
        }
        String description = trimWhitespace(request.description());
        String capacityOther = request.capacityOther() == null ? null : trimWhitespace(request.capacityOther());
        if (description.codePointCount(0, description.length()) < 10) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A descrição deve ter pelo menos 10 caracteres.");
        }
        if ("OTHER".equals(request.capacity()) && (capacityOther == null || capacityOther.isEmpty())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Descreva sua condição.");
        }
        UUID id = UUID.randomUUID();
        try {
            jdbc.update("""
                    INSERT INTO demands(id,requester_id,organization_id,capacity,capacity_other,service,description,urgency)
                    VALUES(?,?,?,?,?,?,?,?)
                    """, id, userId, request.organizationId(), request.capacity(), capacityOther,
                    request.service(), description, request.urgency());
        } catch (org.springframework.dao.DataIntegrityViolationException error) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Dados da demanda inválidos", error);
        }
        return getOwned(userId, id);
    }

    private static String trimWhitespace(String value) {
        return value.replaceAll("(?U)^\\s+|\\s+$", "");
    }

    public List<Map<String, Object>> listOwned(UUID userId) {
        return listOwned(userId, 0);
    }

    public List<Map<String, Object>> listOwned(UUID userId, int page) {
        return jdbc.queryForList("""
                SELECT d.id,d.code,d.capacity,d.service,d.description,d.urgency,d.status,d.organization_id,d.created_at,d.updated_at,
                       (SELECT e.justification FROM demand_events e WHERE e.demand_id=d.id ORDER BY e.occurred_at DESC LIMIT 1) AS decision_justification
                FROM demands d WHERE requester_id=? ORDER BY d.created_at DESC, d.id DESC LIMIT 100 OFFSET ?
                """, userId, pageOffset(page));
    }

    public Map<String, Object> getOwned(UUID userId, UUID id) {
        List<Map<String, Object>> rows = jdbc.queryForList("""
                SELECT d.id,d.code,d.capacity,d.capacity_other,d.service,d.description,d.urgency,d.status,
                       d.organization_id,d.completion_note,d.created_at,d.updated_at,
                       (SELECT e.justification FROM demand_events e WHERE e.demand_id=d.id ORDER BY e.occurred_at DESC LIMIT 1) AS decision_justification
                FROM demands d WHERE id=? AND requester_id=?
                """, id, userId);
        if (rows.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Demanda não encontrada");
        return rows.getFirst();
    }

    public ReviewPage listForReview(UUID userId, String status, String urgency, String search, String assignment, String sort, int page) {
        access.require(userId, "demands.read");
        if ((status != null && !STATUSES.contains(status)) || (urgency != null && !URGENCIES.contains(urgency))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Filtro inválido");
        }
        String term = search == null ? "" : search.strip();
        if (term.length() > 200) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A busca deve ter até 200 caracteres");
        }
        if (!Set.of("all", "mine", "unassigned").contains(assignment)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Filtro de responsável inválido");
        }
        String order = switch (sort) {
            case "newest" -> "d.created_at DESC, d.id DESC";
            case "oldest" -> "d.created_at, d.id";
            case "urgency" -> "CASE d.urgency WHEN 'HIGH' THEN 0 WHEN 'MEDIUM' THEN 1 ELSE 2 END, d.created_at, d.id";
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ordenação inválida");
        };
        List<Map<String, Object>> rows = jdbc.queryForList("""
                SELECT d.id,d.code,d.service,d.description,d.urgency,d.status,d.review_notes,d.created_at,
                       d.completion_note,u.first_name,u.last_name,u.email,o.name AS organization_name,
                       d.assignee_id, NULLIF(concat_ws(' ', assignee.first_name, assignee.last_name), '') AS assignee_name
                FROM demands d JOIN users u ON u.id=d.requester_id
                LEFT JOIN organizations o ON o.id=d.organization_id
                LEFT JOIN users assignee ON assignee.id=d.assignee_id
                WHERE (CAST(? AS varchar) IS NULL OR d.status=?)
                  AND (CAST(? AS varchar) IS NULL OR d.urgency=?)
                  AND strpos(lower(concat_ws(' ', d.code, d.service, d.description, u.first_name, u.last_name, o.name)), lower(?)) > 0
                  AND (? = 'all' OR (? = 'mine' AND d.assignee_id = ?) OR (? = 'unassigned' AND d.assignee_id IS NULL))
                ORDER BY %s LIMIT ? OFFSET ?
                """.formatted(order), status, status, urgency, urgency, term,
                assignment, assignment, userId, assignment, REVIEW_PAGE_SIZE + 1, pageOffset(page));
        boolean hasNext = rows.size() > REVIEW_PAGE_SIZE;
        return new ReviewPage(hasNext ? rows.subList(0, REVIEW_PAGE_SIZE) : rows, hasNext);
    }

    private static final String ELIGIBLE_REVIEWER = """
            u.active AND EXISTS (
                SELECT 1 FROM app_user_roles ur
                JOIN app_role_permissions rp ON rp.role_id=ur.role_id
                WHERE ur.user_id=u.id AND rp.permission_code='demands.review'
            )
            """;

    public List<Map<String, Object>> assignees(UUID actorId) {
        access.require(actorId, "demands.assign");
        return jdbc.queryForList("""
                SELECT u.id, u.first_name, u.last_name
                FROM users u WHERE %s
                ORDER BY u.first_name, u.last_name, u.id
                """.formatted(ELIGIBLE_REVIEWER));
    }

    @Transactional
    public void assign(UUID actorId, UUID demandId, Assignment request) {
        access.require(actorId, "demands.review");
        if (request == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe o responsável");
        boolean canAssignOthers = access.hasPermission(actorId, "demands.assign");
        var rows = jdbc.queryForList("SELECT assignee_id, status FROM demands WHERE id=? FOR UPDATE", demandId);
        if (rows.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Demanda não encontrada");
        UUID current = (UUID) rows.getFirst().get("assignee_id");
        UUID next = request.assigneeId();
        if (!canAssignOthers && next != null && !next.equals(actorId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Você só pode assumir demandas para si");
        }
        if (!Objects.equals(current, request.expectedAssigneeId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "O responsável já mudou");
        }
        if (!canAssignOthers && current != null && !current.equals(actorId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "A demanda está atribuída a outro responsável");
        }
        if (!OPEN_STATUSES.contains(rows.getFirst().get("status"))) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A demanda já foi encerrada");
        }
        if (next != null && !Boolean.TRUE.equals(jdbc.queryForObject("""
                SELECT EXISTS(SELECT 1 FROM users u WHERE u.id=? AND %s)
                """.formatted(ELIGIBLE_REVIEWER), Boolean.class, next))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O responsável precisa estar ativo e ter acesso à triagem");
        }
        if (!Objects.equals(current, next)) {
            jdbc.update("UPDATE demands SET assignee_id=?, updated_at=now() WHERE id=?", next, demandId);
        }
    }

    public List<Map<String, Object>> classificationHistory(UUID userId, UUID id) {
        access.require(userId, "demands.read");
        requireDemand(id);
        return jdbc.queryForList("""
                SELECT e.id,e.previous_notes,e.notes,e.occurred_at,u.first_name,u.last_name
                FROM demand_classification_events e JOIN users u ON u.id=e.actor_id
                WHERE e.demand_id=? ORDER BY e.occurred_at DESC,e.id DESC
                """, id);
    }

    public List<Map<String, Object>> reviewHistory(UUID userId, UUID id) {
        access.require(userId, "demands.read");
        requireDemand(id);
        return jdbc.queryForList("""
                SELECT e.id, e.old_status, e.new_status, e.justification, e.occurred_at,
                       u.first_name, u.last_name
                FROM demand_events e JOIN users u ON u.id=e.actor_id
                WHERE e.demand_id=? ORDER BY e.occurred_at DESC, e.id DESC
                """, id);
    }

    private void requireDemand(UUID id) {
        if (!Boolean.TRUE.equals(jdbc.queryForObject(
                "SELECT EXISTS(SELECT 1 FROM demands WHERE id=?)", Boolean.class, id))) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Demanda não encontrada");
        }
    }

    private static long pageOffset(int page) {
        if (page < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Página inválida");
        }
        return page * (long) REVIEW_PAGE_SIZE;
    }

    @Transactional
    public void classify(UUID actorId, UUID id, String notes) {
        access.require(actorId, "demands.review");
        if (notes == null || notes.isBlank() || notes.length() > 2000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Classificação inválida");
        }
        var rows = jdbc.query("SELECT review_notes FROM demands WHERE id=? FOR UPDATE",
                (rs, index) -> rs.getString(1), id);
        if (rows.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Demanda não encontrada");
        String previous = rows.getFirst();
        String updated = trimWhitespace(notes);
        if (updated.isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Classificação inválida");
        if (!updated.equals(previous)) {
            jdbc.update("UPDATE demands SET review_notes=?, updated_at=now() WHERE id=?", updated, id);
            jdbc.update("""
                    INSERT INTO demand_classification_events(demand_id,actor_id,previous_notes,notes)
                    VALUES(?,?,?,?)
                    """, id, actorId, previous, updated);
        }
    }

    @Transactional
    public Map<String,Object> decide(UUID actorId, UUID id, Decision request) {
        access.require(actorId, "demands.decide");
        if (request == null || request.status() == null || request.justification() == null
                || request.justification().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Justificativa obrigatória");
        }
        String oldStatus = jdbc.query("SELECT status FROM demands WHERE id=? FOR UPDATE",
                rs -> rs.next() ? rs.getString(1) : null, id);
        if (oldStatus == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Demanda não encontrada");
        if (request.expectedStatus() != null && !oldStatus.equals(request.expectedStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A situação da demanda mudou");
        }
        boolean valid = switch (oldStatus) {
            case "Pendente" -> List.of("Aceita para atendimento", "Recusada", "Cancelada").contains(request.status());
            case "Aceita para atendimento" -> List.of("Em atendimento", "Cancelada").contains(request.status());
            case "Em atendimento" -> List.of("Concluída", "Cancelada").contains(request.status());
            default -> false;
        };
        if (!valid || ("Concluída".equals(request.status()) &&
                (request.completionNote() == null || request.completionNote().isBlank()))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Transição inválida ou conclusão incompleta");
        }
        jdbc.update("UPDATE demands SET status=?,completion_note=?,updated_at=now() WHERE id=?",
                request.status(), request.completionNote(), id);
        jdbc.update("""
                INSERT INTO demand_events(demand_id,actor_id,old_status,new_status,justification)
                VALUES(?,?,?,?,?)
                """, id, actorId, oldStatus, request.status(), request.justification());
        return jdbc.queryForMap("SELECT id,code,status,updated_at FROM demands WHERE id=?", id);
    }
}
