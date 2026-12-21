CREATE FUNCTION pg_temp.ites_references(doc jsonb) RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE pages jsonb := '[]'; page jsonb; ref jsonb;
BEGIN
FOR page IN SELECT value FROM jsonb_array_elements(doc->'pages') LOOP
ref := CASE page->>'slug'
WHEN 'inicio' THEN '{"id": "ites-referencia-1", "definitionId": "about-classic", "props": {"eyebrow": "Fonte: IFRJ · Registro institucional", "title": "Conheça a ITES", "description": "A ITES do Campus Niterói apresentou sua atuação em entrevista à TV Ciência em Movimento.", "button": "Ler matéria no IFRJ", "href": "https://portal.ifrj.edu.br/incubadora-tecnologica-economia-solidaria-tv-ciencia-movimento", "imageUrl": "/images/ites/referencia-1.jpg", "imageAlt": "Conheça a ITES", "alignment": "left"}}'::jsonb
WHEN 'quem-somos' THEN '{"id": "ites-referencia-1", "definitionId": "about-classic", "props": {"eyebrow": "Fonte: IFRJ · Registro institucional", "title": "Conheça a ITES", "description": "A ITES do Campus Niterói apresentou sua atuação em entrevista à TV Ciência em Movimento.", "button": "Ler matéria no IFRJ", "href": "https://portal.ifrj.edu.br/incubadora-tecnologica-economia-solidaria-tv-ciencia-movimento", "imageUrl": "/images/ites/referencia-1.jpg", "imageAlt": "Conheça a ITES", "alignment": "left"}}'::jsonb
WHEN 'projetos' THEN '{"id": "ites-referencia-2", "definitionId": "about-classic", "props": {"eyebrow": "Fonte: IFRJ · Registro institucional", "title": "Cantina Solidária: formação e alimentação", "description": "Estudantes participaram de uma oficina culinária em parceria com a UFF, no âmbito do projeto Cantina Solidária.", "button": "Ler matéria no IFRJ", "href": "https://portal.ifrj.edu.br/estudantes-campus-niteroi-participam-oficina-culinaria-sobre-alimentacao-saudavel", "imageUrl": "/images/ites/referencia-2.jpg", "imageAlt": "Cantina Solidária: formação e alimentação", "alignment": "left"}}'::jsonb
WHEN 'noticias' THEN '{"id": "ites-referencia-0", "definitionId": "about-classic", "props": {"eyebrow": "Fonte: IFRJ · Registro institucional", "title": "Economia solidária em Niterói", "description": "Registro divulgado pelo IFRJ da visita de estudantes ao Centro Público de Economia Solidária de Niterói.", "button": "Ler matéria no IFRJ", "href": "https://portal.ifrj.edu.br/economia-solidaria-niteroi", "imageUrl": "/images/ites/referencia-0.jpg", "imageAlt": "Economia solidária em Niterói", "alignment": "left"}}'::jsonb
WHEN 'publicacoes' THEN '{"id": "ites-referencia-1", "definitionId": "about-classic", "props": {"eyebrow": "Fonte: IFRJ · Registro institucional", "title": "Conheça a ITES", "description": "A ITES do Campus Niterói apresentou sua atuação em entrevista à TV Ciência em Movimento.", "button": "Ler matéria no IFRJ", "href": "https://portal.ifrj.edu.br/incubadora-tecnologica-economia-solidaria-tv-ciencia-movimento", "imageUrl": "/images/ites/referencia-1.jpg", "imageAlt": "Conheça a ITES", "alignment": "left"}}'::jsonb
WHEN 'contato' THEN '{"id": "ites-referencia-1", "definitionId": "about-classic", "props": {"eyebrow": "Fonte: IFRJ · Registro institucional", "title": "Conheça a ITES", "description": "A ITES do Campus Niterói apresentou sua atuação em entrevista à TV Ciência em Movimento.", "button": "Ler matéria no IFRJ", "href": "https://portal.ifrj.edu.br/incubadora-tecnologica-economia-solidaria-tv-ciencia-movimento", "imageUrl": "/images/ites/referencia-1.jpg", "imageAlt": "Conheça a ITES", "alignment": "left"}}'::jsonb
ELSE NULL END;
IF ref IS NOT NULL AND NOT (page->'blocks' @> jsonb_build_array(jsonb_build_object('id',ref->>'id'))) THEN
page := jsonb_set(page,'{blocks}',page->'blocks' || jsonb_build_array(ref));
END IF;
pages := pages || jsonb_build_array(page);
END LOOP;
RETURN jsonb_set(doc,'{pages}',pages);
END $$;
WITH root AS (
 UPDATE projects p SET revision=p.revision+1,updated_at=now(), document=pg_temp.ites_references(p.document)
 WHERE p.site_role='ROOT'
 RETURNING p.id,p.owner_id,p.revision,p.document,p.route_blueprint
), draft AS (
 INSERT INTO project_revisions(id,project_id,revision_number,revision_kind,document,route_blueprint,created_by)
 SELECT gen_random_uuid(),id,revision,'DRAFT',document,route_blueprint,owner_id FROM root
 RETURNING id,project_id,revision_number,document,route_blueprint
), publication AS (
 UPDATE publications p SET current_version=p.current_version+1,active=true
 FROM draft WHERE p.project_id=draft.project_id AND p.current_version>0
 RETURNING p.id,p.project_id,p.current_version
)
INSERT INTO publication_versions(id,publication_id,project_id,version_number,document,route_blueprint,
 project_revision,project_revision_id,form_references)
SELECT gen_random_uuid(),p.id,p.project_id,p.current_version,d.document,d.route_blueprint,
 d.revision_number,d.id,'[]'::jsonb FROM publication p JOIN draft d ON d.project_id=p.project_id;
