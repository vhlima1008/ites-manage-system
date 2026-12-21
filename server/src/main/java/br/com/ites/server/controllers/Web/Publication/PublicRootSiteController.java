package br.com.ites.server.controllers.Web.Publication;

import java.util.Map;
import br.com.ites.server.services.Web.Publication.PublicRootSiteService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** Resolves the published root project for public domain paths. */
@RestController
public class PublicRootSiteController {
    private final PublicRootSiteService service;

    public PublicRootSiteController(PublicRootSiteService service) {
        this.service = service;
    }

    @GetMapping("/public/site/key")
    public Map<String, String> key() {
        return Map.of("publicKey", service.requirePublicKey());
    }
}
