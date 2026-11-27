# Validação do schema operacional V31 em PostgreSQL 16

Em 27/11/2026, `database/coursework/run_product.sql` foi executado em um contêiner PostgreSQL 16 descartável, sem rede externa, sem volume persistente e com o workspace montado somente para leitura. O banco foi criado vazio; as migrations Flyway V1–V31 foram incluídas diretamente dos arquivos oficiais.

## Resultado

- V1–V31 aplicadas sem erro, incluindo a nova permissão de `PROJECT_ROUTE_PREFIX_UPDATED` na constraint de ações da auditoria organizacional.
- Validação estrutural: 36 tabelas operacionais, 17 permissões de aplicação, 17 permissões do administrador, um índice de unicidade do projeto raiz e oito páginas institucionais.
- Os seis gatilhos de integridade foram encontrados. O teste de imutabilidade da auditoria inseriu e removeu seu registro temporário sem permitir alteração indevida.
- As consultas de referência foram executadas; como o schema foi criado sem dados de negócio, retornaram zero linhas.

O percurso `database/coursework/` serve para inspeção e não registra `flyway_schema_history`; não deve ser conectado ao backend. O teste integrado do servidor aplicou a migration com Flyway em uma cópia temporária durante `ProjectFlowTests`.
