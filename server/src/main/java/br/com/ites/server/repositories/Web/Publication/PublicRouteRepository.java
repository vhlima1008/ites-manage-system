package br.com.ites.server.repositories.Web.Publication;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class PublicRouteRepository {
    public record RouteCandidate(UUID organizationId, String publicKey, String relativePath,
                                 String documentJson, String routeBlueprintJson) {}

    private final JdbcTemplate jdbc;

    public PublicRouteRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public Optional<RouteCandidate> findCandidate(String path) {
        List<RouteCandidate> routes = jdbc.query("""
                WITH candidate AS (
                    SELECT publication.organization_id, publication.public_key,
                           CASE WHEN publication.route_prefix = '/'
                               THEN trim(both '/' from ?)
                               WHEN ? = publication.route_prefix THEN ''
                               ELSE substring(? from length(publication.route_prefix) + 2)
                           END AS page_path,
                           version.document::text AS document_json,
                           version.route_blueprint::text AS route_blueprint_json
                    FROM publications publication
                    JOIN publication_versions version
                      ON version.publication_id = publication.id
                     AND version.version_number = publication.current_version
                     AND version.route_prefix IS NOT DISTINCT FROM publication.route_prefix
                    WHERE publication.active = true
                      AND publication.route_prefix IS NOT NULL
                      AND (
                          publication.route_prefix = '/'
                          OR ? = publication.route_prefix
                          OR left(?, length(publication.route_prefix) + 1) = publication.route_prefix || '/'
                      )
                    ORDER BY length(publication.route_prefix) DESC
                    LIMIT 1
                )
                SELECT organization_id, public_key, page_path, document_json, route_blueprint_json
                FROM candidate
                """, (rs, row) -> new RouteCandidate(rs.getObject("organization_id", UUID.class),
                rs.getString("public_key"), rs.getString("page_path"),
                rs.getString("document_json"), rs.getString("route_blueprint_json")),
                path, path, path, path, path);
        return routes.stream().findFirst();
    }
}
