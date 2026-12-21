package br.com.ites.server.controllers.Ites;

import br.com.ites.server.services.Ites.DemandService;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/ites/demands")
public class DemandController {
    private final DemandService demands;

    public DemandController(DemandService demands) { this.demands = demands; }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String,Object> create(@AuthenticationPrincipal Jwt jwt, @RequestBody DemandService.NewDemand request) {
        return demands.create(UUID.fromString(jwt.getSubject()), request);
    }

    @GetMapping
    public List<Map<String,Object>> mine(@AuthenticationPrincipal Jwt jwt, @RequestParam(defaultValue="0") int page) {
        return demands.listOwned(UUID.fromString(jwt.getSubject()), page);
    }

    @GetMapping("/{id}")
    public Map<String,Object> get(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id) {
        return demands.getOwned(UUID.fromString(jwt.getSubject()), id);
    }

    @GetMapping("/review")
    public ResponseEntity<List<Map<String, Object>>> review(@AuthenticationPrincipal Jwt jwt,
            @RequestParam(required=false) String status,
            @RequestParam(required=false) String urgency,
            @RequestParam(required=false) String search,
            @RequestParam(defaultValue="all") String assignment,
            @RequestParam(defaultValue="newest") String sort,
            @RequestParam(defaultValue="0") int page) {
        var result = demands.listForReview(UUID.fromString(jwt.getSubject()), status, urgency, search, assignment, sort, page);
        return ResponseEntity.ok().header("X-Has-Next-Page", Boolean.toString(result.hasNext())).body(result.rows());
    }

    @GetMapping("/{id}/history")
    public List<Map<String, Object>> history(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id) {
        return demands.reviewHistory(UUID.fromString(jwt.getSubject()), id);
    }

    @GetMapping("/review/assignees")
    public List<Map<String, Object>> assignees(@AuthenticationPrincipal Jwt jwt) {
        return demands.assignees(UUID.fromString(jwt.getSubject()));
    }

    @PutMapping("/{id}/assignment")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void assign(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id, @RequestBody DemandService.Assignment request) {
        demands.assign(UUID.fromString(jwt.getSubject()), id, request);
    }

    @GetMapping("/{id}/classification/history")
    public List<Map<String, Object>> classificationHistory(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id) {
        return demands.classificationHistory(UUID.fromString(jwt.getSubject()), id);
    }

    public record Classification(String notes) {}

    @PatchMapping("/{id}/classification")
    public void classify(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id, @RequestBody Classification request) {
        demands.classify(UUID.fromString(jwt.getSubject()), id, request.notes());
    }

    @PostMapping("/{id}/decision")
    public Map<String,Object> decide(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id,
                                     @RequestBody DemandService.Decision request) {
        return demands.decide(UUID.fromString(jwt.getSubject()), id, request);
    }
}
