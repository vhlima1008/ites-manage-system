-- V28 in the historical dev branch was root_page_navigation. The one-time
-- lineage bridge may repair that known checksum without re-running V28, so
-- ensure the current main-branch permissions here as an idempotent invariant.
INSERT INTO app_role_permissions (role_id, permission_code)
SELECT role.id, grant_row.permission_code
FROM app_roles role
CROSS JOIN (VALUES ('demands.read'), ('demands.review'), ('demands.decide'))
    AS grant_row(permission_code)
WHERE role.code = 'DEMAND_MANAGER'
ON CONFLICT DO NOTHING;
