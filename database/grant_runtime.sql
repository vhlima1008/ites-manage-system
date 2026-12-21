\set ON_ERROR_STOP on
-- Execute as the owner of the public schema. The LOGIN is provisioned separately.
BEGIN;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO :"runtime_role";
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO :"runtime_role";
REVOKE ALL ON TABLE flyway_schema_history FROM :"runtime_role";
REVOKE UPDATE, DELETE ON TABLE demand_events, demand_classification_events, app_grant_events, institutional_page_events FROM :"runtime_role";
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO :"runtime_role";
ALTER DEFAULT PRIVILEGES IN SCHEMA public
    GRANT USAGE, SELECT ON SEQUENCES TO :"runtime_role";
COMMIT;
