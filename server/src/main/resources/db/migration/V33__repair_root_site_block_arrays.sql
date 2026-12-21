-- V32's CASE over jsonb blocks without nested arrays produced SQL NULL entries
-- in the homepage block list. Remove those entries from the draft and every
-- published root snapshot while preserving each block's original order.
UPDATE projects project
SET document = jsonb_set(
        project.document,
        '{pages}',
        (
            SELECT jsonb_agg(
                CASE WHEN page.value ->> 'id' = 'ites-inicio' THEN
                    jsonb_set(
                        page.value,
                        '{blocks}',
                        (
                            SELECT jsonb_agg(block.value ORDER BY block.ordinality)
                            FILTER (WHERE block.value IS NOT NULL)
                            FROM jsonb_array_elements(page.value -> 'blocks') WITH ORDINALITY block(value, ordinality)
                        ),
                        true
                    )
                ELSE page.value END
                ORDER BY page.ordinality
            )
            FROM jsonb_array_elements(project.document -> 'pages') WITH ORDINALITY page(value, ordinality)
        ),
        true
    )
WHERE project.site_role = 'ROOT';

UPDATE publication_versions version
SET document = jsonb_set(
        version.document,
        '{pages}',
        (
            SELECT jsonb_agg(
                CASE WHEN page.value ->> 'id' = 'ites-inicio' THEN
                    jsonb_set(
                        page.value,
                        '{blocks}',
                        (
                            SELECT jsonb_agg(block.value ORDER BY block.ordinality)
                            FILTER (WHERE block.value IS NOT NULL)
                            FROM jsonb_array_elements(page.value -> 'blocks') WITH ORDINALITY block(value, ordinality)
                        ),
                        true
                    )
                ELSE page.value END
                ORDER BY page.ordinality
            )
            FROM jsonb_array_elements(version.document -> 'pages') WITH ORDINALITY page(value, ordinality)
        ),
        true
    )
FROM publications publication
JOIN projects project ON project.id = publication.project_id AND project.site_role = 'ROOT'
WHERE version.publication_id = publication.id;
