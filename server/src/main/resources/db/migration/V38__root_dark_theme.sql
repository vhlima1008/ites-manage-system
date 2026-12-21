-- Set the ROOT site's published palette to the dark institutional style.
-- Existing custom palettes are retained; only the selected mode changes.
WITH root AS (
 UPDATE projects p SET revision=p.revision+1,updated_at=now(),
   document=jsonb_set(p.document,'{theme}',
     CASE WHEN p.document ? 'theme' THEN jsonb_set(p.document->'theme','{mode}','"dark"'::jsonb)
          ELSE '{"preset":"Base","mode":"dark","light":{"primary":"#006dc8","secondary":"#f3f4f6","accent":"#cfe9fd","background":"#f3f4f6","foreground":"#111827","card":"#ffffff","border":"#e5e7eb","muted":"#5b6882","success":"#16803d","destructive":"#dc2626"},"dark":{"primary":"#009afc","secondary":"#282828","accent":"#303030","background":"#171717","foreground":"#f4f4f4","card":"#202020","border":"#383838","muted":"#b8b8b8","success":"#4ade80","destructive":"#f87171"},"headingFont":"Inter Variable","bodyFont":"Inter Variable","headingSize":100,"bodySize":100,"lineHeight":1.5,"letterSpacing":0,"radius":8,"shadow":0}'::jsonb END,true)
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
