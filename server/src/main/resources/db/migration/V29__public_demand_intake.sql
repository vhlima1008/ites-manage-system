ALTER TABLE demands
    ALTER COLUMN requester_id DROP NOT NULL,
    ADD COLUMN requester_name_snapshot text,
    ADD COLUMN requester_email_snapshot text,
    ADD CONSTRAINT demands_public_requester_snapshot_check CHECK (
        requester_id IS NOT NULL OR (
            nullif(btrim(requester_name_snapshot), '') IS NOT NULL
            AND nullif(btrim(requester_email_snapshot), '') IS NOT NULL
        )
    );

ALTER TABLE demand_events
    ALTER COLUMN actor_id DROP NOT NULL,
    ALTER COLUMN old_status DROP NOT NULL,
    ADD COLUMN actor_label varchar(100),
    ADD CONSTRAINT demand_events_actor_label_check CHECK (
        (actor_id IS NOT NULL AND actor_label IS NULL)
        OR (actor_id IS NULL AND actor_label = 'Formulário público')
    );

CREATE TABLE public_demand_intakes (
    demand_id uuid PRIMARY KEY REFERENCES demands(id) ON DELETE CASCADE,
    publication_id uuid NOT NULL,
    publication_version integer NOT NULL CHECK (publication_version > 0),
    form_version_id uuid NOT NULL,
    page_id varchar(100) NOT NULL,
    block_id varchar(100) NOT NULL,
    answers jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(answers) = 'array'),
    submitted_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX public_demand_intakes_rate_limit_idx
    ON public_demand_intakes(publication_id, submitted_at DESC);

CREATE FUNCTION ites_validate_public_demand_intake() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
    target_demand_id uuid;
    target_requester_id uuid;
BEGIN
    IF TG_TABLE_NAME = 'demands' THEN
        target_demand_id := NEW.id;
    ELSIF TG_OP = 'DELETE' THEN
        target_demand_id := OLD.demand_id;
    ELSE
        target_demand_id := NEW.demand_id;
    END IF;

    SELECT requester_id INTO target_requester_id FROM demands WHERE id = target_demand_id;
    IF NOT FOUND THEN
        RETURN NULL;
    END IF;

    IF target_requester_id IS NULL AND NOT EXISTS (
        SELECT 1 FROM public_demand_intakes WHERE demand_id = target_demand_id
    ) THEN
        RAISE EXCEPTION 'demanda sem solicitante exige intake público';
    END IF;

    IF target_requester_id IS NOT NULL AND EXISTS (
        SELECT 1 FROM public_demand_intakes WHERE demand_id = target_demand_id
    ) THEN
        RAISE EXCEPTION 'intake público exige demanda sem solicitante vinculado';
    END IF;

    RETURN NULL;
END $$;

CREATE CONSTRAINT TRIGGER demands_public_intake_required
    AFTER INSERT OR UPDATE OF requester_id ON demands
    DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW EXECUTE FUNCTION ites_validate_public_demand_intake();

CREATE CONSTRAINT TRIGGER public_demand_intake_matches_requester
    AFTER INSERT OR UPDATE OR DELETE ON public_demand_intakes
    DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW EXECUTE FUNCTION ites_validate_public_demand_intake();
