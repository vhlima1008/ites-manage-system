# Modelo relacional operacional

Inventário extraído do catálogo do PostgreSQL no Compose atualizado com Flyway V1–V34. São o modelo inclui histórico de atribuição e classificação de demandas e o projeto raiz de publicação institucional. O Flyway mantém separadamente `flyway_schema_history`. A carga acadêmica usa outro schema e outro conjunto de identificadores.

## Entidades por área

| Área | Tabelas |
|---|---|
| Conta e sessão | `users`, `email_tokens`, `refresh_tokens`, `user_sessions`, `user_recovery_codes`, `user_two_factor` |
| Papéis e trilha ITES | `app_roles`, `app_permissions`, `app_user_roles`, `app_role_permissions`, `app_grant_events` |
| Organizações e escopo | `organization_audit_events`, `organization_feature_availability`, `organization_feature_catalog`, `organization_invitations`, `organization_memberships`, `organization_permission_grants`, `organizations` |
| Demandas | `demands`, `demand_events`, `demand_classification_events` |
| Páginas institucionais | `institutional_pages`, `institutional_page_versions`, `institutional_page_events` |
| Editor, projetos e publicações | `themes`, `projects`, `project_revisions`, `publications`, `publication_events`, `publication_review_requests`, `publication_versions`, `organization_page_templates`, `organization_page_template_versions` |
| Formulários e respostas | `organization_forms`, `organization_form_versions`, `form_submissions` |

A V31 acrescenta atribuição em `demands.assignee_id` e histórico imutável de classificação em `demand_classification_events`. As V32–V34 integram o formulário de solicitação ao projeto público raiz e corrigem a lista de blocos publicada.

## Relações do domínio ITES

As setas apontam da tabela com a chave estrangeira para a tabela referenciada. A lista abaixo do diagrama inclui todas as chaves estrangeiras, inclusive as compostas de isolamento entre organizações.

```mermaid
flowchart LR
    app_grant_events --> app_roles
    app_grant_events --> users
    app_role_permissions --> app_permissions
    app_role_permissions --> app_roles
    app_user_roles --> app_roles
    app_user_roles --> users
    demand_classification_events --> demands
    demand_classification_events --> users
    demand_events --> demands
    demand_events --> users
    demands --> organizations
    demands --> users
    institutional_page_events --> institutional_page_versions
    institutional_page_events --> institutional_pages
    institutional_page_events --> users
    institutional_page_versions --> institutional_pages
    institutional_page_versions --> users
    institutional_pages --> institutional_page_versions
    projects --> organizations
    projects --> users
    publication_versions --> publications
    publications --> projects
```

## Chaves estrangeiras

| Origem | Referência | Definição |
|---|---|---|
| `app_grant_events` | `users` | `FOREIGN KEY (actor_id) REFERENCES users(id)` |
| `app_grant_events` | `app_roles` | `FOREIGN KEY (role_id) REFERENCES app_roles(id)` |
| `app_grant_events` | `users` | `FOREIGN KEY (subject_id) REFERENCES users(id)` |
| `app_role_permissions` | `app_permissions` | `FOREIGN KEY (permission_code) REFERENCES app_permissions(code) ON DELETE CASCADE` |
| `app_role_permissions` | `app_roles` | `FOREIGN KEY (role_id) REFERENCES app_roles(id) ON DELETE CASCADE` |
| `app_user_roles` | `app_roles` | `FOREIGN KEY (role_id) REFERENCES app_roles(id) ON DELETE CASCADE` |
| `app_user_roles` | `users` | `FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE` |
| `demand_events` | `users` | `FOREIGN KEY (actor_id) REFERENCES users(id)` |
| `demand_events` | `demands` | `FOREIGN KEY (demand_id) REFERENCES demands(id)` |
| `demands` | `organizations` | `FOREIGN KEY (organization_id) REFERENCES organizations(id)` |
| `demands` | `users` | `FOREIGN KEY (requester_id) REFERENCES users(id)` |
| `email_tokens` | `users` | `FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE` |
| `form_submissions` | `publications` | `FOREIGN KEY (publication_id, organization_id) REFERENCES publications(id, organization_id) ON DELETE CASCADE` |
| `form_submissions` | `organization_form_versions` | `FOREIGN KEY (form_version_id) REFERENCES organization_form_versions(id)` |
| `form_submissions` | `organization_form_versions` | `FOREIGN KEY (form_version_id, organization_id) REFERENCES organization_form_versions(id, organization_id)` |
| `form_submissions` | `publications` | `FOREIGN KEY (publication_id) REFERENCES publications(id) ON DELETE CASCADE` |
| `institutional_page_events` | `users` | `FOREIGN KEY (actor_id) REFERENCES users(id)` |
| `institutional_page_events` | `institutional_pages` | `FOREIGN KEY (page_id) REFERENCES institutional_pages(id)` |
| `institutional_page_events` | `institutional_page_versions` | `FOREIGN KEY (version_id) REFERENCES institutional_page_versions(id)` |
| `institutional_page_versions` | `users` | `FOREIGN KEY (author_id) REFERENCES users(id)` |
| `institutional_page_versions` | `institutional_pages` | `FOREIGN KEY (page_id) REFERENCES institutional_pages(id)` |
| `institutional_pages` | `institutional_page_versions` | `FOREIGN KEY (id, published_version_id) REFERENCES institutional_page_versions(page_id, id)` |
| `organization_feature_availability` | `organization_feature_catalog` | `FOREIGN KEY (feature_key, feature_version) REFERENCES organization_feature_catalog(feature_key, version)` |
| `organization_feature_availability` | `organizations` | `FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE` |
| `organization_form_versions` | `organization_forms` | `FOREIGN KEY (form_id, organization_id) REFERENCES organization_forms(id, organization_id) ON DELETE CASCADE` |
| `organization_forms` | `projects` | `FOREIGN KEY (project_id, organization_id) REFERENCES projects(id, organization_id) ON DELETE CASCADE` |
| `organization_forms` | `organizations` | `FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE` |
| `organization_invitations` | `users` | `FOREIGN KEY (accepted_user_id) REFERENCES users(id)` |
| `organization_invitations` | `users` | `FOREIGN KEY (invited_by_user_id) REFERENCES users(id)` |
| `organization_invitations` | `organizations` | `FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE` |
| `organization_memberships` | `organizations` | `FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE` |
| `organization_memberships` | `users` | `FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE` |
| `organization_page_template_versions` | `organization_page_templates` | `FOREIGN KEY (template_id, organization_id) REFERENCES organization_page_templates(id, organization_id) ON DELETE CASCADE` |
| `organization_page_template_versions` | `users` | `FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL` |
| `organization_page_templates` | `organization_page_template_versions` | `FOREIGN KEY (current_version_id, id) REFERENCES organization_page_template_versions(id, template_id) DEFERRABLE INITIALLY DEFERRED` |
| `organization_page_templates` | `users` | `FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL` |
| `organization_page_templates` | `organizations` | `FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE` |
| `organization_page_templates` | `users` | `FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL` |
| `organization_permission_grants` | `organization_permission_grants` | `FOREIGN KEY (authority_grant_id, organization_id) REFERENCES organization_permission_grants(id, organization_id) ON DELETE CASCADE` |
| `organization_permission_grants` | `organization_permission_grants` | `FOREIGN KEY (parent_grant_id, organization_id) REFERENCES organization_permission_grants(id, organization_id) ON DELETE CASCADE` |
| `organization_permission_grants` | `users` | `FOREIGN KEY (beneficiary_user_id) REFERENCES users(id) ON DELETE CASCADE` |
| `organization_permission_grants` | `users` | `FOREIGN KEY (issuer_user_id) REFERENCES users(id) ON DELETE CASCADE` |
| `organization_permission_grants` | `organizations` | `FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE` |
| `project_revisions` | `users` | `FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL` |
| `project_revisions` | `projects` | `FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE` |
| `projects` | `organizations` | `FOREIGN KEY (organization_id) REFERENCES organizations(id)` |
| `projects` | `users` | `FOREIGN KEY (owner_id) REFERENCES users(id)` |
| `projects` | `themes` | `FOREIGN KEY (theme_id, organization_id) REFERENCES themes(id, organization_id) ON DELETE SET NULL (theme_id)` |
| `publication_events` | `publications` | `FOREIGN KEY (publication_id) REFERENCES publications(id) ON DELETE CASCADE` |
| `publication_review_requests` | `project_revisions` | `FOREIGN KEY (project_id, project_revision_id) REFERENCES project_revisions(project_id, id) ON DELETE CASCADE` |
| `publication_review_requests` | `users` | `FOREIGN KEY (approver_user_id) REFERENCES users(id) ON DELETE SET NULL` |
| `publication_review_requests` | `projects` | `FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE` |
| `publication_review_requests` | `project_revisions` | `FOREIGN KEY (project_revision_id) REFERENCES project_revisions(id) ON DELETE CASCADE` |
| `publication_review_requests` | `users` | `FOREIGN KEY (requester_user_id) REFERENCES users(id) ON DELETE CASCADE` |
| `publication_versions` | `project_revisions` | `FOREIGN KEY (project_revision_id) REFERENCES project_revisions(id) ON DELETE CASCADE` |
| `publication_versions` | `publications` | `FOREIGN KEY (publication_id, project_id) REFERENCES publications(id, project_id) ON DELETE CASCADE` |
| `publication_versions` | `project_revisions` | `FOREIGN KEY (project_id, project_revision_id) REFERENCES project_revisions(project_id, id) ON DELETE CASCADE` |
| `publication_versions` | `publications` | `FOREIGN KEY (publication_id) REFERENCES publications(id) ON DELETE CASCADE` |
| `publications` | `projects` | `FOREIGN KEY (project_id, organization_id) REFERENCES projects(id, organization_id) ON DELETE CASCADE` |
| `publications` | `projects` | `FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE` |
| `refresh_tokens` | `user_sessions` | `FOREIGN KEY (session_id) REFERENCES user_sessions(id) ON DELETE CASCADE` |
| `refresh_tokens` | `users` | `FOREIGN KEY (user_id) REFERENCES users(id)` |
| `themes` | `organizations` | `FOREIGN KEY (organization_id) REFERENCES organizations(id)` |
| `themes` | `users` | `FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE` |
| `user_recovery_codes` | `users` | `FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE` |
| `user_sessions` | `users` | `FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE` |
| `user_two_factor` | `users` | `FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE` |

O modelo acadêmico tem 12 tabelas. Os equivalentes operacionais, tipos de identificador, vínculos adicionais e regras de histórico estão na [reconciliação da auditoria](../../PROJECT_AUDIT.md#6-banco-relacional-acadêmico-e-operacional). A descrição de privilégios e recuperação está no [guia de implantação](../deployment.md).
