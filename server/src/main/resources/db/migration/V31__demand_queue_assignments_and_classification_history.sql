ALTER TABLE demands ADD COLUMN assignee_id uuid REFERENCES users(id) ON DELETE SET NULL;
CREATE INDEX demands_assignee_created_idx ON demands(assignee_id, created_at DESC, id DESC);

INSERT INTO app_permissions(code, description)
VALUES ('demands.assign', 'Atribuir demandas à equipe')
ON CONFLICT DO NOTHING;

CREATE TABLE demand_classification_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    demand_id uuid NOT NULL REFERENCES demands(id),
    actor_id uuid NOT NULL REFERENCES users(id),
    previous_notes text,
    notes text NOT NULL,
    occurred_at timestamptz NOT NULL DEFAULT clock_timestamp()
);

CREATE INDEX demand_classification_events_demand_idx
    ON demand_classification_events(demand_id, occurred_at DESC, id DESC);

CREATE TRIGGER demand_classification_events_immutable
    BEFORE UPDATE OR DELETE OR TRUNCATE ON demand_classification_events
    FOR EACH STATEMENT EXECUTE FUNCTION ites_protect_demand_history();
