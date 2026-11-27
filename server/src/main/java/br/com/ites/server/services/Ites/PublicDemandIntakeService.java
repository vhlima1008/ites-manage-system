package br.com.ites.server.services.Ites;

import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.node.ArrayNode;

/** Registra solicitações anônimas recebidas por formulários de uma publicação ativa. */
@Service
public class PublicDemandIntakeService {
    private static final Set<String> CAPACITIES = Set.of("GROUP", "FORUM", "PARTNER", "OTHER");
    private static final Set<String> URGENCIES = Set.of("LOW", "MEDIUM", "HIGH");
    private static final Set<String> DEMAND_FIELDS = Set.of(
            "name", "email", "capacity", "capacityOther", "service", "description", "urgency");

    private final JdbcTemplate db;
    private final ObjectMapper json;

    public PublicDemandIntakeService(JdbcTemplate db, ObjectMapper json) {
        this.db = db;
        this.json = json;
    }

    @Transactional
    public void receive(UUID publicationId, int publicationVersion, UUID formVersionId,
                        String pageId, String blockId, JsonNode schema, Map<String, String> fields) {
        String name = value(fields, "name").trim();
        String email = value(fields, "email").trim();
        String capacity = value(fields, "capacity").trim();
        String capacityOther = fields.getOrDefault("capacityOther", "");
        if (capacityOther == null) capacityOther = "";
        capacityOther = capacityOther.trim();
        String service = value(fields, "service").trim();
        String description = value(fields, "description").trim();
        String urgency = value(fields, "urgency").trim();

        if (name.isBlank() || name.length() > 4000 || email.isBlank() || email.length() > 254
                || !CAPACITIES.contains(capacity) || service.isBlank() || service.length() > 100
                || description.length() < 10 || description.length() > 4000
                || !URGENCIES.contains(urgency)
                || ("OTHER".equals(capacity) && (capacityOther.isBlank() || capacityOther.length() > 4000))) {
            throw invalid();
        }

        UUID demandId = UUID.randomUUID();
        try {
            db.update("""
                    INSERT INTO demands(id, requester_id, requester_name_snapshot, requester_email_snapshot,
                                        capacity, capacity_other, service, description, urgency)
                    VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?)
                    """, demandId, name, email, capacity,
                    "OTHER".equals(capacity) ? capacityOther : null, service, description, urgency);
            db.update("""
                    INSERT INTO public_demand_intakes
                        (demand_id, publication_id, publication_version, form_version_id, page_id, block_id, answers)
                    VALUES (?, ?, ?, ?, ?, ?, ?::jsonb)
                    """, demandId, publicationId, publicationVersion, formVersionId, pageId, blockId,
                    additionalAnswers(schema, fields).toString());
            db.update("""
                    INSERT INTO demand_events(demand_id, actor_id, actor_label, old_status, new_status, justification)
                    VALUES (?, NULL, 'Formulário público', NULL, 'Pendente', 'Solicitação recebida por formulário público.')
                    """, demandId);
        } catch (org.springframework.dao.DataIntegrityViolationException error) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Dados da solicitação inválidos", error);
        }
    }

    private ArrayNode additionalAnswers(JsonNode schema, Map<String, String> fields) {
        ArrayNode answers = json.createArrayNode();
        for (JsonNode field : schema) {
            String id = field.path("id").asText();
            String answer = fields.get(id);
            if (DEMAND_FIELDS.contains(id) || answer == null || answer.isBlank()) continue;
            answers.add(json.createObjectNode()
                    .put("label", field.path("label").asText())
                    .put("value", answer));
        }
        return answers;
    }

    private static String value(Map<String, String> fields, String id) {
        String value = fields.get(id);
        if (value == null) throw invalid();
        return value;
    }

    private static ResponseStatusException invalid() {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, "Dados da solicitação inválidos");
    }
}
