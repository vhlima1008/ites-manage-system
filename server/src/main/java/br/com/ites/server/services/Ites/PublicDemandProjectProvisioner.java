package br.com.ites.server.services.Ites;

import br.com.ites.server.services.Web.Project.ProjectService;
import br.com.ites.server.services.Web.Publication.FormFieldSchema;
import br.com.ites.server.services.Web.Publication.FormResourceVersionService;
import br.com.ites.server.utils.dtos.Web.Project.CreateProjectDTO;
import java.util.List;
import java.util.UUID;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.node.ObjectNode;

@Component
@Order(3)
public class PublicDemandProjectProvisioner implements ApplicationRunner {
    private static final String PUBLIC_KEY = "ites-demandas";
    private static final String ROUTE_PREFIX = "/demandas";
    private static final String ROOT_PAGE_ID = "ites-demandas-root";
    private static final String FORM_BLOCK_ID = "ites-demandas-intake";

    private final JdbcTemplate jdbc;
    private final ObjectMapper json;
    private final ProjectService projects;
    private final FormResourceVersionService formVersions;

    public PublicDemandProjectProvisioner(JdbcTemplate jdbc, ObjectMapper json,
                                          ProjectService projects, FormResourceVersionService formVersions) {
        this.jdbc = jdbc;
        this.json = json;
        this.projects = projects;
        this.formVersions = formVersions;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments arguments) {
        jdbc.queryForList("SELECT pg_advisory_xact_lock(18304001)");
        if (publicDemandProjectExists()) return;

        List<ProvisioningAccount> administrators = jdbc.query("""
                SELECT u.id, m.organization_id FROM users u
                JOIN app_user_roles ur ON ur.user_id=u.id
                JOIN app_roles r ON r.id=ur.role_id AND r.code='ADMINISTRATOR'
                JOIN organization_memberships m ON m.user_id=u.id AND m.is_default AND m.state='ACTIVE'
                WHERE u.active ORDER BY u.created_at, u.id LIMIT 1
                """, (row, index) -> new ProvisioningAccount(
                row.getObject(1, UUID.class), row.getObject(2, UUID.class)));
        if (administrators.isEmpty()) return;

        ProvisioningAccount administrator = administrators.getFirst();
        ObjectNode document = demandProjectDocument();
        UUID projectId = projects.create(administrator.userId(), administrator.organizationId(),
                new CreateProjectDTO("Demandas", document)).id();
        if (jdbc.update("""
                UPDATE projects SET route_prefix=?, route_prefix_configured=true
                WHERE id=?
                """, ROUTE_PREFIX, projectId) != 1) {
            throw new IllegalStateException("Projeto público de demandas não encontrado após criação");
        }

        JsonNode formReferences = formVersions.snapshotReferences(
                administrator.organizationId(), projectId, document);
        UUID publicationId = UUID.randomUUID();
        jdbc.update("""
                INSERT INTO publications(id, project_id, organization_id, public_key, active, current_version,
                                         route_prefix)
                VALUES (?, ?, ?, ?, true, 1, ?)
                """, publicationId, projectId, administrator.organizationId(), PUBLIC_KEY, ROUTE_PREFIX);

        int snapshotCreated = jdbc.update("""
                INSERT INTO publication_versions(id, publication_id, project_id, version_number, document,
                    route_blueprint, project_revision, project_revision_id, route_prefix, form_references)
                SELECT ?, ?, p.id, 1, p.document, p.route_blueprint, p.revision, r.id,
                       publication.route_prefix, ?::jsonb
                FROM projects p JOIN project_revisions r
                  ON r.project_id=p.id AND r.revision_kind='DRAFT'
                JOIN publications publication ON publication.id=? AND publication.project_id=p.id
                  AND publication.active=true
                WHERE p.id=? AND r.revision_number=p.revision
                """, UUID.randomUUID(), publicationId, formReferences.toString(), publicationId, projectId);
        if (snapshotCreated != 1)
            throw new IllegalStateException("Revisão publicada do projeto de demandas não foi criada");
    }

    private boolean publicDemandProjectExists() {
        return Boolean.TRUE.equals(jdbc.queryForObject(
                "SELECT EXISTS(SELECT 1 FROM publications WHERE public_key=?)", Boolean.class, PUBLIC_KEY));
    }

    private ObjectNode demandProjectDocument() {
        ObjectNode document = json.createObjectNode();
        document.put("version", 1);
        document.put("name", "Demandas");
        document.put("activePageId", ROOT_PAGE_ID);
        document.put("rootPageId", ROOT_PAGE_ID);

        ObjectNode page = document.putArray("pages").addObject();
        page.put("id", ROOT_PAGE_ID);
        page.put("name", "Demandas");
        page.put("slug", "demandas");

        ObjectNode form = page.putArray("blocks").addObject();
        form.put("id", FORM_BLOCK_ID);
        form.put("definitionId", "form-classic");
        ObjectNode props = form.putObject("props");
        props.put("eyebrow", "ITES · IFRJ Campus Niterói");
        props.put("title", "Solicite apoio à ITES");
        props.put("description", "Conte-nos sobre a iniciativa e o apoio de que você precisa. A equipe da ITES receberá sua solicitação para análise.");
        props.put("button", "Enviar solicitação");
        props.put("formPurpose", "demand-intake");
        props.set("formFields", FormFieldSchema.demandIntakeFields(json));
        return document;
    }

    private record ProvisioningAccount(UUID userId, UUID organizationId) {}
}
