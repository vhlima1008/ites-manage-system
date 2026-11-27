# Estado de implementação da plataforma ITES

Atualizado em 27/11/2026. Este estado incorpora rotas públicas de projetos, intake anônimo de demandas, criação de workspaces e salvamento explícito de rascunhos.

## Arquitetura atual

O repositório mantém frontend React/TypeScript/Vite em `web/`, backend Java/Spring Boot em `server/`, scripts relacionais e acadêmicos em `database/` e documentação em `docs/`. O PostgreSQL é a fonte de persistência. Flyway em `server/src/main/resources/db/migration/` é o único fluxo de migração operacional.

A interface combina o portal institucional, jornadas autenticadas e administração. O editor de páginas compartilha identidade, autorização e persistência com a API. A administração de concessões é aplicada no backend. O documento visual é validado e não executa código arbitrário.

## Funcionalidades disponíveis

- Login, sessão e gestão de conta; a equipe autorizada cria solicitantes na área interna. Cadastro público está desativado.
- Provisionamento do primeiro administrador por variáveis de ambiente, com e-mail marcado como verificado e sem segundo fator obrigatório.
- Organizações, membros, papéis e permissões explícitas.
- Criação, classificação, decisão e acompanhamento de demandas com histórico.
- Formulário público `/demandas` aceita envios anônimos; consulta, classificação e decisão de demandas exigem autenticação e permissão.
- Notificações por e-mail sobre decisões iniciais podem ser ativadas pelo solicitante autenticado após confirmação de posse do endereço; preferência começa desligada e intake anônimo não recebe mensagem.
- Páginas institucionais com versões de rascunho, prévia, publicação e retirada do ar.
- Landing page inicial importada para o projeto `ITES` com `site_role = ROOT`; o editor principal controla rascunho, prévia e publicação, e `/` lê a versão publicada desse projeto. O documento anterior permanece como origem histórica da importação.
- O projeto `Demandas` é provisionado e publicado em `/demandas`. Projetos não raiz têm prefixo próprio configurável pelo cabeçalho ou na primeira entrada do editor; o backend impede prefixos reservados ou duplicados.
- O resolvedor público retorna somente snapshots de publicações ativas. Páginas sem publicação não aparecem para visitantes.
- O administrador principal publica diretamente o projeto raiz; outros projetos continuam sujeitos à revisão. O projeto raiz é único e não pode ser excluído pela API.
- Papel `ADMINISTRATOR` recebe os grants cadastrados e grants futuros por trigger da migration V24; a V25 cadastra concessões analíticas e os demais papéis mantêm acesso explícito.
- A autoridade do administrador é resolvida pelo papel persistido em cada operação de escopo organizacional. O bypass central não depende de JWT/cache e valida que a organização e cada projeto/tema consultados pertencem ao escopo informado. Usuários sem esse papel continuam sujeitos a membership, disponibilidade de módulo e grants explícitos.
- A edição da página inicial é feita pelo projeto raiz na área autenticada de projetos; a navegação pública não oferece uma ação separada de edição.
- O editor grava primeiro no armazenamento local e envia ao servidor por ação explícita de salvar ou `Ctrl/Cmd+S`; o autosave remoto foi removido. Recuperação local e alerta para alterações não salvas protegem rascunhos.
- Painel privado de demandas com filtros, indicadores, gráficos/tabelas configuráveis e persistência versionada no mesmo modelo de páginas, com grants dedicados.
- Relatórios individuais com histórico, exportação CSV filtrada e impressão do navegador para salvar como PDF.
- Respostas de formulários de projetos continuam consultáveis a partir da página da publicação, preservando a versão histórica do esquema e o controle por escopo organizacional/projeto.
- Compose com serviços web, API e PostgreSQL, volume persistente e verificações de saúde.
- Pipeline GitHub Actions com verificações de frontend, backend, imagens e execução de smoke tests.

## Validações registradas

- Validação de base anterior à V31: `npm run typecheck`, `npm run lint -- --max-warnings=0`, `npm test` (50 testes) e `npm run build` passaram; o build mantém avisos de bundles acima de 500 kB. `./mvnw --batch-mode -o verify` passou com 47 testes. `docker compose config --quiet`, build isolado e smoke do Compose passaram: estado inicial, páginas não publicadas ocultas, raiz e `/demandas` resolvidas, envio anônimo aceito e APIs internas protegidas. O percurso `database/coursework/run_product.sql` aplicou V1–V30 e validou 36 tabelas e seis gatilhos. A persistência foi confirmada após recriar os contêineres do projeto de CI isolado; os ambientes descartáveis foram removidos ao final.

## Trabalho iniciado nos itens pendentes em 27/11/2026

- FIX-005: os blocos `HeroClassic`, `HeroSplit` e `AboutClassic` deixaram de exibir uma frase promocional em inglês e fotos externas padrão quando não há imagem configurada. O rascunho e a publicação existente foram preservados. Há um rascunho textual de `Quem somos` em `docs/content-drafts/`, com fonte identificada e sem mídia; o responsável pelo conteúdo ainda precisa revisar e aprovar o texto e confirmar o estado da página publicada.
- FEAT-001: testes de regressão cobrem 404 anônimo para projetos sem publicação e rejeição dos 28 prefixos reservados. A migration V31 permite a ação de auditoria `PROJECT_ROUTE_PREFIX_UPDATED`, que antes era rejeitada pela constraint de V21. O piloto `Quem somos` está preparado como candidato isolado; ainda não foi integrado ao documento raiz porque a publicação envia o documento completo e não há gate editorial por página. A migração e eventual ponte para `/institucional/:slug` aguardam revisão do conteúdo.
- FEAT-002: a V32 adiciona prova de posse de caixa separada do campo administrativo `email_verified_at` e opt-in persistido, inicialmente desligado. Só decisões iniciais vinculadas a solicitantes autenticados podem enviar aviso genérico pós-commit; intake anônimo fica fora. `deliveryAvailable` expõe se o provedor está configurado; falhas são registradas pelo mailer sem reverter a decisão.
- Verificações anteriores desta etapa: `npm run typecheck`, `npm test` (50), `npm run lint -- --max-warnings=0` e `npm run build` passaram; o build mantém aviso para os chunks `blocks` e `export` acima de 500 kB. `./mvnw --batch-mode -o verify` passou em cópia temporária com 49 testes; `ProjectFlowTests` passou com 21. O percurso PostgreSQL anterior aplicou V1–V31 e confirmou 36 tabelas e seis gatilhos.
- FEAT-002 foi validada em cópia temporária do backend: `./mvnw --batch-mode --offline verify` executou 53 testes, sem falhas. A suíte direcionada executou 17 testes, sem falhas. `database/coursework/run_product.sql` aplicou V1–V32 e passou em PostgreSQL 16 descartável, validando 36 tabelas, 17 permissões, seis gatilhos e o default desligado. `git diff --check` passou.

- Frontend: `npm run typecheck`, `npm test` (50 testes), `npm run lint` e `npm run build` concluíram com sucesso. O Vite ainda emite um aviso de tamanho para os bundles `blocks` e `export` acima de 500 kB.
- Backend: `./mvnw clean test -B` executado em contêiner JDK com Docker/Testcontainers: 44 testes, sem falhas. Uma execução adicional de `./mvnw -Dtest=ItesFlowTests,ProjectFlowTests test -B` validou 25 testes, sem falhas, incluindo concessões futuras, filtros autorizados e auditoria de respostas.
- Migrações V24–V26: aplicadas com sucesso em bancos PostgreSQL 16 limpos nos testes integrados. A sincronização de permissões atuais/futuras, o catálogo analítico e a página privada do painel foram exercitados.
- Regressão administrativa em `OrganizationPermissionFlowTests`: 11 testes passaram. O administrador sem membership ou grants locais consultou a auditoria, recebeu organizações e funcionalidades, criou e acessou projetos em mais de uma organização, listou revisão pendente e a aprovou; a combinação de projeto com organização incorreta não foi autorizada e o usuário comum permaneceu bloqueado. Uma permissão global criada após o provisionamento foi associada ao papel pelo gatilho V24.
- Fluxo HTTP da edição da página inicial foi originalmente coberto por `ItesFlowTests.institutionalPageRequiresGrantsAndPublishesSavedDocument`, incluindo rascunho, persistência, publicação pública e negação a usuário sem grant. A validação Playwright no Compose também passou: login real, link do editor no portal, adição/remoção/reordenação de blocos, persistência após recarga, isolamento entre rascunho e versão pública, publicação visível na rota `/`, restauração da versão publicada e negação de edição sem sessão. A versão original foi restaurada e sua leitura pública final confirmou HTTP 200 e revisão 13.
- A tela administrativa `Revisões` foi aberta pelo navegador autenticado e exibiu o estado vazio esperado sem erro de autoridade. A API de caixa de entrada e o endpoint de auditoria responderam HTTP 200 para a conta administrativa. A decisão de uma solicitação pendente foi validada pela suíte integrada, pois a base local não continha solicitações pendentes.
- Compose: `docker compose config --quiet`, `docker compose build server web` e `docker compose up -d --build` concluíram sem erros. Os três serviços estão saudáveis. A rota pública do portal e a API da página inicial responderam HTTP 200; o painel foi confirmado como privado (rota institucional HTTP 404 e API sem autenticação HTTP 401).
- Registro histórico do banco local em 19/11: Flyway estava na V27; havia um projeto `ROOT` `ITES`, 17 permissões administrativas e uma página `inicio` publicada com sete blocos. A validação documentada em V30 antecede a migration V31, que corrige a auditoria da alteração de prefixos.
- Banco acadêmico: consultas, procedures, functions, triggers, constraints e perfis foram executados em PostgreSQL 16 dedicado; os resultados estão na pasta de evidências do banco.

As validações anteriores desta seção foram realizadas em 18/11/2026; a regressão administrativa e o fluxo de navegador foram executados em 19/11/2026, conforme [evidências](security/admin-and-landing-validation.md). O build do backend no Dockerfile compila e empacota, mas não executa a suíte; os testes foram executados separadamente com Testcontainers. O ambiente de desenvolvimento em `http://localhost:3000` foi atualizado e permaneceu saudável após a recriação.

## Migração do projeto raiz em 19/11/2026

- A V27 criou `projects.site_role`, a restrição de valor e um índice parcial que impede mais de um projeto `ROOT`.
- A inicialização criou o projeto `ITES` a partir da última publicação institucional. A API pública passou a consultar `publication_versions` do projeto; o editor institucional isolado foi removido do frontend e suas operações de alteração de `inicio` respondem 404.
- No Compose local, login administrativo, descoberta do projeto, listagem, gravação de rascunho, isolamento público, publicação direta, nova edição e republicação responderam HTTP 200. O título original foi restaurado. O banco confirmou exatamente um projeto raiz.
- `ItesFlowTests.rootProjectSeparatesDraftAndPublicationAndRequiresAdministrator` passou em PostgreSQL 16 com Testcontainers; a classe executou seis testes sem falhas. O teste verifica provisionamento idempotente, publicação direta, isolamento do rascunho, negação ao usuário comum e bloqueio de exclusão do projeto raiz.
- Frontend: 50 testes passaram; `npm run typecheck` e `npm run lint -- --max-warnings=0` concluíram sem erros. O build das imagens `server` e `web` passou, e os três serviços do Compose ficaram saudáveis.

## Revisão responsiva da interface em 25/11/2026

- A listagem de projetos agora explica que os resultados pertencem à organização ativa, mostra a quantidade de páginas e destaca o projeto raiz. O selo no editor identifica o projeto (`Projeto raiz · rota /`) sem confundi-lo com o nome da página selecionada.
- A navegação administrativa usa o shell compartilhado e distingue a revisão editorial da gestão de demandas. Em telas estreitas, o breadcrumb redundante é ocultado e os controles do editor ocupam linhas responsivas; o seletor da organização permanece acessível.
- As três páginas prontas de portfólio foram removidas do catálogo. Blocos específicos de portfólio não são oferecidos para novas inserções, enquanto os renderizadores permanecem para manter compatibilidade com documentos já persistidos.
- Playwright percorreu o portal, projetos, catálogo, editor, gestão de demandas, revisões, indicadores e papéis. Foram capturadas 13 imagens em `docs/evidence/interface-review/`; os viewports de 1920×1080 e 390×844 não tiveram overflow horizontal. As APIs da fila de demandas e de revisões responderam HTTP 200, sem erros JavaScript.
- Lint, verificação de tipos e 50 testes do frontend passaram após as alterações. A imagem Docker web foi reconstruída com sucesso; os avisos de bundle acima de 500 kB permanecem.
- A análise visual havia encontrado microtexto em inglês e fallback para fotografia genérica nos renderizadores. Esses elementos fixos foram removidos, sem alterar rascunhos ou snapshots persistidos. O conteúdo atual da página `About` publicada não foi confirmado; o modelo `About` do catálogo não prova que esteja no projeto raiz. Revisar conteúdo institucional e autorizar mídia continua pendente no FIX-005.
- Chromium headless carregou `/` no Compose e encontrou o título publicado. A validação de navegador registrada anteriormente para edição se refere ao editor institucional anterior; a interação visual completa no novo editor ainda requer execução de navegador.

## Limitações e riscos

1. O conteúdo legado de notícias, eventos, biblioteca e publicações ainda é parcialmente estático e depende de revisão/conteúdo aprovado para migração. Telas operacionais e de conta permanecem internas por definição. Um modelo geral de publicação privada e grants por página ainda não existe.
2. A publicação em Dokploy/VPS ainda não foi executada neste ambiente.
3. O Compose usa papéis separados de bootstrap, migração e runtime. Volumes existentes precisam receber o provisionamento administrativo documentado antes de atualizar a aplicação.
4. Os scripts acadêmicos e o diagrama ainda não representam o esquema operacional completo; catálogos semânticos finitos têm exceções de contagem documentadas.
5. A proteção obrigatória da branch depende de configuração no GitHub e da execução do workflow no remoto.
6. Contas são criadas internamente; notificações por e-mail continuam desligadas por padrão e exigem configuração do provedor, opt-in e confirmação do endereço.
7. O PDF original de requisitos e o modelo institucional não estavam disponíveis no repositório.

## Próximos passos

1. Executar testes reais de navegador para consulta de respostas, painel e impressão em PDF.
2. Executar a pipeline no GitHub e configurar as verificações obrigatórias da branch protegida.
3. Completar reconciliação e aceite acadêmico do modelo de dados.
4. Antes da atualização de produção, fazer backup e executar `database/bootstrap_app_roles.sh` no volume existente conforme `docs/deployment.md`.
5. Preparar domínio, HTTPS, backups e segredos no Dokploy; nenhuma publicação em VPS foi executada.

## Limitações desta evolução

- O relatório em PDF usa a impressão do navegador e não é gerado no servidor.
- As visualizações analíticas agregam demandas. Respostas de formulários de projetos seguem suas páginas e autorizações atuais, sem agregação entre organizações.
- Os dashboards persistidos são privados e versionados; ainda não há compartilhamento público.
- A consulta administrativa apresenta até 500 demandas recentes; CSV está limitado a 10 mil registros por solicitação.
