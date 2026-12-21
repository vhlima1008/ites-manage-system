# Implantação em VPS com Docker Compose e Dokploy

A configuração usa três serviços: `web` (Nginx com frontend estático), `server` (Spring Boot) e `postgres` (PostgreSQL 16). Somente `web` publica porta no host. O Nginx encaminha `/api/` para `server:8080` na rede interna; o backend acessa `postgres:5432`. `postgres_data` mantém o banco após recriação dos contêineres. A aplicação aplica migrações Flyway na inicialização; a carga acadêmica não é executada automaticamente.

## Preparação

1. Instale Docker Engine e o plugin Compose na VPS.
2. Disponibilize o repositório e crie `.env` a partir de `.env.example`.
3. Defina `DB_PASSWORD` forte e dois segredos Base64 independentes, gerados por `openssl rand -base64 32`.
4. Defina `AUTH_BROWSER_ORIGINS` e `APP_BASE_URL` para o domínio HTTPS definitivo e `AUTH_COOKIE_SECURE=true`.
5. Configure `INITIAL_ADMIN_EMAIL` e `INITIAL_ADMIN_PASSWORD` antes da primeira inicialização. O backend cria essa conta uma única vez, já verificada, e associa o papel de administrador. Guarde a senha inicial em um canal seguro e troque-a após o primeiro acesso.
6. O e-mail é opcional. Sem provedor, administradores criam contas de solicitantes em `/administracao/permissoes`; para ativar cadastro público com link, configure `MAILER_ENABLED=true`, `RESEND_API_KEY` e `MAIL_FROM_ADDRESS` autorizado.
7. Defina `WEB_HOST_PORT` para a porta interna publicada no host; configure domínio, proxy reverso e certificado TLS no Dokploy apontando para o serviço `web`.

No Dokploy, crie uma aplicação Docker Compose ligada ao repositório e a `compose.yaml`. Cadastre as variáveis como segredos do ambiente. Não exponha a porta do PostgreSQL. Atualizações devem usar uma revisão versionada do repositório; examine `docker compose ps`, `docker compose logs server` e os health checks após cada implantação. O frontend responde em `/health`, e a API em `/api/actuator/health`. O `server` aguarda o PostgreSQL saudável; `web` aguarda o `server` saudável. Os serviços reiniciam salvo parada explícita.

Faça backup consistente do PostgreSQL antes de atualizações de esquema, por exemplo com `pg_dump` executado no contêiner e guardado fora da VPS. Teste restauração em ambiente isolado. Reverter uma imagem não reverte automaticamente migrações: planeje compatibilidade de esquema antes do rollback. Nunca restaure dados acadêmicos em produção.

A execução local segue o [README](../README.md). A configuração de Dokploy ainda precisa de teste em uma instância real; não há evidência de publicação em VPS.

## Credenciais do PostgreSQL e recuperação

Em produção, provisione duas contas LOGIN distintas, ambas sem privilégios de superusuário. A conta de migração deve possuir o schema da aplicação e seus objetos. A conta de runtime deve receber somente os grants da aplicação. Em banco existente, confira e ajuste o ownership com o administrador antes de trocar as credenciais. Mantenha a conta de administração do PostgreSQL fora das credenciais da API.

1. Aplique as migrações com a conta proprietária do schema em uma primeira inicialização isolada, sem tráfego público.
2. Crie a conta de runtime com senha definida pelo gerenciador de segredos ou `\password`. Execute `psql -X -v runtime_role=ites_runtime -f database/grant_runtime.sql` na base como a conta de migração. Aplique os grants com as migrações em dia. Reexecute o script após criar tabelas em novas migrações.
3. Em Dokploy, configure `SPRING_PROFILES_ACTIVE=production`, `DB_MIGRATION_USERNAME`, `DB_MIGRATION_PASSWORD`, `DB_RUNTIME_USERNAME` e `DB_RUNTIME_PASSWORD`. Use a conta de migração exclusivamente para Flyway e a de runtime para o datasource. O perfil exige cookie seguro. Configure `APP_BASE_URL` e `AUTH_BROWSER_ORIGINS` com a origem HTTPS pública.
4. Verifique em homologação o login, a fila, a criação de demanda e o histórico. A conta de runtime deve receber erro ao alterar o schema, modificar eventos ou consultar `flyway_schema_history`.

### Histórico legado da migration V28

Branches históricos usaram `V28` para scripts diferentes: `root_page_navigation`
no `dev` antigo e `demand_manager_permissions` na linha atual. Se Flyway reportar
exatamente o checksum aplicado `780918752` contra o checksum local `-1577935527`,
faça backup antes e rode `repair` com as credenciais de migration; depois inicie
a aplicação para executar as migrations pendentes (incluindo V35, que garante as
permissões de `DEMAND_MANAGER`). O `repair` atualiza o histórico, não executa SQL.

Com o container do servidor parado, o Flyway CLI pode ser executado na rede Compose:

```sh
docker compose stop server
docker run --rm --network ites-manage-system_ites \
  -v "$PWD/server/src/main/resources/db/migration:/flyway/sql:ro" \
  redgate/flyway:12-alpine repair \
  -url="jdbc:postgresql://postgres:5432/${DB_DATABASE:-ites}" \
  -user="$DB_MIGRATION_USERNAME" -password="$DB_MIGRATION_PASSWORD"
docker compose up -d server
```

Confirme o checksum, o resultado das migrations e a saúde do servidor. Não execute
`repair` para outros erros de checksum: investigue a alteração e restaure ou crie
uma nova migration conforme necessário.

Exemplo de backup para uma máquina com acesso ao projeto Compose e credenciais da base. Execute com uma conta autorizada a ler todos os objetos. Armazene o arquivo em destino protegido e fora do host de produção.

```sh
umask 077
docker compose exec -T postgres pg_dump -U ites -d ites -Fc > ites.dump
pg_restore --list ites.dump
```

Para testar a recuperação, crie um banco vazio em uma instância PostgreSQL isolada e execute `pg_restore --exit-on-error --no-owner --no-acl --dbname=ites_restore ites.dump`. Compare as contagens de demandas, eventos e versões Flyway com a origem. Reaplique ownership e grants com as contas do ambiente de recuperação e execute os smoke tests antes de liberar tráfego. Registre duração, data do último backup recuperável e frequência de execução. A restauração local usada na auditoria não comprova recuperação da infraestrutura real.
