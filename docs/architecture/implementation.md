# Arquitetura implementada

## Visão geral

A plataforma ITES adota uma aplicação modular com um frontend, uma API e um banco relacional.

```mermaid
flowchart LR
    Visitante[Visitante] --> Web[Portal e áreas autenticadas]
    Solicitante[Solicitante] --> Web
    Administrador[Equipe autorizada] --> Web
    Web --> API[API Spring Boot]
    API --> Auth[Autenticação e concessões]
    API --> Domain[Serviços institucionais e de demandas]
    API --> Editor[Persistência de páginas]
    Auth --> DB[(PostgreSQL)]
    Domain --> DB
    Editor --> DB
```

## Responsabilidades

- `web/`: portal institucional, jornadas de solicitantes, administração, editor visual e chamadas à API.
- `server/`: identidade, sessões, concessões, validação de negócio, operações administrativas, auditoria e persistência.
- `database/`: scripts acadêmicos, consultas, rotinas administrativas, privilégios e verificações reproduzíveis.
- `docs/`: requisitos, decisões técnicas, modelo de dados, implantação e validações.

Flyway em `server/src/main/resources/db/migration/` é a única fonte operacional das migrações. `database/coursework/product/01_apply_migrations.sql` inclui esses mesmos arquivos, em ordem, para permitir inspeção isolada do schema atualizado; não mantém uma cópia das tabelas nem registra um histórico Flyway. `database/coursework/run_all.sql` preserva o exercício acadêmico independente e `run_product.sql` orquestra a inspeção do schema operacional. Nenhum deles substitui as migrações da aplicação.

No Compose, o papel de bootstrap do PostgreSQL não é enviado ao backend. O Flyway usa `DB_MIGRATION_USERNAME` e `DB_MIGRATION_PASSWORD`; o datasource da aplicação usa `DB_USERNAME` e `DB_PASSWORD`. A role runtime não tem superusuário, criação de banco/papéis ou permissão de DDL no schema público. Para bancos novos, os papéis e grants são inicializados automaticamente; volumes existentes requerem backup e execução administrativa de `database/bootstrap_app_roles.sh` antes da atualização.

## Identidade e autorização

A autenticação por sessão é compartilhada entre as áreas da plataforma. Os papéis e as concessões são persistidos no PostgreSQL. A afiliação a uma organização não concede acesso administrativo. O backend valida cada operação protegida e restringe demandas ao solicitante proprietário.

O administrador inicial pode ser provisionado uma única vez pelas variáveis `INITIAL_ADMIN_EMAIL` e `INITIAL_ADMIN_PASSWORD`. A conta é marcada como verificada e recebe o papel administrativo sem depender de e-mail; o provisionador não substitui a senha de uma conta preexistente. A equipe cria contas de solicitantes pela área autenticada de usuários e papéis. O cadastro público está desativado: os endpoints antigos respondem `410 Gone` e as rotas de cadastro do navegador levam ao login. Consultar os dados mínimos de um convite de organização pelo token continua público; aceitá-lo exige uma conta autenticada. O segundo fator não é obrigatório.

## Portal e editor de páginas

O portal resolve caminhos somente contra publicações ativas e seus snapshots: rascunhos e páginas sem publicação não são entregues ao visitante nem listados como conteúdo público. O projeto `ITES` atende `/`; o projeto `Demandas` atende `/demandas` e permite enviar uma solicitação sem login. Projetos não raiz podem receber um prefixo próprio, configurado ao abrir o editor ou pelo caminho no cabeçalho. A API valida a unicidade do prefixo publicado.

A administração edita conteúdo público por meio de um catálogo permitido de blocos, propriedades e URLs validadas. O editor grava primeiro uma cópia local e envia alterações ao servidor por ação explícita de salvar (também disponível em `Ctrl/Cmd+S`); não há autosave remoto. Rascunhos no servidor são versionados e a publicação com auditoria é transacional. O documento persistido não executa código. Login, contas, solicitações recebidas, decisões e indicadores permanecem em telas autenticadas e protegidas pela API; não são páginas públicas do construtor.

O formulário publicado de entrada de demandas é público e aceita envios anônimos. A consulta de demandas, usuários, solicitações de acesso, decisões administrativas e informações pessoais fica em telas e rotas protegidas. A configuração visual não controla autorização nem substitui validações da API.

## Decisões de arquitetura

| ADR | Decisão |
|---|---|
| ADR-001 | React, Spring Boot, PostgreSQL e Flyway compõem uma aplicação modular. |
| ADR-002 | Identidade, autorização e persistência são compartilhadas entre portal e gestão. |
| ADR-003 | A capacidade do solicitante é informada por demanda, não fixada na conta. |
| ADR-004 | Transições de situação e eventos de auditoria são registrados de forma consistente. |
| ADR-005 | O editor altera somente páginas de conteúdo e blocos validados. |
| ADR-006 | Dados demonstrativos ficam separados da inicialização de produção. |
