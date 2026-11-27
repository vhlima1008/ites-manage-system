# Progresso parcial — FEAT-001

- **Data:** 2026-11-27
- **Categoria:** fix
- **Backlog:** FEAT-001 (permanece `pending`)
- **Resumo:** testes de regressão cobrem resolução anônima de projeto sem publicação e os 28 prefixos reservados. A migration V31 permite registrar a ação `PROJECT_ROUTE_PREFIX_UPDATED`, corrigindo a incompatibilidade com a constraint da V21. O roteiro de inspeção do banco e a documentação atual foram atualizados.
- **Arquivos:** `ProjectFlowTests.java`, migration V31, `database/coursework/product/01_apply_migrations.sql`, README de coursework, documentação de banco/CI/checkpoint/índice e este log.
- **Verificações:** `ProjectFlowTests` passou com 21 testes em cópia temporária; `./mvnw --batch-mode -o verify` passou com 49 testes em cópia temporária e aplicou as 31 migrations; `database/coursework/run_product.sql` aplicou V1–V31 em PostgreSQL 16 descartável e confirmou 36 tabelas e seis gatilhos; `git diff --check` passou.
- **Limitação:** a integração das demais páginas institucionais ainda aguarda seleção e aprovação do conteúdo público.
- **Commit:** `fix(projects): corrige auditoria dos prefixos`
