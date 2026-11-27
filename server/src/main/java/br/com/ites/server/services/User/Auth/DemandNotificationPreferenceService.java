package br.com.ites.server.services.User.Auth;

import java.time.Clock;
import java.time.Duration;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

@Service
public class DemandNotificationPreferenceService {
    public record PreferenceResponse(
            String email,
            boolean enabled,
            boolean addressConfirmed,
            boolean confirmationPending,
            boolean deliveryAvailable) {}

    public record ConfirmationResponse(boolean confirmed) {}

    private final DemandNotificationPreferenceStore store;
    private final AuthMailGateway gateway;
    private final AuthRateLimiter limits;
    private final Clock clock;
    private final Duration confirmationTtl;

    public DemandNotificationPreferenceService(
            DemandNotificationPreferenceStore store,
            AuthMailGateway gateway,
            AuthRateLimiter limits,
            Clock clock,
            @Value("${auth.demand-notification-confirmation-link-ttl}") Duration confirmationTtl) {
        this.store = store;
        this.gateway = gateway;
        this.limits = limits;
        this.clock = clock;
        this.confirmationTtl = confirmationTtl;
    }

    public PreferenceResponse preference(UUID userId) {
        return response(userId);
    }

    public PreferenceResponse requestConfirmation(UUID userId) {
        limits.check("demand-notification-confirmation", userId.toString(), 5, Duration.ofHours(1));
        DemandNotificationPreferenceStore.PreferenceState current = store.preference(userId, clock.instant());
        if (current.enabled() && current.addressConfirmedAt() != null)
            return response(userId);
        if (!gateway.isAvailable()) return response(userId);

        var now = clock.instant();
        store.createConfirmation(userId, TokenTools.newToken(), now, now.plus(confirmationTtl));
        return response(userId);
    }

    public void confirm(String token) {
        if (!gateway.isAvailable())
            throw new AuthProblem(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "MAILER_UNAVAILABLE",
                    "O envio de e-mail está indisponível.");
        store.confirm(token, clock.instant());
    }

    public void disable(UUID userId) {
        store.disable(userId, clock.instant());
    }

    public void clearAfterEmailChange(UUID userId) {
        store.clearAfterEmailChange(userId, clock.instant());
    }

    private PreferenceResponse response(UUID userId) {
        var state = store.preference(userId, clock.instant());
        return new PreferenceResponse(
                state.email(),
                state.enabled(),
                state.addressConfirmedAt() != null,
                state.confirmationPending(),
                gateway.isAvailable());
    }
}
