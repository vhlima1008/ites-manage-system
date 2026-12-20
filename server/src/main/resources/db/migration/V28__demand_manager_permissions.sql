INSERT INTO app_role_permissions (role_id, permission_code)
SELECT id, permission
FROM app_roles
CROSS JOIN (VALUES ('demands.read'), ('demands.review'), ('demands.decide')) AS grants(permission)
WHERE code = 'DEMAND_MANAGER'
ON CONFLICT DO NOTHING;
