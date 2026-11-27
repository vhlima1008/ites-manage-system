package br.com.ites.server.utils.dtos.Organization;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateWorkspaceRequestDTO(
        @NotBlank @Size(max = 150) String name,
        @Size(max = 120) String economicSector) {}
