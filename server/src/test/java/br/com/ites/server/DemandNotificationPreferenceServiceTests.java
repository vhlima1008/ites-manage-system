package br.com.ites.server;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import br.com.ites.server.services.User.Auth.AuthMailer;
import br.com.ites.server.services.User.Auth.AuthRateLimiter;
import br.com.ites.server.services.User.Auth.DemandNotificationPreferenceService;
import br.com.ites.server.services.User.Auth.DemandNotificationPreferenceStore;
import br.com.ites.server.services.User.Auth.DisabledMailGateway;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.UUID;

import org.junit.jupiter.api.Test;

class DemandNotificationPreferenceServiceTests {
    @Test
    void unavailableMailerLeavesPreferenceOffWithoutCreatingConfirmation() {
        UUID userId = UUID.randomUUID();
        Clock clock = Clock.fixed(Instant.parse("2026-11-27T12:00:00Z"), ZoneOffset.UTC);
        DemandNotificationPreferenceStore store = mock(DemandNotificationPreferenceStore.class);
        DemandNotificationPreferenceStore.PreferenceState state =
                new DemandNotificationPreferenceStore.PreferenceState(
                        userId, "requester@example.invalid", false, null, false);
        when(store.preference(eq(userId), any(Instant.class))).thenReturn(state);
        DemandNotificationPreferenceService service = new DemandNotificationPreferenceService(
                store,
                new DisabledMailGateway(),
                mock(AuthRateLimiter.class),
                clock,
                Duration.ofMinutes(30));

        DemandNotificationPreferenceService.PreferenceResponse response =
                service.requestConfirmation(userId);

        assertThat(response.enabled()).isFalse();
        assertThat(response.addressConfirmed()).isFalse();
        assertThat(response.confirmationPending()).isFalse();
        assertThat(response.deliveryAvailable()).isFalse();
        verify(store, never()).createConfirmation(
                eq(userId), anyString(), any(Instant.class), any(Instant.class));
    }
}
