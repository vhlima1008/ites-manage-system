\set ON_ERROR_STOP on
-- Run with psql -XAt. One statement provides a consistent PostgreSQL snapshot.
SELECT jsonb_build_object(
    'gerado_em', statement_timestamp(),
    'demandas', coalesce(jsonb_agg(jsonb_build_object(
        'codigo', d.code,
        'demanda_id_relacional', d.id,
        'solicitante', jsonb_build_object('usuario_id', u.id, 'nome', concat_ws(' ', u.first_name, u.last_name)),
        'organizacao', CASE WHEN o.id IS NOT NULL THEN jsonb_build_object(
            'organizacao_id', o.id, 'nome', o.name, 'setor_economico', o.economic_sector
        ) END,
        'servico', d.service,
        'descricao', d.description,
        'urgencia', d.urgency,
        'situacao', d.status,
        'criado_em', d.created_at,
        'atualizado_em', d.updated_at,
        'historico', coalesce(events.historico, '[]'::jsonb)
    ) ORDER BY d.code), '[]'::jsonb)
)
FROM demands d
JOIN users u ON u.id = d.requester_id
LEFT JOIN organizations o ON o.id = d.organization_id
LEFT JOIN LATERAL (
    SELECT jsonb_agg(jsonb_build_object(
        'responsavel', jsonb_build_object('usuario_id', a.id, 'nome', concat_ws(' ', a.first_name, a.last_name)),
        'situacao_anterior', e.old_status,
        'situacao_nova', e.new_status,
        'justificativa', e.justification,
        'ocorrido_em', e.occurred_at
    ) ORDER BY e.occurred_at, e.id) AS historico
    FROM demand_events e JOIN users a ON a.id = e.actor_id
    WHERE e.demand_id = d.id
) events ON true;
