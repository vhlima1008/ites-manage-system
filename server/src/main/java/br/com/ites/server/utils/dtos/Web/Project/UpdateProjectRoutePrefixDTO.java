package br.com.ites.server.utils.dtos.Web.Project;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateProjectRoutePrefixDTO(
        @NotNull @Min(1) Long revision,
        @Size(max = 160) String routePrefix) {}
