-- Adds the public demand request page to the ROOT project's draft and active
-- publication. Fresh databases receive the same document from
-- ites-homepage.json when RootProjectProvisioner creates the project.
WITH root AS (
    UPDATE projects project
    SET revision = project.revision + 1,
        updated_at = now(),
        document = jsonb_set(
            project.document,
            '{pages}',
            (
                SELECT jsonb_agg(
                    CASE WHEN page.value ->> 'id' = 'ites-inicio' THEN
                        jsonb_set(
                            page.value,
                            '{blocks}',
                            (
                                SELECT jsonb_agg(
                                    CASE WHEN block.value -> 'props' ->> 'href' IN ('/demandas', '/demandas/nova') THEN
                                        jsonb_set(block.value, '{props,href}', '"/solicitar-demanda"'::jsonb, true)
                                    WHEN jsonb_typeof(block.value -> 'props' -> 'items') = 'array' THEN
                                        jsonb_set(
                                            block.value,
                                            '{props,items}',
                                            (
                                                SELECT jsonb_agg(
                                                    CASE WHEN item.value ->> 'href' IN ('/demandas', '/demandas/nova') THEN
                                                        jsonb_set(item.value, '{href}', '"/solicitar-demanda"'::jsonb, true)
                                                    ELSE item.value END
                                                    ORDER BY item.ordinality
                                                )
                                                FROM jsonb_array_elements(block.value -> 'props' -> 'items') WITH ORDINALITY item(value, ordinality)
                                            ),
                                            true
                                        )
                                    ELSE block.value END
                                    ORDER BY block.ordinality
                                ) || jsonb_build_array(jsonb_build_object(
                                    'id', 'ites-public-demand-form',
                                    'definitionId', 'ites-demand-form',
                                    'props', jsonb_build_object(
                                        'eyebrow', 'Atendimento ITES',
                                        'title', 'Solicite apoio à ITES',
                                        'description', 'Conte o que seu grupo, coletivo ou instituição precisa. A equipe da ITES analisará sua solicitação.',
                                        'button', 'Continuar para enviar'
                                    )
                                ))
                                FROM jsonb_array_elements(page.value -> 'blocks') WITH ORDINALITY block(value, ordinality)
                            ),
                            true
                        )
                    ELSE page.value END
                    ORDER BY page.ordinality
                ) || jsonb_build_array(jsonb_build_object(
                    'id', 'ites-demanda',
                    'name', 'Solicitar demanda',
                    'slug', 'solicitar-demanda',
                    'blocks', jsonb_build_array(jsonb_build_object(
                        'id', 'ites-public-demand-form',
                        'definitionId', 'ites-demand-form',
                        'props', jsonb_build_object(
                            'eyebrow', 'Atendimento ITES',
                            'title', 'Solicite apoio à ITES',
                            'description', 'Conte o que seu grupo, coletivo ou instituição precisa. A equipe da ITES analisará sua solicitação.',
                            'button', 'Continuar para enviar'
                        )
                    ))
                ))
                FROM jsonb_array_elements(project.document -> 'pages') WITH ORDINALITY page(value, ordinality)
            ),
            true
        ),
        route_blueprint = project.route_blueprint || jsonb_build_array(jsonb_build_object(
            'pageId', 'ites-demanda', 'slug', 'solicitar-demanda', 'path', 'solicitar-demanda'
        ))
    WHERE project.site_role = 'ROOT'
      AND project.document -> 'pages' @> '[{"id":"ites-inicio"}]'::jsonb
      AND NOT project.document -> 'pages' @> '[{"id":"ites-demanda"}]'::jsonb
    RETURNING project.id, project.owner_id, project.revision, project.document, project.route_blueprint
),
draft AS (
    INSERT INTO project_revisions(id, project_id, revision_number, revision_kind, document, route_blueprint, created_by)
    SELECT gen_random_uuid(), id, revision, 'DRAFT', document, route_blueprint, owner_id
    FROM root
    RETURNING id, project_id, revision_number, document, route_blueprint
),
publication AS (
    UPDATE publications current_publication
    SET current_version = current_publication.current_version + 1,
        active = true
    FROM draft
    WHERE current_publication.project_id = draft.project_id
      AND current_publication.current_version > 0
    RETURNING current_publication.id, current_publication.project_id, current_publication.current_version
)
INSERT INTO publication_versions(
    id, publication_id, project_id, version_number, document, route_blueprint,
    project_revision, project_revision_id, form_references
)
SELECT gen_random_uuid(), publication.id, publication.project_id, publication.current_version,
       draft.document, draft.route_blueprint, draft.revision_number, draft.id, '[]'::jsonb
FROM publication
JOIN draft ON draft.project_id = publication.project_id;

UPDATE publication_versions old_version
SET expires_at = now() + interval '30 days'
FROM publications publication
WHERE old_version.publication_id = publication.id
  AND old_version.version_number = publication.current_version - 1
  AND publication.current_version > 1
  AND old_version.expires_at IS NULL;
