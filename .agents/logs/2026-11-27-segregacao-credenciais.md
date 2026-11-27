# Segregação de credenciais PostgreSQL

- **Data:** 27/11/2026
- **Categoria:** fix
- **Backlog:** FIX-001
- **Commit:** `fix(database): separa credenciais de runtime e migração`

## Resumo

- Separou os papéis PostgreSQL de bootstrap, migração e runtime no Compose.
- Configurou um datasource exclusivo do Flyway com `DB_MIGRATION_USERNAME`/`DB_MIGRATION_PASSWORD`; o datasource da aplicação usa somente `DB_USERNAME`/`DB_PASSWORD`.
- Criou bootstrap idempotente para novos bancos e para transferir schema, objetos, grants e privilégios padrão em volumes existentes.
- Restringiu o runtime a DML no schema `public`, sem privilégios de DDL, criação de banco ou administração de roles.
- Atualizou CI, configuração de exemplo, implantação, arquitetura, checkpoint, estado e documentação técnica.

## Arquivos e áreas

`compose.yaml`, `.env.example`, `database/bootstrap_app_roles.sh`, configuração Flyway do servidor, `.github/workflows/ci.yml`, `docs/deployment.md`, `docs/architecture/implementation.md`, `docs/architecture/audit.md`, `docs/database/technical.md`, `docs/CHECKPOINT.md`, `docs/IMPLEMENTATION_STATUS.md` e backlog FIX-001.

## Verificações

- `sh -n database/bootstrap_app_roles.sh` e `git diff --check`: aprovados.
- `docker compose config --quiet` com variáveis temporárias: aprovado.
- `./mvnw --batch-mode -o -Dmaven.repo.local=<cache gravável> verify` em cópia gravável sincronizada de `server/src/`: BUILD SUCCESS, 47 testes sem falhas.
- Compose isolado com PostgreSQL 16: bootstrapping limpo e Flyway V1–V30 concluídos; `flyway_schema_history` ficou sob `ites_migrator`; runtime conectou e leu/escreveu por meio do fluxo público, mas não conseguiu criar tabela; migrador conseguiu DDL.
- Simulação de volume existente: tabela com sequência, tipo enum e função criados pelo bootstrap foram transferidos à role de migração ao executar o provisionador novamente; as quatro verificações de propriedade passaram.
- Smoke HTTP: projetos públicos retornaram 200, submissão anônima de demanda retornou 201 e APIs internas retornaram 401.
- O projeto Compose isolado e seu volume foram removidos; o Compose padrão e seus dados não foram alterados.

## Limitações

- Em volume existente, a equipe de operação precisa fazer backup e executar `database/bootstrap_app_roles.sh` com a role administrativa existente antes de iniciar a nova versão. Nenhum banco de produção foi alterado.
- O GitHub Actions remoto será executado quando a branch for aberta em pull request para `main`.
