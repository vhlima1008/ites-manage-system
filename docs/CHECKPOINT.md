# Estado atual da plataforma

A plataforma está organizada em `web/`, `server/` e `database/`. O portal público, as áreas autenticadas e o editor compartilham autenticação, autorização e persistência. O projeto `ITES` publica a raiz `/`; o projeto `Demandas` publica `/demandas` e aceita solicitações sem login.

## Implementado

- Portal público com áreas institucionais e acesso ao fluxo de demandas.
- Login e sessão; criação de contas por equipe autorizada. Cadastro e solicitação pública de acesso permanecem desativados.
- Administrador inicial configurável por ambiente e preparado apenas quando a conta ainda não existe.
- Cadastro de organizações e associação por demanda.
- Envio e acompanhamento persistente de demandas com código e histórico.
- Preferência de aviso por e-mail sobre disposições iniciais, com opt-in, prova independente de posse do endereço e sem envio para intake anônimo.
- Administração com classificação, filtros, decisões justificadas e permissões explícitas.
- Editor de páginas com catálogo controlado, rascunhos, prévia, publicação e retirada do ar.
- Apenas páginas com publicação ativa são resolvidas publicamente. O editor salva rascunhos por ação explícita e mantém recuperação local.
- Compose com frontend, API, PostgreSQL, proxy interno e volume persistente.
- Pipeline de integração contínua para validação automatizada de pull requests.

## Estado de validação registrado

Nesta revisão, a suíte frontend passou com 50 testes, lint e build; a suíte completa do backend passou com 49 testes em cópia temporária e o Flyway aplicou V31. O percurso de inspeção V1–V31 passou em PostgreSQL descartável; evidências: [schema V31](database/evidence/product-schema-validation-postgresql16-v31.md). O Compose smoke, a persistência após recriação de contêineres e a separação de roles haviam passado na validação anterior. A pipeline remota exige abrir um pull request para `main`; ainda são necessários testes de navegador ponta a ponta e validação em VPS/Dokploy com os segredos e domínio do ambiente real.

Na implementação FEAT-002, `./mvnw --batch-mode --offline verify` passou em cópia temporária com 53 testes, incluindo os 17 testes direcionados de confirmação, transições, intake anônimo e falha do gateway. O runner PostgreSQL descartável aplicou V1–V32 e validou 36 tabelas, seis gatilhos e o default desligado da preferência. No frontend, typecheck, lint e 50 testes passaram; `npm run build` passou com o aviso já conhecido de chunks acima de 500 kB. Falhas de entrega são registradas pelo mailer e não alteram a decisão; a configuração do provedor aparece na resposta da preferência.

## Pendências

- Executar a pipeline no GitHub e configurar a proteção da branch com o job agregado obrigatório.
- Obter aceite acadêmico para as exceções semânticas do modelo de coursework; a documentação já distingue o modelo acadêmico do schema operacional.
- Aplicar o provisionador de credenciais ao volume de produção, após backup, antes da atualização da aplicação.
- Validar acessibilidade, navegação ponta a ponta e persistência em recriação no ambiente de implantação.
- Configurar e-mail, domínio, TLS, backups e recuperação no ambiente Dokploy.
- O PDF original de requisitos e o modelo institucional não estavam disponíveis no repositório.
