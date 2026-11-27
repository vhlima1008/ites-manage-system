ALTER TABLE projects
    ADD COLUMN route_prefix varchar(101),
    ADD COLUMN route_prefix_configured boolean NOT NULL DEFAULT false;

ALTER TABLE publications
    ADD COLUMN route_prefix varchar(101);

ALTER TABLE publication_versions
    ADD COLUMN route_prefix varchar(101);

UPDATE projects
SET route_prefix = '/', route_prefix_configured = true
WHERE site_role = 'ROOT';

UPDATE publication_versions version
SET route_prefix = '/'
FROM projects project
WHERE version.project_id = project.id AND project.site_role = 'ROOT';

UPDATE publications publication
SET route_prefix = CASE WHEN publication.active THEN version.route_prefix ELSE NULL END
FROM publication_versions version
WHERE version.publication_id = publication.id
  AND version.version_number = publication.current_version;

ALTER TABLE projects
    ADD CONSTRAINT ck_projects_route_prefix_format
        CHECK (route_prefix IS NULL OR route_prefix = '/' OR route_prefix ~ '^/[a-z0-9]+(-[a-z0-9]+)*$'),
    ADD CONSTRAINT ck_projects_route_prefix_configured
        CHECK (route_prefix_configured OR route_prefix IS NULL),
    ADD CONSTRAINT ck_projects_root_route_prefix
        CHECK (site_role IS DISTINCT FROM 'ROOT'
            OR (route_prefix IS NOT DISTINCT FROM '/' AND route_prefix_configured)),
    ADD CONSTRAINT ck_projects_non_root_route_prefix
        CHECK (route_prefix IS DISTINCT FROM '/' OR site_role IS NOT DISTINCT FROM 'ROOT');

ALTER TABLE publications
    ADD CONSTRAINT ck_publications_route_prefix_format
        CHECK (route_prefix IS NULL OR route_prefix = '/' OR route_prefix ~ '^/[a-z0-9]+(-[a-z0-9]+)*$'),
    ADD CONSTRAINT ck_inactive_publications_have_no_route_prefix
        CHECK (active OR route_prefix IS NULL);

ALTER TABLE publication_versions
    ADD CONSTRAINT ck_publication_versions_route_prefix_format
        CHECK (route_prefix IS NULL OR route_prefix = '/' OR route_prefix ~ '^/[a-z0-9]+(-[a-z0-9]+)*$');

CREATE UNIQUE INDEX uq_projects_route_prefix
    ON projects (route_prefix)
    WHERE route_prefix IS NOT NULL;

CREATE UNIQUE INDEX uq_publications_route_prefix
    ON publications (route_prefix)
    WHERE active AND route_prefix IS NOT NULL;
