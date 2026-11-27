package br.com.ites.server.controllers.Web.Publication;

import br.com.ites.server.services.Web.Publication.PublicRouteService;
import br.com.ites.server.utils.dtos.Web.Publication.PublicRouteResolutionDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/public/routes")
@Tag(name = "Rotas públicas", description = "Resolução de aliases de projetos publicados.")
public class PublicRouteController {
    private final PublicRouteService routes;

    public PublicRouteController(PublicRouteService routes) {
        this.routes = routes;
    }

    @GetMapping("/resolve")
    @Operation(summary = "Resolve o caminho de uma publicação ativa")
    public PublicRouteResolutionDTO resolve(@RequestParam String path) {
        return routes.resolve(path);
    }
}
