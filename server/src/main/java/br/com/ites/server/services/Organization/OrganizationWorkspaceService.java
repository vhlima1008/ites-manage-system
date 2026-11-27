package br.com.ites.server.services.Organization;

import br.com.ites.server.repositories.Organization.OrganizationRepository;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrganizationWorkspaceService {
    private final OrganizationRepository organizations;
    private final OrganizationFeatureService features;
    private final OrganizationAuthorizationService authorization;

    public OrganizationWorkspaceService(OrganizationRepository organizations,
            OrganizationFeatureService features, OrganizationAuthorizationService authorization) {
        this.organizations = organizations;
        this.features = features;
        this.authorization = authorization;
    }

    @Transactional
    public CreatedOrganization create(UUID ownerId, String rawName, String rawEconomicSector) {
        String name = rawName.strip();
        String economicSector = rawEconomicSector == null || rawEconomicSector.isBlank()
                ? null : rawEconomicSector.strip();
        UUID organizationId = organizations.createWorkspace(ownerId, name, economicSector);
        features.initializeDefaults(organizationId);
        authorization.initializeOwner(ownerId, organizationId);
        return new CreatedOrganization(organizationId, name, economicSector);
    }

    public record CreatedOrganization(UUID id, String name, String economicSector) {}
}
