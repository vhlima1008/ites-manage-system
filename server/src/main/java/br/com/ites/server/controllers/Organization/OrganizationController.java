package br.com.ites.server.controllers.Organization;

import br.com.ites.server.repositories.Organization.OrganizationRepository;
import br.com.ites.server.services.Organization.OrganizationFeatureService;
import br.com.ites.server.services.Organization.OrganizationWorkspaceService;
import br.com.ites.server.services.Ites.ItesAccessService;
import br.com.ites.server.utils.dtos.Organization.CreateWorkspaceRequestDTO;
import br.com.ites.server.utils.dtos.Organization.OrganizationFeatureResponseDTO;
import br.com.ites.server.utils.dtos.Organization.OrganizationMembershipResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/organizations")
@Tag(name = "Organizações", description = "Organizações acessíveis pela conta autenticada.")
@SecurityRequirement(name = "bearerAuth")
public class OrganizationController {
    private final OrganizationRepository organizations;
    private final OrganizationFeatureService features;
    private final ItesAccessService access;
    private final OrganizationWorkspaceService workspaces;

    public OrganizationController(OrganizationRepository organizations, OrganizationFeatureService features,
            ItesAccessService access, OrganizationWorkspaceService workspaces) {
        this.organizations = organizations;
        this.features = features;
        this.access = access;
        this.workspaces = workspaces;
    }

    @GetMapping
    public List<OrganizationMembershipResponseDTO> list(@AuthenticationPrincipal Jwt jwt) {
        UUID userId = UUID.fromString(jwt.getSubject());
        var memberships = access.isSystemAdministrator(userId)
                ? organizations.findAllForAdministrator() : organizations.findMemberships(userId);
        return memberships.stream()
                .map(membership -> new OrganizationMembershipResponseDTO(
                        membership.id(), membership.name(), membership.role(), membership.isDefault()))
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Cria uma organização para usar como espaço de trabalho",
            description = "O criador recebe vínculo de proprietário, permissões iniciais e recursos padrão.")
    public OrganizationMembershipResponseDTO create(@AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody CreateWorkspaceRequestDTO request) {
        var organization = workspaces.create(userId(jwt), request.name(), request.economicSector());
        return new OrganizationMembershipResponseDTO(organization.id(), organization.name(), "OWNER", false);
    }

    @GetMapping("/{organizationId}/features")
    @Operation(summary = "Lista a disponibilidade das funcionalidades da organização",
            description = "Exige acesso à organização; a resposta não concede permissões individuais.")
    public List<OrganizationFeatureResponseDTO> features(
            @AuthenticationPrincipal Jwt jwt, @PathVariable UUID organizationId) {
        return features.list(UUID.fromString(jwt.getSubject()), organizationId);
    }

    private static UUID userId(Jwt jwt) { return UUID.fromString(jwt.getSubject()); }

}
