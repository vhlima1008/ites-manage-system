-- The old dev branch applied root_page_navigation as V28 (checksum 780918752).
-- Current main uses V28 for demand_manager_permissions. V35 applies those grants.
-- Touch only the single, identified legacy history row; normal Flyway validation
-- remains enabled for every other migration.
DO $$
BEGIN
    IF to_regclass('public.flyway_schema_history') IS NULL THEN
        RETURN;
    END IF;

    IF (SELECT count(*) FROM public.flyway_schema_history WHERE version = '28'
        AND checksum = 780918752 AND success) = 1 THEN
        UPDATE public.flyway_schema_history
        SET checksum = -1577935527,
            description = 'demand manager permissions',
            script = 'V28__demand_manager_permissions.sql'
        WHERE version = '28' AND checksum = 780918752 AND success;
        RAISE NOTICE 'Reconciled known legacy V28 migration history; V35 will ensure manager permissions';
    END IF;
END $$;
