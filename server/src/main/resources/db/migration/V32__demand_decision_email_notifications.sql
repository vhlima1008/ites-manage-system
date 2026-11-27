ALTER TABLE users
    ADD COLUMN demand_notification_email_confirmed_at timestamp with time zone,
    ADD COLUMN demand_decision_email_enabled boolean NOT NULL DEFAULT false;

CREATE INDEX idx_email_tokens_pending_user_purpose
    ON email_tokens (user_id, purpose, expires_at)
    WHERE consumed_at IS NULL;
