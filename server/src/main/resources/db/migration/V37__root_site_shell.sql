-- Supply a consistent editable shell to the ROOT site when it has none.
-- Preserve any navbar/footer already customized by an editor.
WITH root AS (
  UPDATE projects p SET revision=p.revision+1, updated_at=now(),
    document=p.document ||
      (CASE WHEN p.document ? 'navbar' THEN '{}'::jsonb ELSE jsonb_build_object('navbar','{"id":"ites-navbar","definitionId":"navbar-classic","props":{"title":"ITES · IFRJ Niterói","description":"Portal institucional","button":"Enviar demanda","href":"/solicitar-demanda","eyebrow":"","logoHref":"/","imageUrl":"","imageAlt":"","showThemeToggle":true,"items":[{"id":"inicio","title":"Início","description":"","href":"/","value":"","features":[]},{"id":"quem-somos","title":"Quem somos","description":"","href":"/institucional/quem-somos","value":"","features":[]},{"id":"projetos","title":"Projetos","description":"","href":"/institucional/projetos","value":"","features":[]},{"id":"noticias","title":"Notícias","description":"","href":"/institucional/noticias","value":"","features":[]},{"id":"publicacoes","title":"Publicações","description":"","href":"/institucional/publicacoes","value":"","features":[]},{"id":"contato","title":"Contato","description":"","href":"/institucional/contato","value":"","features":[]},{"id":"demanda","title":"Enviar demanda","description":"","href":"/solicitar-demanda","value":"","features":[]},{"id":"acessar","title":"Acessar","description":"","href":"/entrar","value":"","features":[]}]}}'::jsonb) END) ||
      (CASE WHEN p.document ? 'footer' THEN '{}'::jsonb ELSE jsonb_build_object('footer','{"id":"ites-footer","definitionId":"footer-classic","props":{"title":"ITES · IFRJ Niterói","description":"Incubadora Tecnológica de Economia Solidária · IFRJ Campus Niterói","button":"Enviar demanda","href":"/solicitar-demanda","eyebrow":"","items":[{"id":"inicio","title":"Início","description":"","href":"/","value":"","features":[]},{"id":"contato","title":"Contato","description":"","href":"/institucional/contato","value":"","features":[]},{"id":"demanda","title":"Enviar demanda","description":"","href":"/solicitar-demanda","value":"","features":[]}]}}'::jsonb) END)
  WHERE p.site_role='ROOT' AND (NOT (p.document ? 'navbar') OR NOT (p.document ? 'footer'))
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
