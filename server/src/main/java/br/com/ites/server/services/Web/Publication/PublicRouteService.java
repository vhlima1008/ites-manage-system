package br.com.ites.server.services.Web.Publication;

import br.com.ites.server.models.Organization.OrganizationFeature;
import br.com.ites.server.repositories.Web.Publication.PublicRouteRepository;
import br.com.ites.server.utils.dtos.Web.Publication.PublicRouteResolutionDTO;
import br.com.ites.server.services.Organization.OrganizationFeatureService;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Service
public class PublicRouteService {
    private final PublicRouteRepository routes;
    private final OrganizationFeatureService features;
    private final ObjectMapper json;

    public PublicRouteService(PublicRouteRepository routes, OrganizationFeatureService features,
            ObjectMapper json) {
        this.routes = routes;
        this.features = features;
        this.json = json;
    }

    @Transactional(readOnly = true)
    public PublicRouteResolutionDTO resolve(String path) {
        String normalizedPath = normalizePath(path);
        PublicRouteRepository.RouteCandidate candidate = routes.findCandidate(normalizedPath)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        features.requireEnabled(candidate.organizationId(), OrganizationFeature.PUBLICATIONS);
        try {
            JsonNode document = json.readTree(candidate.documentJson());
            JsonNode routeBlueprint = json.readTree(candidate.routeBlueprintJson());
            String rootPageId = rootPageId(document, routeBlueprint);
            Map<String, JsonNode> routesByPageId = routesByPageId(routeBlueprint);
            JsonNode rootRoute = routesByPageId.get(rootPageId);
            if (rootRoute == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
            String canonicalPath = candidate.relativePath().isBlank()
                    ? rootRoute.path("path").asText()
                    : descendantRoute(routesByPageId, rootPageId, candidate.relativePath());
            if (canonicalPath == null || canonicalPath.isBlank())
                throw new ResponseStatusException(HttpStatus.NOT_FOUND);
            return new PublicRouteResolutionDTO(candidate.publicKey(), canonicalPath);
        } catch (ResponseStatusException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new IllegalStateException("Snapshot público inválido", exception);
        }
    }

    private static String normalizePath(String path) {
        if (path == null || path.isBlank() || path.length() > 512)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Caminho público inválido");
        String value = path.strip();
        if (!value.startsWith("/") || value.contains("//") || value.contains("\\")
                || value.contains("?") || value.contains("#") || value.contains("%"))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Caminho público inválido");
        String segments = value.replaceAll("^/+|/+$", "");
        if (segments.isEmpty()) return "/";
        if (!segments.matches("[A-Za-z0-9-]+(?:/[A-Za-z0-9-]+)*"))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Caminho público inválido");
        return "/" + segments.toLowerCase(Locale.ROOT);
    }

    private static String rootPageId(JsonNode document, JsonNode routeBlueprint) {
        JsonNode configured = document.get("rootPageId");
        if (configured != null && configured.isTextual() && !configured.asText().isBlank())
            return configured.asText();
        if (routeBlueprint.isArray()) {
            for (JsonNode route : routeBlueprint) {
                if (!route.path("parentPageId").isTextual()
                        || route.path("parentPageId").asText().isBlank())
                    return route.path("pageId").asText();
            }
        }
        return "";
    }

    private static Map<String, JsonNode> routesByPageId(JsonNode routeBlueprint) {
        Map<String, JsonNode> routesByPageId = new HashMap<>();
        if (routeBlueprint.isArray()) {
            for (JsonNode route : routeBlueprint) {
                String pageId = route.path("pageId").asText();
                if (!pageId.isBlank()) routesByPageId.put(pageId, route);
            }
        }
        return routesByPageId;
    }

    private static String descendantRoute(Map<String, JsonNode> routesByPageId,
            String rootPageId, String relativePath) {
        for (JsonNode route : routesByPageId.values()) {
            String pageId = route.path("pageId").asText();
            if (rootPageId.equals(pageId)) continue;
            List<String> segments = new ArrayList<>();
            JsonNode current = route;
            boolean reachedRoot = false;
            while (current != null && !rootPageId.equals(current.path("pageId").asText())) {
                String slug = current.path("slug").asText();
                String parentId = current.path("parentPageId").asText();
                if (slug.isBlank() || parentId.isBlank()) break;
                segments.addFirst(slug);
                current = routesByPageId.get(parentId);
            }
            reachedRoot = current != null && rootPageId.equals(current.path("pageId").asText());
            if (reachedRoot && relativePath.equals(String.join("/", segments)))
                return route.path("path").asText();
            if (!reachedRoot && relativePath.equals(route.path("path").asText()))
                return route.path("path").asText();
        }
        return null;
    }
}
