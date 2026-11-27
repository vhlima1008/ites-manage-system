package br.com.ites.server.models.Web.Project;

import java.time.LocalDateTime;
import java.util.UUID;

import tools.jackson.databind.JsonNode;

public class ProjectEntity {
    private UUID id;
    private UUID ownerId;
    private UUID themeId;
    private String siteRole;
    private String routePrefix;
    private boolean routePrefixConfigured;
    private String name;
    private JsonNode document;
    private JsonNode routeBlueprint;
    private long revision = 1L;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public ProjectEntity(UUID ownerId, String name, JsonNode document, JsonNode routeBlueprint, UUID themeId) {
        this.ownerId = ownerId;
        this.themeId = themeId;
        this.name = name;
        this.document = document;
        this.routeBlueprint = routeBlueprint;
    }

    public ProjectEntity(UUID id, UUID ownerId, String name, JsonNode document, JsonNode routeBlueprint,
                         long revision, LocalDateTime createdAt, LocalDateTime updatedAt, UUID themeId,
                         String siteRole, String routePrefix, boolean routePrefixConfigured) {
        this.id = id;
        this.ownerId = ownerId;
        this.name = name;
        this.document = document;
        this.routeBlueprint = routeBlueprint;
        this.revision = revision;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.themeId = themeId;
        this.siteRole = siteRole;
        this.routePrefix = routePrefix;
        this.routePrefixConfigured = routePrefixConfigured;
    }

    public UUID getThemeId() { return themeId; }
    public String getSiteRole() { return siteRole; }
    public String getRoutePrefix() { return routePrefix; }
    public boolean isRoutePrefixConfigured() { return routePrefixConfigured; }

    public UUID getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public JsonNode getDocument() {
        return document;
    }

    public JsonNode getRouteBlueprint() { return routeBlueprint; }

    public long getRevision() {
        return revision;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}
