package br.com.ites.server.services.User.Auth;

import br.com.ites.server.models.User.EmailTokenEntity;
import br.com.ites.server.repositories.JdbcValues;
import br.com.ites.server.repositories.User.EmailTokenRepository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Service
public class DemandNotificationPreferenceStore {
    private final EmailTokenRepository tokens;
    private final JdbcTemplate jdbc;
    private final AuthMailer mailer;

    public DemandNotificationPreferenceStore(
            EmailTokenRepository tokens, JdbcTemplate jdbc, AuthMailer mailer) {
        this.tokens = tokens;
        this.jdbc = jdbc;
        this.mailer = mailer;
    }

    @Transactional
    public void createConfirmation(
            UUID userId, String rawToken, Instant now, Instant expiresAt) {
        UserIdentity user = lockActiveUser(userId);
        tokens.consumeAllForUser(
                userId, EmailTokenEntity.Purpose.DEMAND_EMAIL_OPT_IN, now);
        EmailTokenEntity token = new EmailTokenEntity(
                UUID.randomUUID(),
                EmailTokenEntity.Purpose.DEMAND_EMAIL_OPT_IN,
                TokenTools.hash(rawToken),
                user.email(),
                userId,
                now,
                expiresAt,
                null,
                null,
                0);
        tokens.save(token);
        mailer.demandNotificationConfirmation(user.email(), rawToken);
    }

    @Transactional
    public void confirm(String rawToken, Instant now) {
        EmailTokenEntity token = tokens.findByTokenHashAndPurpose(
                        TokenTools.hash(rawToken), EmailTokenEntity.Purpose.DEMAND_EMAIL_OPT_IN)
                .orElseThrow(AuthProblem::invalidToken);
        if (token.getConsumedAt() != null) throw AuthProblem.invalidToken();
        if (!now.isBefore(token.getExpiresAt())) throw AuthProblem.expiredToken();

        UserIdentity user = jdbc.query("""
                SELECT email, active FROM users WHERE id = ? FOR UPDATE
                """, rs -> rs.next()
                ? new UserIdentity(rs.getString("email"), rs.getBoolean("active"))
                : null, token.getUserId());
        if (user == null || !user.active() || !user.email().equalsIgnoreCase(token.getEmail()))
            throw AuthProblem.invalidToken();
        if (tokens.consume(token.getId(), now) != 1) throw AuthProblem.invalidToken();
        tokens.consumeAllForUser(
                token.getUserId(), EmailTokenEntity.Purpose.DEMAND_EMAIL_OPT_IN, now);
        if (jdbc.update("""
                UPDATE users
                SET demand_notification_email_confirmed_at = ?, demand_decision_email_enabled = true,
                    updated_at = now()
                WHERE id = ? AND active = true AND lower(email) = lower(?)
                """, JdbcValues.offsetDateTime(now), token.getUserId(), token.getEmail()) != 1)
            throw AuthProblem.invalidToken();
    }

    @Transactional
    public void disable(UUID userId, Instant now) {
        lockActiveUser(userId);
        jdbc.update("""
                UPDATE users SET demand_decision_email_enabled = false, updated_at = now()
                WHERE id = ?
                """, userId);
        tokens.consumeAllForUser(
                userId, EmailTokenEntity.Purpose.DEMAND_EMAIL_OPT_IN, now);
    }

    @Transactional
    public void clearAfterEmailChange(UUID userId, Instant now) {
        jdbc.update("""
                UPDATE users
                SET demand_notification_email_confirmed_at = NULL,
                    demand_decision_email_enabled = false,
                    updated_at = now()
                WHERE id = ?
                """, userId);
        tokens.consumeAllForUser(
                userId, EmailTokenEntity.Purpose.DEMAND_EMAIL_OPT_IN, now);
    }

    @Transactional(readOnly = true)
    public PreferenceState preference(UUID userId, Instant now) {
        PreferenceState state = jdbc.query("""
                SELECT id, email, demand_decision_email_enabled,
                       demand_notification_email_confirmed_at
                FROM users WHERE id = ? AND active = true
                """, rs -> rs.next()
                ? new PreferenceState(
                        rs.getObject("id", UUID.class),
                        rs.getString("email"),
                        rs.getBoolean("demand_decision_email_enabled"),
                        JdbcValues.instant(rs, "demand_notification_email_confirmed_at"),
                        false)
                : null, userId);
        if (state == null) throw AuthProblem.unauthorized();
        boolean pending = tokens.findPendingByUserAndPurpose(
                userId, EmailTokenEntity.Purpose.DEMAND_EMAIL_OPT_IN, now).isPresent();
        return state.with(pending);
    }

    private UserIdentity lockActiveUser(UUID userId) {
        UserIdentity user = jdbc.query("""
                SELECT email, active FROM users WHERE id = ? FOR UPDATE
                """, rs -> rs.next()
                ? new UserIdentity(rs.getString("email"), rs.getBoolean("active"))
                : null, userId);
        if (user == null || !user.active()) throw AuthProblem.unauthorized();
        return user;
    }

    public record PreferenceState(
            UUID userId,
            String email,
            boolean enabled,
            Instant addressConfirmedAt,
            boolean confirmationPending) {
        PreferenceState with(boolean pending) {
            return new PreferenceState(
                    userId,
                    email,
                    enabled,
                    addressConfirmedAt,
                    pending);
        }
    }

    private record UserIdentity(String email, boolean active) {}
}
