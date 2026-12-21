package br.com.ites.server.services.Web.Publication;

import br.com.ites.server.repositories.Web.Publication.PublicRootSiteRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PublicRootSiteService {
    private final PublicRootSiteRepository repository;

    public PublicRootSiteService(PublicRootSiteRepository repository) {
        this.repository = repository;
    }

    public String requirePublicKey() {
        return repository.findActivePublicKey()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }
}
