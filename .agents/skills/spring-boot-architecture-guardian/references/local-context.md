# Contexto local do workspace — ITES

Estas observações descrevem o repositório atual; não são regras universais do Spring Boot. Confirme arquivos próximos antes de alterar o código.

- `server/`: Maven, Spring Boot 4.1.1, Java 25, PostgreSQL, Spring JDBC, Flyway, Spring Security, validação e springdoc OpenAPI. Não há persistência JPA como padrão.
- Os pacotes agrupam camadas e domínios: `controllers/{Ites,Organization,User,Web}`, `services/{Ites,Organization,User,Web}`, `repositories/{Organization,User,Web}`, `models/` e `utils/dtos/`. Os limites refletem a evolução do sistema; evite uma reorganização global para impor outro estilo.
- Os domínios ativos incluem autenticação e sessões, usuários, organizações e concessões, demandas e analytics ITES, projetos, publicações, formulários e temas.
- Repositories usam Spring JDBC e SQL parametrizado. Services coordenam regras e operações transacionais; confira a implementação adjacente antes de decidir onde uma consulta ou regra pertence. Há trechos legados em que controller/service acessa JDBC diretamente; não amplie esse padrão sem necessidade.
- `DemandService` implementa titularidade, autorização e transições de situação; a mudança de situação e o evento de histórico devem permanecer consistentes. `ItesAccessService` centraliza verificações de concessões do domínio ITES.
- `ProjectService` e os serviços de publicação mantêm rascunhos, revisões, escopos de projeto/organização e publicação. O projeto `ROOT` é único e tem exceção própria para a página inicial.
- `server/src/main/resources/db/migration/` contém as migrações operacionais Flyway. `database/coursework/` separa o exercício acadêmico da inspeção do produto; não use os scripts acadêmicos como schema da aplicação.
- O frontend está em `web/` e usa React 19, TypeScript, Vite, React Router, Tailwind CSS e componentes locais em `src/components/`. Não assuma Next.js, SSR ou React Server Components.
- A suíte backend usa testes Spring e Testcontainers com PostgreSQL; a execução depende de Docker, conforme os READMEs e a configuração atual.

## Decisões representativas

- Endpoint novo: siga um endpoint do mesmo domínio, incluindo DTO, validação, autorização, erro, paginação e impacto em migration.
- Consulta nova: use parâmetros JDBC, selecione apenas os campos necessários e mantenha filtros de organização/projeto e titularidade no servidor.
- Alteração de demanda: valide a transição no backend e mantenha dados da decisão e histórico na mesma operação atômica.
- Alteração de publicação: preserve a separação entre rascunho e versão pública e as regras diferentes entre projeto raiz e projetos comuns.
- Nova permissão: não conceda por afiliação à organização; siga o modelo de grants e a autoridade persistida existente.
- Mudança de schema: acrescente migration Flyway versionada, compatível com banco já implantado; nunca edite silenciosamente uma versão que possa ter sido aplicada.
