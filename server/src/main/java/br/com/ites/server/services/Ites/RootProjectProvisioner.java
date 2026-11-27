package br.com.ites.server.services.Ites;

import br.com.ites.server.services.Web.Project.ProjectService;
import br.com.ites.server.utils.dtos.Web.Project.CreateProjectDTO;
import java.util.List;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.node.ArrayNode;
import tools.jackson.databind.node.ObjectNode;

/** Provisiona e reconcilia o estado inicial do projeto raiz sem reescrever versões anteriores. */
@Component
@Order(2)
public class RootProjectProvisioner implements ApplicationRunner {
    private static final String DEFAULT_THEME = """
            {
              "preset":"Base","mode":"light",
              "light":{"primary":"#006dc8","secondary":"#f3f4f6","accent":"#cfe9fd","background":"#f3f4f6","foreground":"#111827","card":"#ffffff","border":"#e5e7eb","muted":"#5b6882","success":"#16803d","destructive":"#dc2626"},
              "dark":{"primary":"#009afc","secondary":"#282828","accent":"#303030","background":"#171717","foreground":"#f4f4f4","card":"#202020","border":"#383838","muted":"#b8b8b8","success":"#4ade80","destructive":"#f87171"},
              "headingFont":"Inter Variable","bodyFont":"Inter Variable","headingSize":100,"bodySize":100,"lineHeight":1.5,"letterSpacing":0,"radius":8,"shadow":0
            }
            """;

    private final JdbcTemplate jdbc;
    private final ObjectMapper json;
    private final ProjectService projects;

    public RootProjectProvisioner(JdbcTemplate jdbc, ObjectMapper json, ProjectService projects) {
        this.jdbc = jdbc;
        this.json = json;
        this.projects = projects;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments arguments) throws Exception {
        jdbc.query("SELECT pg_advisory_xact_lock(18304001)", resultSet -> {
            resultSet.next();
            return null;
        });
        List<UUID> rootIds = jdbc.query("SELECT id FROM projects WHERE site_role = 'ROOT' FOR UPDATE",
                (row, index) -> row.getObject(1, UUID.class));
        if (!rootIds.isEmpty()) {
            reconcileRoot(rootIds.getFirst());
            return;
        }
        provisionRoot();
    }

    private void provisionRoot() throws Exception {
        var administrators = jdbc.query("""
                SELECT u.id, membership.organization_id FROM users u
                JOIN app_user_roles user_role ON user_role.user_id = u.id
                JOIN app_roles role ON role.id = user_role.role_id AND role.code = 'ADMINISTRATOR'
                JOIN organization_memberships membership ON membership.user_id = u.id
                    AND membership.is_default AND membership.state = 'ACTIVE'
                WHERE u.active ORDER BY u.created_at, u.id LIMIT 1
                """, (row, index) -> new Administrator(row.getObject(1, UUID.class),
                row.getObject(2, UUID.class)));
        if (administrators.isEmpty()) return;

        var source = jdbc.query("""
                SELECT version.document::text FROM institutional_pages page
                JOIN institutional_page_versions version ON version.id = page.published_version_id
                WHERE page.slug = 'inicio'
                """, (row, index) -> row.getString(1));
        if (source.isEmpty()) return;

        ObjectNode document = (ObjectNode) json.readTree(source.getFirst());
        document.put("name", "ITES");
        reconcileRootDocument(document);
        removeUnpublishedInstitutionalLinks(document);
        Administrator administrator = administrators.getFirst();
        UUID projectId = projects.create(administrator.id(), administrator.organizationId(),
                new CreateProjectDTO("ITES", document)).id();
        jdbc.update("UPDATE projects SET site_role = 'ROOT', route_prefix = '/', route_prefix_configured = true WHERE id = ?",
                projectId);

        UUID publicationId = UUID.randomUUID();
        jdbc.update("""
                INSERT INTO publications(id, project_id, organization_id, public_key, active,
                    current_version, route_prefix)
                VALUES(?, ?, ?, 'ites-root', true, 1, '/')
                """, publicationId, projectId, administrator.organizationId());
        jdbc.update("""
                INSERT INTO publication_versions(id, publication_id, project_id, version_number,
                    document, route_blueprint, project_revision, project_revision_id,
                    form_references, route_prefix)
                SELECT gen_random_uuid(), ?, project.id, 1, project.document, project.route_blueprint,
                    project.revision, revision.id, '[]'::jsonb, '/'
                FROM projects project
                JOIN project_revisions revision ON revision.project_id = project.id
                    AND revision.revision_kind = 'DRAFT'
                    AND revision.revision_number = project.revision
                WHERE project.id = ?
                """, publicationId, projectId);
    }

    private void reconcileRoot(UUID projectId) throws Exception {
        List<RootProject> roots = jdbc.query("""
                SELECT id, owner_id, revision, document::text, route_blueprint::text
                FROM projects WHERE id = ? AND site_role = 'ROOT' FOR UPDATE
                """, (row, index) -> new RootProject(row.getObject("id", UUID.class),
                row.getObject("owner_id", UUID.class), row.getLong("revision"),
                row.getString("document"), row.getString("route_blueprint")), projectId);
        if (roots.isEmpty()) return;

        RootProject root = roots.getFirst();
        ObjectNode document = (ObjectNode) json.readTree(root.document());
        boolean documentChanged = reconcileRootDocument(document);
        documentChanged |= removeUnpublishedInstitutionalLinks(document);
        jdbc.update("UPDATE projects SET route_prefix = '/', route_prefix_configured = true WHERE id = ?",
                projectId);

        UUID revisionId = null;
        long currentRevision = root.revision();
        if (documentChanged) {
            revisionId = UUID.randomUUID();
            currentRevision++;
            int changed = jdbc.update("""
                    UPDATE projects SET document = ?::jsonb, revision = ?, updated_at = now()
                    WHERE id = ? AND revision = ?
                    """, document.toString(), currentRevision, projectId, root.revision());
            if (changed == 0) throw new IllegalStateException("O projeto raiz mudou durante a reconciliação");
            jdbc.update("""
                    INSERT INTO project_revisions(id, project_id, revision_number, revision_kind,
                        document, route_blueprint, created_by)
                    VALUES(?, ?, ?, 'DRAFT', ?::jsonb, ?::jsonb, ?)
                    """, revisionId, projectId, currentRevision, document.toString(),
                    root.routeBlueprint(), root.ownerId());
        }

        List<RootPublication> publications = jdbc.query("""
                SELECT publication.id, publication.current_version, publication.active,
                       version.route_prefix, version.form_references::text
                FROM publications publication
                LEFT JOIN publication_versions version ON version.publication_id = publication.id
                    AND version.version_number = publication.current_version
                WHERE publication.project_id = ? FOR UPDATE OF publication
                """, (row, index) -> new RootPublication(row.getObject("id", UUID.class),
                row.getInt("current_version"), row.getBoolean("active"),
                row.getString("route_prefix"), row.getString("form_references")), projectId);

        RootPublication publication;
        if (publications.isEmpty()) {
            UUID publicationId = UUID.randomUUID();
            jdbc.update("""
                    INSERT INTO publications(id, project_id, organization_id, public_key,
                        active, current_version, route_prefix)
                    SELECT ?, id, organization_id, 'ites-root', true, 0, NULL
                    FROM projects WHERE id = ?
                    """, publicationId, projectId);
            publication = new RootPublication(publicationId, 0, true, null, "[]");
        } else publication = publications.getFirst();

        boolean snapshotNeedsUpdate = documentChanged || publication.currentVersion() < 1
                || !"/".equals(publication.snapshotRoutePrefix());
        if (snapshotNeedsUpdate) {
            if (revisionId == null) revisionId = currentDraftRevision(projectId, currentRevision);
            int nextVersion = publication.currentVersion() + 1;
            jdbc.update("""
                    INSERT INTO publication_versions(id, publication_id, project_id, version_number,
                        document, route_blueprint, project_revision, project_revision_id,
                        form_references, route_prefix)
                    VALUES(?, ?, ?, ?, ?::jsonb, ?::jsonb, ?, ?, ?::jsonb, '/')
                    """, UUID.randomUUID(), publication.id(), projectId, nextVersion,
                    document.toString(), root.routeBlueprint(), currentRevision, revisionId,
                    publication.formReferences() == null ? "[]" : publication.formReferences());
            jdbc.update("UPDATE publications SET current_version = ?, route_prefix = ?, active = ? WHERE id = ?",
                    nextVersion, publication.active() ? "/" : null, publication.active(), publication.id());
        } else {
            jdbc.update("UPDATE publications SET route_prefix = ? WHERE id = ?",
                    publication.active() ? "/" : null, publication.id());
        }
    }

    private boolean reconcileRootDocument(ObjectNode document) throws Exception {
        boolean changed = false;
        JsonNode pages = document.path("pages");
        if (!document.hasNonNull("rootPageId")) {
            String rootPageId = firstTopLevelPageId(pages);
            if (!rootPageId.isBlank()) {
                document.put("rootPageId", rootPageId);
                changed = true;
            }
        }
        if (!document.hasNonNull("navbar")) {
            document.set("navbar", rootNavbar(document));
            changed = true;
        }
        if (!document.hasNonNull("theme")) {
            document.set("theme", json.readTree(DEFAULT_THEME));
            changed = true;
        }
        return changed;
    }

    private ObjectNode rootNavbar(JsonNode document) {
        ObjectNode navbar = json.createObjectNode();
        navbar.put("id", "ites-root-navigation");
        navbar.put("definitionId", "navbar-classic");
        ObjectNode props = navbar.putObject("props");
        props.put("title", "ITES · IFRJ Niterói");
        props.put("imageUrl", "");
        props.put("imageAlt", "");
        props.put("logoHref", "/");
        props.put("showThemeToggle", false);
        ArrayNode items = props.putArray("items");
        JsonNode pages = document.path("pages");
        if (pages.isArray()) {
            int count = 0;
            for (JsonNode page : pages) {
                String parentPageId = page.path("parentPageId").asText();
                if (!parentPageId.isBlank()) continue;
                String pageId = page.path("id").asText();
                if (pageId.isBlank() || count >= 6) continue;
                ObjectNode item = items.addObject();
                item.put("id", "page-" + pageId);
                item.put("title", page.path("name").asText());
                item.put("description", "");
                item.put("href", "page:" + pageId);
                item.put("value", "");
                item.putArray("features");
                count++;
            }
        }
        return navbar;
    }

    private boolean removeUnpublishedInstitutionalLinks(ObjectNode document) {
        Map<String, Boolean> publishedPages = new HashMap<>();
        boolean changed = removeUnpublishedNavbarItems(document, publishedPages);
        JsonNode pages = document.path("pages");
        if (pages.isArray()) {
            for (JsonNode page : pages) {
                JsonNode blocks = page.path("blocks");
                if (blocks.isArray())
                    for (JsonNode block : blocks)
                        changed |= removeUnpublishedBlockLinks(block, publishedPages);
            }
        }
        return changed;
    }

    private boolean removeUnpublishedNavbarItems(ObjectNode document, Map<String, Boolean> publishedPages) {
        JsonNode items = document.path("navbar").path("props").path("items");
        if (!items.isArray()) return false;
        ArrayNode retained = json.createArrayNode();
        boolean changed = false;
        for (JsonNode item : items) {
            String href = item.path("href").asText();
            if (isUnpublishedInstitutionalHref(href, publishedPages)) {
                changed = true;
            } else retained.add(item.deepCopy());
        }
        if (changed) ((ObjectNode) document.path("navbar").path("props")).set("items", retained);
        return changed;
    }

    private boolean removeUnpublishedBlockLinks(JsonNode value, Map<String, Boolean> publishedPages) {
        if (value.isArray()) {
            boolean changed = false;
            for (JsonNode item : value) changed |= removeUnpublishedBlockLinks(item, publishedPages);
            return changed;
        }
        if (!value.isObject()) return false;
        ObjectNode object = (ObjectNode) value;
        boolean changed = false;
        List<Map.Entry<String, JsonNode>> fields = new ArrayList<>();
        object.properties().forEach(fields::add);
        for (Map.Entry<String, JsonNode> field : fields) {
            if (field.getKey().equals("href") && field.getValue().isTextual()
                    && isUnpublishedInstitutionalHref(field.getValue().asText(), publishedPages)) {
                object.remove(field.getKey());
                changed = true;
            } else {
                changed |= removeUnpublishedBlockLinks(field.getValue(), publishedPages);
            }
        }
        return changed;
    }

    private boolean isUnpublishedInstitutionalHref(String href, Map<String, Boolean> publishedPages) {
        if (!href.matches("^/institucional/[^/]+$")) return false;
        String slug = href.substring("/institucional/".length());
        return !publishedPages.computeIfAbsent(slug, this::hasPublishedInstitutionalPage);
    }

    private static String firstTopLevelPageId(JsonNode pages) {
        if (!pages.isArray()) return "";
        for (JsonNode page : pages) {
            if (page.path("parentPageId").asText().isBlank()) {
                String id = page.path("id").asText();
                if (!id.isBlank()) return id;
            }
        }
        return pages.isEmpty() ? "" : pages.get(0).path("id").asText();
    }

    private boolean hasPublishedInstitutionalPage(String slug) {
        return Boolean.TRUE.equals(jdbc.queryForObject("""
                SELECT EXISTS (
                    SELECT 1 FROM institutional_pages page
                    JOIN institutional_page_versions version ON version.id = page.published_version_id
                    WHERE page.slug = ?
                )
                """, Boolean.class, slug));
    }

    private UUID currentDraftRevision(UUID projectId, long revision) {
        return jdbc.query("""
                SELECT id FROM project_revisions
                WHERE project_id = ? AND revision_kind = 'DRAFT' AND revision_number = ?
                """, (row, index) -> row.getObject(1, UUID.class), projectId, revision).stream()
                .findFirst().orElseThrow(() -> new IllegalStateException("Revisão atual do projeto raiz não encontrada"));
    }

    private record Administrator(UUID id, UUID organizationId) {}
    private record RootProject(UUID id, UUID ownerId, long revision, String document,
                               String routeBlueprint) {}
    private record RootPublication(UUID id, int currentVersion, boolean active,
                                   String snapshotRoutePrefix, String formReferences) {}
}
