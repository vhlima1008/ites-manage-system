package br.com.ites.server.repositories.Web.Publication;

import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class PublicRootSiteRepository {
    private final JdbcTemplate jdbc;

    public PublicRootSiteRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public Optional<String> findActivePublicKey() {
        return jdbc.query("""
                SELECT publication.public_key
                FROM projects project
                JOIN publications publication ON publication.project_id = project.id
                WHERE project.site_role = 'ROOT' AND publication.active = true
                  AND publication.current_version > 0
                ORDER BY publication.created_at DESC
                LIMIT 1
                """, (row, index) -> row.getString(1)).stream().findFirst();
    }
}
