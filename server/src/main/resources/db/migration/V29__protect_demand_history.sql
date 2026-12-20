ALTER TABLE demand_events ADD CONSTRAINT demand_events_valid_transition CHECK (
    (old_status = 'Pendente' AND new_status IN ('Aceita para atendimento', 'Recusada', 'Cancelada'))
    OR (old_status = 'Aceita para atendimento' AND new_status IN ('Em atendimento', 'Cancelada'))
    OR (old_status = 'Em atendimento' AND new_status IN ('Concluída', 'Cancelada'))
) NOT VALID;

CREATE FUNCTION ites_protect_demand_history() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'O histórico de decisões é imutável' USING ERRCODE = '23514';
END;
$$;

CREATE TRIGGER ites_demand_history_immutable
BEFORE UPDATE OR DELETE OR TRUNCATE ON demand_events
FOR EACH STATEMENT EXECUTE FUNCTION ites_protect_demand_history();
