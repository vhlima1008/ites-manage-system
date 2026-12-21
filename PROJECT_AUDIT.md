# Auditoria de implementação do portal e sistema de gestão ITES

> As 12 seções abaixo registram a linha de base auditada. O [acompanhamento das correções](#acompanhamento-das-correções) no fim do arquivo registra o estado após a implementação. A métrica de 62,66% pertence à linha de base.

## 1. Resumo executivo

**Referência:** IFRJ Campus Niterói, commit `0f9dd950008c54efebab51ca9497dc28fff4f30e`, 20/12/2026 (America/Sao_Paulo).

A aplicação roda em Docker com React/Nginx, Spring Boot e PostgreSQL 16. A inicialização em banco limpo aplicou Flyway V1–V27. O portal público, a autenticação e os fluxos de solicitação têm implementação integrada. A fila administrativa apresenta dois bloqueios distintos: o papel `DEMAND_MANAGER` não recebe grants e a opção “Todas” retorna HTTP 500 para um administrador. Os bancos acadêmicos PostgreSQL e MongoDB foram executados de forma independente do produto.

**Contagem da auditoria:** 158 requisitos avaliados. ✅ 99 implementados, 🟡 39 parciais, ❌ 10 ausentes, 🔴 6 quebrados e ⚪ 4 não verificados. **Conclusão verificada: 62,66%**.

A unidade de contagem é cada ID das tabelas de avaliação com seis colunas, incluindo as dívidas. Tabelas auxiliares de execução, transições e mapeamento de schema ficam fora do denominador. A taxa de conclusão verificada é **Implementado ÷ total**. As demais classificações recebem zero crédito. A taxa mede escopo de requisitos auditados, sem ponderação por risco.

**Legenda:** ✅ **Implementado** quando completo e sustentado por evidência. 🟡 **Parcialmente implementado** quando incompleto. ❌ **Ausente** quando a implementação procurada não foi encontrada. 🔴 **Quebrado** quando há falha demonstrada. ⚪ **Não verificado** quando faltam evidência ou acesso. **P0** crítico, **P1** alto, **P2** médio e **P3** baixo. **—** indica ausência de ação pendente. Evidência refere-se a leitura de código, execução desta auditoria ou fonte histórica explicitamente identificada. A seção 12 descreve o alcance de cada execução.

## 2. Requisitos funcionais e engenharia de requisitos

Nas referências desta seção, `Ites/*Controller.java` e `Ites/*Service.java` ficam em `server/src/main/java/br/com/ites/server/{controllers,services}/`. Os caminhos HTTP do backend usam o prefixo externo `/api` no Nginx.

| ID | Requisito | Status | Evidência | Lacuna / Próxima ação | Prioridade |
|---|---|---|---|---|---|
| F-01 | Portal institucional anônimo | ✅ Implementado | `web/src/pages/ites/PortalPage.tsx:10–34` lê o documento publicado. `GET /` e `GET /api/ites/pages/inicio` responderam 200 | — | — |
| F-02 | Acesso público somente a conteúdo publicado | ✅ Implementado | `InstitutionalPageController.published` (40–62) exige versão publicada ou publicação ativa do projeto raiz. CT23 e CT24 exercitam ausência de conteúdo | O catálogo público ainda lista títulos e slugs de páginas sem versão. O requisito foi avaliado para o conteúdo da página | — |
| F-03 | Criação e edição de páginas pela administração | 🟡 Parcialmente implementado | `ProjectController` e `BuilderPage.tsx` permitem criar e editar projetos/páginas no builder. `InstitutionalPageController:35–165` opera em slugs existentes, sem criação de slug institucional via API | Oferecer criação de páginas no catálogo institucional ou documentar como integrar páginas do builder a esse catálogo | P2 |
| F-04 | Gerenciar e recuperar rascunhos | ✅ Implementado | `InstitutionalPageController:64–104,145–165` guarda revisões, detecta conflito e restaura publicação como rascunho. `ProjectService` mantém revisões do projeto raiz | — | — |
| F-05 | Prévia privada | ✅ Implementado | `web/src/pages/editor/PreviewPage.tsx`, `ProjectController` e `ItesFlowTests.rootProjectSeparatesDraftAndPublicationAndRequiresAdministrator` conectam prévia, projeto e proteção do rascunho | — | — |
| F-06 | Publicação e retirada | ✅ Implementado | `InstitutionalPageController:106–143` usa grants, versão e evento. `PublicationController:65,140` publica e altera o estado da publicação do builder | — | — |
| F-07 | Login e sessão | ✅ Implementado | `AuthController`, `BrowserAuthController`, `AuthFlowTests`; login inicial via API 200 e CT01 valida login no navegador | — | — |
| F-08 | Validação de e-mail e senha | ✅ Implementado | `services/User/Auth/SignupService.java`, `PasswordPolicy.java` e `web/src/pages/auth/lib/validation.ts`; CT02–CT04 cobrem senha incorreta/em branco e e-mail fora do limite | Cadastro e recuperação por e-mail exigem provedor. Ver INF-07 | — |
| F-09 | Rotas privadas | ✅ Implementado | `configs/Security/SecurityConfig.java:97+`, proteção de rotas em `web/src/router/`, CT05 e `GET /api/ites/demands` anônimo retorna 401 | — | — |
| F-10 | Gestão de perfil | 🟡 Parcialmente implementado | `AccountController:58–159` oferece sessões, senha, mudança de e-mail, exclusão e TOTP. HU03 prevê manutenção de dados de perfil. Não foi localizada edição pelo titular de nome e WhatsApp | Implementar ou formalizar o escopo de perfil de HU03 | P2 |
| F-11 | Gerenciar organizações e vínculos | ✅ Implementado | `ItesOrganizationController:23–60`, `OrganizationAdministrationController`, `OrganizationMembersPage.tsx` e associações em V9–V11. Validação de vínculo em `DemandService.create` | Rever estado do vínculo no fluxo de demanda, conforme SEC-02 | — |
| F-12 | RBAC e atribuição/revogação | 🟡 Parcialmente implementado | `RoleController:26–66`, `GrantsPage.tsx`, `app_user_roles`; V24 sincroniza grants do administrador. F01 confirma papel de gestor sem grants | Definir matriz e corrigir provisionamento do gestor | P1 |
| F-13 | Permissões granulares | ✅ Implementado | `ItesAccessService.require`, `OrganizationAuthorizationService`, V10–V12 e V25. Operações separam leitura, classificação, decisão, publicação e exportação | — | — |
| F-14 | Autorização no backend | ✅ Implementado | `SecurityConfig`, grants por operação e titular no SQL de demandas. CT13, CT20 e CT21 distinguem acesso comum, papel e escopo | — | — |
| F-15 | Registrar demanda autenticada | ✅ Implementado | `DemandController:19–23`, `DemandService:26–49`, `DemandsPage.tsx`, CT06 | — | — |
| F-16 | Identificador único `ITES-` | ✅ Implementado | V23:37–40 define default `ITES-` com sufixo hexadecimal e `UNIQUE`; CT06 valida o código observado | — | — |
| F-17 | Dez caracteres significativos | 🟡 Parcialmente implementado | V23:45 usa `length(btrim(description)) >= 10`; CT07–CT09 verificam 9, 10 e espaços nas pontas. Sonda SQL retornou comprimento 10 para oito letras entre dois tabs, que `btrim` preserva | Normalizar a regra no servidor e testar tabs, quebra de linha e espaços Unicode | P2 |
| F-18 | Serviço, urgência e classificação | ✅ Implementado | `DemandService:26–49,82–89`, V23:42–53, formulário e classificação administrativa. Urgência usa enum SQL e serviço é armazenado separadamente do setor econômico | — | — |
| F-19 | Acompanhamento pelo solicitante | ✅ Implementado | `DemandService.listOwned/getOwned`, `DemandsPage.tsx`, CT13–CT14 mostram situação e justificativa | Listagem retorna até 100 registros. Ver dívida adicional DT-A04 | — |
| F-20 | Acesso somente às próprias demandas | ✅ Implementado | `DemandService:52–68` condiciona listagem e detalhe por `requester_id`. CT13 e `ItesFlowTests` cobrem isolamento | — | — |
| F-21 | Fila administrativa | 🔴 Quebrado | `DemandService:71–79`, `AdminDemandsPage.tsx:7–30`, F02/CT25. Estado inicial “Todas” chama a API sem filtro e recebe 500 | Tipar o parâmetro nulo ou omitir a cláusula quando não houver filtro | P1 |
| F-22 | Busca e filtros de demandas | 🟡 Parcialmente implementado | CT15 demonstra filtro por situação. `DemandAnalyticsPage.tsx:45,132` tem busca integrada ao endpoint analítico. Na fila de revisão há seletor de situação e erro em “Todas”, sem busca textual | Incorporar busca à fila e validar filtros combinados/paginação | P1 |
| F-23 | Aceitar e rejeitar | ✅ Implementado | `DemandService.decide:92–118` e `AdminDemandsPage.tsx:44–48` executam as duas decisões com grant. CT16 cobre aceite. Sondagens em dados descartáveis descritas na seção 12 | Restaurar o acesso do papel operacional em F-12 | — |
| F-24 | Justificativa obrigatória e nota de conclusão | ✅ Implementado | `DemandService:93–110`, V23:53,63, CT17–CT19 | — | — |
| F-25 | Validar ciclo de vida | ✅ Implementado | `DemandService:102–110` e trigger V23:95–106 aplicam as transições da tabela abaixo | — | — |
| F-26 | Histórico persistente de decisão e situação | ✅ Implementado | `DemandService:92–118` usa lock, atualização e INSERT de evento na mesma transação. V23:57–65 define autor, motivo e data | Produção ainda precisa de proteção contra escrita direta, SEC-03 | — |
| F-27 | Painel gerencial | ✅ Implementado | `DemandDashboardController:34–65` carrega e versiona configuração privada. `DemandAnalyticsPage.tsx:129–146` consome e renderiza blocos | — | — |
| F-28 | Indicadores de desempenho | ✅ Implementado | `DemandAnalyticsController:31–41` e `DemandAnalyticsService` agregam total, situação, urgência, serviço, setor e série mensal, conforme UI | — | — |
| F-29 | Relatórios | ✅ Implementado | `GET /api/ites/reports/demands/{id}`; `DemandAnalyticsPage.tsx:146` exibe dados e histórico do relatório individual | — | — |
| F-30 | CSV | ✅ Implementado | `DemandAnalyticsController:52–76` aplica grants/filtros, entrega CSV e escapa células. `DemandAnalyticsPage.tsx:75–86` baixa o arquivo | Exportação de relatórios limitada a 10 mil registros. Ver DT-A04 | — |
| F-31 | Impressão ou exportação em PDF | ✅ Implementado | `DemandAnalyticsPage.tsx:129,146` chama `window.print()` e `ites.css` define estilos de impressão. Sonda Chromium confirmou a ação e gerou PDF | O critério aceita impressão. PDF automático é uma pendência separada, DT-12 | — |
| F-32 | Gestão de respostas de formulários | ✅ Implementado | `PublicationController:168–191`, `PublicationDetailsPage.tsx`, `ProjectFlowTests` e V18–V22 persistem esquema histórico e oferecem consulta/CSV com autorização por projeto | Cobertura E2E a ampliar em T-10 | — |

| Estado de origem | Transições permitidas | Validação |
|---|---|---|
| Criação | Pendente | Default V23 e CT06 |
| Pendente | Aceita para atendimento, Recusada, Cancelada | Serviço, trigger, CT16 e sondagens da seção 12 |
| Aceita para atendimento | Em atendimento, Cancelada | Serviço e trigger. CT18–CT19 preparam o avanço para Em atendimento |
| Em atendimento | Concluída, Cancelada | Serviço e trigger. CT18/CT19 verificam exigência de nota e conclusão |
| Concluída, Recusada, Cancelada | Estados terminais | `default -> false` no serviço e guarda SQL; sondagens da seção 12 |

| ID | Requisito | Status | Evidência | Lacuna / Próxima ação | Prioridade |
|---|---|---|---|---|---|
| HU01 | Portal e conteúdo publicado | ✅ Implementado | `docs/requirements/user-stories.md:59`; `PortalPage`, `InstitutionalPageController`, CT22–CT24 | — | — |
| HU02 | Autenticação e acesso autorizado | ✅ Implementado | Histórias:70; `BrowserAuthController`, `SecurityConfig`, CT01–CT05 | — | — |
| HU03 | Perfil e organizações | 🟡 Parcialmente implementado | Histórias:81; `AccountController`, `ItesOrganizationController`, `OrganizationMembersPage` | F-10 e SEC-02 | P2 |
| HU04 | Registro de demandas | ✅ Implementado | Histórias:92; `DemandService.create`, `DemandsPage`, CT06–CT12 | Padronização adicional em F-17 | — |
| HU05 | Acompanhar minhas demandas | ✅ Implementado | Histórias:104; `DemandService.listOwned/getOwned`, CT13–CT14 | — | — |
| HU06 | Localizar e classificar | 🔴 Quebrado | Histórias:115; `AdminDemandsPage`, CT15, CT20, CT21, CT25 | Corrigir F01/F02 e completar busca de fila | P1 |
| HU07 | Decidir e atualizar | 🟡 Parcialmente implementado | Histórias:126; `DemandService.decide`, CT16–CT19; o fluxo funciona com administrador e depende de papel operacional funcional | Validar decisão com gestor após DT-01 | P1 |
| HU08 | Administrar papéis e permissões | 🟡 Parcialmente implementado | Histórias:139; `RoleController`, `GrantsPage`, `app_permissions` e grants por organização | Atribuição/revogação existe. Matriz efetiva incompleta para gestor | P1 |
| HU09 | Editar, pré-visualizar e publicar | 🟡 Parcialmente implementado | Histórias:150; `BuilderPage`, `InstitutionalPageController`, `PublicationController`, V27 | Integração do catálogo e criação de slugs conforme F-03 e DT-10 | P2 |
| HU10 | Indicadores e relatórios/exportação | ✅ Implementado | Histórias:163; `DemandAnalyticsPage`, `DemandDashboardController`, `DemandAnalyticsController` | — | — |
| HU11 | Respostas de formulários | ✅ Implementado | Histórias:176; `PublicationDetailsPage`, `PublicationController.submissions` e migrações de versão de formulário | — | — |
| RE-01 | 11 histórias, critérios e regras | ✅ Implementado | [Histórias e casos de uso](docs/requirements/user-stories.md), linhas 30–264. [Especificação](docs/requirements/specification.md), linhas 11–29. PDF de referência em `docs/requirements/` | — | — |
| RE-02 | Matriz de requisitos alinhada à implementação | 🟡 Parcialmente implementado | `user-stories.md:264–285`, `specification.md:30+` e `docs/testes/04-matriz-de-rastreabilidade.md`; matriz de testes abrange cinco histórias | Atualizar M4 para refletir CT21/CT25, M8 para o painel atual e HU09 para V27. Registrar fontes e testes para as 11 histórias | P2 |

## 3. Arquitetura

| ID | Requisito | Status | Evidência | Lacuna / Próxima ação | Prioridade |
|---|---|---|---|---|---|
| AR-01 | View React em `web/` | ✅ Implementado | `web/package.json`, `web/src/router/`, páginas e serviços consumindo API real. Build e Chromium na seção 12 | — | — |
| AR-02 | REST Spring em `server/` e PostgreSQL | ✅ Implementado | `server/pom.xml`, `application.properties:2–7`, controladores REST, migrações e respostas HTTP locais | — | — |
| AR-03 | Contagem de controllers | ✅ Implementado | 21 arquivos `*Controller.java` e 21 anotações `@RestController`. Há também um `@RestControllerAdvice`, contado separadamente | Contagem de apresentação coincide. Não é métrica de qualidade | — |
| AR-04 | Contagem de services | ✅ Implementado | 21 arquivos `*Service.java` e 22 componentes `@Service`, incluindo `services/User/Auth/AuthMailer.java` | Divergência decorre do critério de contagem. Não requer ajuste | — |
| AR-05 | Contagem de repositories | ✅ Implementado | 17 arquivos `*Repository.java` e 17 anotações `@Repository` | — | — |
| AR-06 | Separação Controller/Service/Repository | 🟡 Parcialmente implementado | `DemandController` delega a `DemandService`; `InstitutionalPageController:35–165`, `DemandDashboardController:34–65` e `RoleController` acessam JDBC e concentram regras. `DemandService` também executa SQL diretamente | Extrair persistência e manter orquestração/transação nos serviços onde a complexidade justificar | P2 |
| AR-07 | Modelagem consistente | 🟡 Parcialmente implementado | `server/.../models/` para usuários, projetos e temas. Fluxos ITES usam DTOs records e `Map<String,Object>` de JDBC, especialmente `DemandService` e `InstitutionalPageController` | Tipar DTOs de leitura e explicitar contratos usados pelo frontend. Ver reconciliação na seção 6 | P2 |
| AR-08 | Validação de entrada e erros | 🟡 Parcialmente implementado | DTOs, `AuthProblemHandler`, `BlockContractCatalog`, constraints V23 e `ResponseStatusException`; `DemandService:46–47` agrupa erros de integridade e `AdminDemandsPage:17,28` mostra mensagem de autorização para falhas distintas | Distinguir erros por campo e status HTTP. Corrigir F02 | P1 |
| AR-09 | Transações e concorrência | ✅ Implementado | `DemandService:92–118` usa `FOR UPDATE` e histórico na mesma transação. `InstitutionalPageController:83,93,107,128` e `DemandDashboardController:47–60` protegem escrita/revisão | Garantias do runtime sobre escrita direta em SEC-03 | — |
| AR-10 | Autenticação e escopo na arquitetura | ✅ Implementado | `SecurityConfig:97+`, `ItesAccessService`, `OrganizationAuthorizationService` e grants de organização/projeto. V19–V21 consolidam FKs e auditoria por escopo | — | — |

## 4. Infraestrutura, GitHub Actions e implantação

| ID | Requisito | Status | Evidência | Lacuna / Próxima ação | Prioridade |
|---|---|---|---|---|---|
| INF-01 | Imagem frontend | ✅ Implementado | `web/Dockerfile:1–23`: Node 22, build TypeScript/Vite e Nginx. Imagem construída | — | — |
| INF-02 | Imagem backend | ✅ Implementado | `server/Dockerfile:1–24`: Temurin 25, Maven, JRE e usuário sem root. Imagem construída | O empacotamento usa `-DskipTests`. Ver execução Maven separada | — |
| INF-03 | PostgreSQL e rede Compose | ✅ Implementado | `compose.yaml:1–20,57–89`: PostgreSQL 16 sem porta publicada, rede interna e proxy Nginx | — | — |
| INF-04 | Startup em um comando após configurar ambiente | ✅ Implementado | `docker compose --env-file <arquivo> -p ites-audit up -d --build --wait` concluiu a partir de volume limpo em porta alternativa | Requer segredos definidos conforme README | — |
| INF-05 | Variáveis de ambiente e segredos | ✅ Implementado | `.env.example`, `.gitignore`, `compose.yaml:7,32–45`. Compose exige senha e os dois segredos de autenticação | — | — |
| INF-06 | Flyway, volume e health checks | ✅ Implementado | `compose.yaml`, `application.properties:2–7`, volume `postgres_data`, health de três serviços e V1–V27 em banco isolado | — | — |
| INF-07 | E-mail em ambiente implantado | ⚪ Não verificado | `AuthMailer`, `compose.yaml:38–43` e ambiente isolado com `MAILER_ENABLED=false` | Configurar provedor e validar entrega real, se exigida | P2 |
| INF-08 | Configuração de produção | 🟡 Parcialmente implementado | `docs/deployment.md:5–19` orienta Dokploy com Compose e proxy externo. Nenhum manifesto adicional localizado | Validar implantação real, parâmetros e rollback com revisão versionada | P1 |
| INF-09 | TLS/HTTPS | ⚪ Não verificado | `docs/deployment.md:11–15` delega TLS ao Dokploy e exige cookie seguro. Compose local opera em HTTP | Verificar certificado, redirecionamento, cabeçalhos do proxy e cookies no domínio real | P1 |
| INF-10 | Backup e recuperação | 🟡 Parcialmente implementado | `docs/deployment.md:17` orienta `pg_dump` e teste isolado. Ensaio parcial local restaurou 27 registros de histórico Flyway | Implementar periodicidade, retenção, teste de restauração completa e metas de recuperação | P1 |
| CI-01 | Frontend | ✅ Implementado | `.github/workflows/ci.yml:18–36`: npm ci, typecheck, lint, testes e build. Job remoto `web` com sucesso | — | — |
| CI-02 | Backend | ✅ Implementado | `ci.yml:38–49`: Java 25 e Maven verify. Job remoto `server` com sucesso | — | — |
| CI-03 | Build de imagens Docker | ✅ Implementado | `ci.yml:51–67,158–166`: build é etapa de `deployment` e `e2e`. Job `deployment` com sucesso | Etapa agrupada com Compose. A apresentação descrevia jobs separados | — |
| CI-04 | Compose, smoke e persistência | ✅ Implementado | `ci.yml:67–119`: startup/health, catálogo protegido, 401 anônimo e recriação com sonda de volume. Job remoto `deployment` com sucesso | Ambiente efêmero do CI | — |
| CI-05 | E2E automatizado e artefatos | ✅ Implementado | `ci.yml:136–220`: Chromium, testes, resumo e artefato `relatorio-testes-e2e` listado na execução remota | Resultado por teste depende do artefato. Ver CI-06 | — |
| CI-06 | E2E impede aceitação de regressão | ❌ Ausente | `ci.yml:121–134,180–183`: `ci-success` depende de `web/server/deployment`; etapa Playwright tem `continue-on-error: true` | Fazer Playwright falhar o job e incluir E2E na condição de sucesso, depois de corrigir F01/F02 | P1 |
| CI-07 | Evidência de cinco jobs atuais | ✅ Implementado | O run [50682981155](https://github.com/vhlima1008/ites-manage-system/actions/runs/50682981155), para este SHA, marca `web`, `server`, `deployment`, `e2e` e `ci-success` como `success`. O artefato está listado. Evidência local de casos na seção 12 | A conclusão do job E2E permite casos falhos pelo desenho atual | — |

## 5. Testes Playwright

| ID | Requisito | Status | Evidência | Lacuna / Próxima ação | Prioridade |
|---|---|---|---|---|---|
| T-01 | ST01, 5 casos | ✅ Implementado | `e2e/tests/st01-autenticacao.spec.ts:21–67`, CT01–CT05. Resultado na seção 12 | — | — |
| T-02 | ST02, 7 casos | ✅ Implementado | `e2e/tests/st02-registrar-demanda.spec.ts:64–145`, CT06–CT12. Exercita formulários, registro e condição “Outra” | — | — |
| T-03 | ST03, 2 casos | ✅ Implementado | `e2e/tests/st03-acompanhar-demandas.spec.ts:49–60`, CT13–CT14, titularidade e justificativa | — | — |
| T-04 | ST04, 8 casos | ✅ Implementado | `e2e/tests/st04-decidir-demanda.spec.ts:74–158`, CT15–CT21 e CT25. Cobertura inclui controles de acesso e decisão | As falhas da aplicação estão em T-11/T-12 | — |
| T-05 | ST05, 3 casos | ✅ Implementado | `e2e/tests/st05-portal-publico.spec.ts:12–44`, CT22–CT24 | — | — |
| T-06 | Dados de teste preparados por API | ✅ Implementado | `e2e/global-setup.ts`, `e2e/helpers/api.ts` e hooks das suites criam usuários, papéis e demandas usando a conta de bootstrap | — | — |
| T-07 | Chromium e execução reproduzível | ✅ Implementado | `e2e/playwright.config.ts`: Chromium, worker único, relatórios list/HTML/JSON e screenshots. CI instala Chromium e roda a suite | — | — |
| T-08 | Autenticação, autorização, formulários e valores-limite | ✅ Implementado | CT01–CT05, CT06–CT12, CT13, CT20–CT21. CT07 usa 9 caracteres, CT08 usa 10 e CT09 usa 10 com espaços externos | Resultado atual de cada limite na seção 12 | — |
| T-09 | Documentação, matriz e relatório | ✅ Implementado | `docs/testes/{01-requisitos-selecionados,02-casos-de-teste,03-suites-e-procedimentos,04-matriz-de-rastreabilidade,05-relatorio-de-execucao}.md` | — | — |
| T-10 | Cobertura ponta a ponta além dos cinco fluxos | 🟡 Parcialmente implementado | A matriz E2E cobre HU01, HU02 e HU04–HU07 em cenários selecionados. Testes integrados cobrem integrações adicionais | Adicionar editor/publish, permissões e organizações, respostas, painel, PDF e acessibilidade | P2 |
| T-11 | F01/CT21: gestor consulta fila | 🔴 Quebrado | CT21 e relatório EX02. Atribuição de `DEMAND_MANAGER` encontra zero grants em V23 e no banco V27. Acesso com status explícito retorna 403 na seção 12 | Executar matriz aprovada e retestar CT21, incluindo decisão e negação a solicitante | P1 |
| T-12 | F02/CT25: “Todas” | 🔴 Quebrado | CT25 e relatório EX02. `GET /api/ites/demands/review` com administrador retorna 500. `?status=Pendente` retorna 200. `DemandService:78` tem parâmetro nulo sem tipo inferível | Corrigir consulta e testar estado inicial, troca de filtro e atualização pós-decisão | P1 |

## 6. Banco relacional acadêmico e operacional

### Modelo, DDL, DML e rotinas

| ID | Requisito | Status | Evidência | Lacuna / Próxima ação | Prioridade |
|---|---|---|---|---|---|
| DB-01 | 12 tabelas acadêmicas e ERD | ✅ Implementado | `database/coursework/01_schema.sql:2–122`; `docs/database/logical-model.svg`, `logical-model.png`, `UML-diagram.png`. Catálogo do PostgreSQL confirmou 12 tabelas | — | — |
| DB-02 | Usuários, papéis, permissões e organizações | ✅ Implementado | `01_schema.sql:2–42`: usuários, papéis, permissões, junções e organizações | — | — |
| DB-03 | Demandas, páginas, auditoria e decisões | ✅ Implementado | `01_schema.sql:44–122`: demandas, eventos, páginas, versões, eventos de publicação e grants | — | — |
| DB-04 | Cardinalidades e integridade referencial | ✅ Implementado | `01_schema.sql:24–34,44–122`: junções N:N de usuário/papel e papel/permissão; FKs 1:N de demanda/evento e página/versão | O vínculo de membro de organização tem estrutura operacional adicional, DB-15 | — |
| DB-05 | PK, FK, CHECK e UNIQUE | ✅ Implementado | `01_schema.sql:2–122`: PKs identity/compostas, código único, check de descrição/status, FK composta para versão da página. Executado com `ON_ERROR_STOP` | — | — |
| DB-06 | Carga referencialmente válida com 20+ registros por tabela | ✅ Implementado | `02_seed.sql`, `06_validation.sql` e execução `run_all.sql`: 12 tabelas, mínimo 20, contagens na seção 12. FKs e checks ativos durante a carga | — | — |
| DB-07 | 3 funções de negócio | ✅ Implementado | `04_routines.sql:10,18,24`: `demand_count`, `requester_demand_count`, `published_page_count`. Além delas há 3 funções de triggers | — | — |
| DB-08 | 3 triggers | ✅ Implementado | `04_routines.sql:54,69,99`: `transition_guard`, `event_immutable`, `page_publish_audit`. Validados por `06_validation.sql` e `07_security_tests.sql` | — | — |
| DB-09 | 5 procedures | ✅ Implementado | `04_routines.sql:108,142,159,174,194`: transição, publicação, retirada, atribuição e revogação. Carga e validação executaram o fluxo | — | — |
| DB-10 | Transições, histórico e exclusão não autorizada | ✅ Implementado | `04_routines.sql:36–71,108–139`: guarda estado, eventos imutáveis para UPDATE/DELETE e procedimento registra decisão. `07_security_tests.sql` verifica permissões e trigger | Avaliação do banco acadêmico. A diferença operacional está em DB-16 | — |
| DB-11 | Papel acadêmico de aplicação | ✅ Implementado | `05_security.sql:6–42` define `ites_runtime`, revoga de PUBLIC e limita updates/execução. `07_security_tests.sql` retornou `security_tests_passed` | — | — |
| DB-12 | Papel acadêmico de relatórios com menor privilégio | ✅ Implementado | `05_security.sql:9–11,44–51`: `ites_reporting` lê agregados da view `demand_reporting` sem acesso direto à tabela de usuários, validado em `07_security_tests.sql` | — | — |
| DB-13 | Separação acadêmica de identidades | ✅ Implementado | `05_security.sql` separa grupos NOLOGIN; `08_provision_users.sql` separa contas e grupos, com provisionamento fora do fluxo padrão. O modelo de grupos foi exercitado com `SET ROLE` | A autenticação com contas LOGIN individuais não fez parte desta execução | — |
| DB-14 | Separação operacional de migração/runtime | ❌ Ausente | `application.properties:2–7` define um datasource, sem credenciais Flyway específicas. `compose.yaml:6–8,29–34` compartilha `POSTGRES_USER` e `DB_USERNAME`. Inspeção local na seção 12 | Criar usuário de migração e de aplicação e testar permissões do runtime | P1 |
| DB-15 | Reconciliar esquemas e modelos | 🟡 Parcialmente implementado | `docs/database/technical.md:11–46,159+`; inventário real: 12 tabelas acadêmicas, 35 operacionais de domínio e 1 tabela de controle Flyway. Diferenças abaixo | Publicar ERD/dicionário operacionais e manter o mapeamento versionado | P2 |
| DB-16 | Garantias de negócio equivalentes nos schemas | 🟡 Parcialmente implementado | Guarda de transição em ambos; ausência no operacional de trigger de imutabilidade para `demand_events` e de checks para `old_status/new_status`; eventos de publicação e estado são escritos pela aplicação | Preservar transações e formalizar integridade operacional com privilégios/constraints. Ver SEC-03 | P1 |
| DB-17 | Histórico Flyway coerente | ✅ Implementado | `server/src/main/resources/db/migration/`: V1–V27 aplicadas e validadas em banco limpo. `run_all.sql` pertence à entrega acadêmica. Testes `FormVersionMigrationTests` e integrados passaram | ERD e parte da documentação ainda descrevem o estado V26. Testar upgrade com snapshot representativo antes de produção | — |

### 11 consultas executadas contra o seed

Os caminhos abaixo se referem a `database/coursework/03_queries.sql`. As saídas são da etapa 4 de `run_all.sql`, antes dos dados adicionais criados pelas verificações.

| ID | Requisito | Status | Evidência | Lacuna / Próxima ação | Prioridade |
|---|---|---|---|---|---|
| SQL-A1 | Fila pendente | ✅ Implementado | Linha 11, `status='Pendente'`, ordenada. 5 linhas | — | — |
| SQL-A2 | Alta urgência em aberto | ✅ Implementado | Linha 17, urgência alta e exclusão dos estados terminais. 5 linhas | — | — |
| SQL-A3 | Organizações de artesanato | ✅ Implementado | Linha 24, filtro por setor. 4 linhas | — | — |
| SQL-A4 | Sem organização ou “Outra” | ✅ Implementado | Linha 30, `organization_id IS NULL OR capacity='OTHER'`. 10 linhas | — | — |
| SQL-A5 | Páginas publicadas | ✅ Implementado | Linha 38, versão publicada presente. 20 linhas | — | — |
| SQL-B1 | Demandas em andamento por organização | 🟡 Parcialmente implementado | Linha 48, JOIN e GROUP BY por organização/status. 16 linhas. A consulta inclui Pendente e Concluída, pois só exclui Recusada e Cancelada | Fixar a definição de “em andamento”. Se significar o estado estrito, filtrar `Em atendimento` | P2 |
| SQL-B2 | Decisões por responsável | ✅ Implementado | Linha 59, JOIN entre usuários e eventos, conta aceites e recusas. 1 linha | — | — |
| SQL-B3 | Serviços por setor com GROUP BY/HAVING | ✅ Implementado | Linha 69, JOIN, agrupamento por setor/serviço e `HAVING count(*) > 1`. 5 linhas | — | — |
| SQL-C1 | Organizações com demanda aceita, EXISTS | ✅ Implementado | Linha 84, EXISTS correlacionado. 4 linhas | — | — |
| SQL-C2 | Solicitantes acima da média | ✅ Implementado | Linha 95, comparação com subconsulta escalar. 5 linhas | — | — |
| SQL-C3 | Urgência alta em artesanato, IN | 🟡 Parcialmente implementado | Linha 104, IN aninhado com filtro correto. 2 linhas de **nomes de solicitantes**, sem identificação ou projeção das demandas | Especificar a entidade esperada no resultado e retornar demandas se o requisito for listar demandas | P2 |

### Reconciliação de estruturas

| Dimensão | Acadêmico | Operacional V27 | Diferença relevante |
|---|---|---|---|
| Tabelas com mesmo nome | `users`, `organizations`, `demands`, `demand_events` | Os quatro nomes aparecem no catálogo | Mesmo conceito, DDL distinto |
| Tabelas acadêmicas sem o mesmo nome operacional | `roles`, `permissions`, `user_roles`, `role_permissions`, `grant_audit`, `pages`, `page_versions`, `page_events` | `app_roles`, `app_permissions`, `app_user_roles`, `app_role_permissions`, `app_grant_events`, `institutional_pages`, `institutional_page_versions`, `institutional_page_events` | Equivalentes conceituais. `app_role_permissions` referencia o código da permissão e `app_grant_events` usa `subject_id` em vez de `subject_user_id` |
| 23 tabelas de domínio adicionais | Sem equivalentes no modelo acadêmico | `email_tokens`, `refresh_tokens`, `user_recovery_codes`, `user_sessions`, `user_two_factor`; `organization_audit_events`, `organization_feature_availability`, `organization_feature_catalog`, `organization_invitations`, `organization_memberships`, `organization_permission_grants`; `organization_forms`, `organization_form_versions`, `form_submissions`; `organization_page_templates`, `organization_page_template_versions`; `projects`, `project_revisions`, `publications`, `publication_versions`, `publication_events`, `publication_review_requests`, `themes` | Inventário confirmado no PostgreSQL. `flyway_schema_history` é a 36ª tabela total |
| IDs, nomes e códigos | `bigint identity`, `users.name` e `whatsapp`; `ITES-` com oito dígitos derivados do ID | UUID, `first_name/last_name`, credenciais/sessões separadas; sufixo hexadecimal aleatório único em V23 | Consultas e seed não são intercambiáveis. Validar códigos e conversão de identidades antes de importar |
| Organização | Demanda com organização opcional, sem junção de membros | V9–V11 têm membros, estado, papel e convites. A demanda referencia organização e usuário por FKs independentes | A API valida associação no registro. A FK sozinha não garante vínculo ativo |
| Páginas e auditoria | FK composta de eventos `(page_id, version_id)`, trigger de publicação e versão com `ON DELETE CASCADE` | V23 mantém FK composta no ponteiro publicado, porém evento referencia versão por ID. V27 usa `projects.site_role='ROOT'` e publicação de projeto para `inicio` | Regras de auditoria e retenção/remoção divergem. Atualizar documentação do portal e ERD |
| Estado e histórico | Checks de estado no evento, imutabilidade UPDATE/DELETE e procedure transacional | Trigger de estado em V23 e `DemandService.decide` transacional. Eventos têm campos de estado livres dentro do tipo e não têm trigger de imutabilidade | Banco operacional depende da API para manter evento e estado coerentes. DT-05 e SEC-03 antecedem implantação |
| Migrações e carga | Scripts acadêmicos recriam a demonstração e carregam dados fictícios | Flyway usa V1–V27; conta inicial e projeto raiz são provisionados na aplicação quando configurados | Manter a separação operacional. O baseline descrito como V26 em documentação de implementação é anterior à V27 desta revisão |

## 7. MongoDB acadêmico

| ID | Requisito | Status | Evidência | Lacuna / Próxima ação | Prioridade |
|---|---|---|---|---|---|
| NO-01 | Modelo desnormalizado de demanda | ✅ Implementado | `database/nosql/01_modelagem.js:8–47` define `codigo`, `solicitante`, `organizacao`, `servico`, `descricao`, `urgencia`, `situacao` e `historico[]`. Seed com 30 documentos, leitura mostrou histórico embutido | — | — |
| NO-02 | Criar com `insertOne` | ✅ Implementado | `03_crud.js:45–68`: inserção e verificações negativas executadas | — | — |
| NO-03 | Ler com `find` e `$text` | ✅ Implementado | `03_crud.js:70–98` executou fila, filtro, documento completo e busca portuguesa “feira venda” | — | — |
| NO-04 | Atualizar situação e histórico atomicamente | ✅ Implementado | `03_crud.js:20–41,104–112`: filtro por estado anterior e um `updateOne` com `$set` e `$push`. Execução observou status Concluída com 3 eventos | — | — |
| NO-05 | `deleteOne` em dados de teste | ✅ Implementado | `03_crud.js:129–133` removeu `ITES-00000031`, tratou código ausente e voltou a 30 registros | — | — |
| NO-06 | JSON Schema e enumerações | ✅ Implementado | `01_modelagem.js:13–46` usa validação strict/error, enums de capacidade, urgência e estados do registro/evento | — | — |
| NO-07 | Comprimento mínimo da descrição | 🟡 Parcialmente implementado | `01_modelagem.js:30` aplica `minLength:10`; caso de cinco caracteres foi recusado. O validador conta espaços | Alinhar à regra de comprimento após normalização | P2 |
| NO-08 | Cinco índices customizados e código único | ✅ Implementado | `01_modelagem.js:49–53` criou cinco índices além do `_id_`. Duplicata gerou E11000; consulta de fila mostrou IXSCAN | — | — |
| NO-09 | Bloqueio de transição inválida | 🟡 Parcialmente implementado | `03_crud.js:20–41` bloqueia Pendente → Concluída e exige nota no helper. O JSON Schema valida valores isolados e não compara estado anterior | Restringir caminhos de escrita caso o banco deixe de ser demonstração | P2 |
| NO-10 | Sete agregações equivalentes | 🟡 Parcialmente implementado | `04_consultas.js:11–58`: sete pipelines executados. Seis correspondem a B1–B3/C1–C3 e o sétimo é indicador por situação. B1 limita a 10 linhas e B1/C1 agrupam nomes de organizações, sem ID; C3 também projeta nomes de solicitantes | Documentar equivalência, projeções e divergências de resultado por seed | P2 |
| NO-11 | PostgreSQL autoritativo e Mongo complementar | ✅ Implementado | Compose principal e `application.properties` usam somente PostgreSQL. `database/nosql/compose.mongo.yaml` é separado; `docs/database/nosql.md:3–17` define finalidade acadêmica | — | — |
| NO-12 | Sincronização PostgreSQL → MongoDB | ❌ Ausente | `database/nosql/tools/gerar_seed.js` gera carga acadêmica. Não foi localizado conector, CDC, job de sincronização ou uso de MongoDB em `server/pom.xml` | Decidir se há necessidade de integrar antes de desenhar projeção e recuperação | P3 |
| NO-13 | Consistência de dados embutidos | ❌ Ausente | IDs do seed são numéricos e os nomes/organizações são snapshots em `02_seed.js`; não há atualização referencial após mudanças no PostgreSQL | Definir contrato de snapshot/atualização se houver integração | P3 |
| NO-14 | Proteção do histórico contra alteração indevida | ❌ Ausente | `03_crud.js:125` altera um evento por operador posicional e a demonstração confirmou a alteração. Compose acadêmico não provisiona papéis Mongo | Separar escritores/leitores, limitar atualizações e definir trilha auditável antes de uso integrado | P2 |

## 8. Dívida técnica

A intencionalidade abaixo vem de `docs/technical-debt.md:15–31`; “a confirmar” significa que o registro não permite atribuir uma decisão à equipe. Para **cada DT-01 a DT-12**, há um [modelo versionado de Issue](docs/dt-issues/), mas nenhum vínculo de Issue foi encontrado na [consulta pública de Issues com todos os estados](https://api.github.com/repos/vhlima1008/ites-manage-system/issues?state=all&per_page=100) nem na coluna Tarefa Kanban. O [registro de cartões](docs/dt-tasks.md#5-relação-das-issues) e o script de criação são artefatos de preparação. A execução do script publicaria mudanças e ficou fora deste trabalho.

| ID | Requisito | Status | Evidência | Lacuna / Próxima ação | Prioridade |
|---|---|---|---|---|---|
| DT-01 | Gestor com permissões de análise; não intencional | 🔴 Quebrado | Modelo `docs/dt-issues/DT-01.md`; V23, `ItesAccessService`, CT21 atual 403 e zero grants de gestor | Aprovar leitura/classificação/decisão separadamente e corrigir o seed operacional via migração | P1 |
| DT-02 | Fila sem filtro; não intencional | 🔴 Quebrado | Modelo DT-02; `DemandService:78`, CT25 atual 500. Afeta caminho inicial de revisão para administrador | Corrigir SQL e preservar a semântica de filtro ausente | P1 |
| DT-03 | Mensagens por campo inválido; não intencional | 🟡 Parcialmente implementado | Modelo DT-03; CT09/CT12 recusam espaços, mas mostram mensagem genérica em `DemandsPage.tsx` | Retornar erros por campo e associá-los ao controle correspondente | P2 |
| DT-04 | Reconciliação dos bancos; intencional | 🟡 Parcialmente implementado | Modelo DT-04; ERD acadêmico de 12 tabelas e inventário operacional de 35 tabelas de domínio | Versionar ERD operacional e mapeamento de diferenças; preservar isolamento das cargas | P2 |
| DT-05 | Credenciais distintas; a confirmar | ❌ Ausente | Modelo DT-05; um datasource e `ites` superusuário no Compose. Segregação acadêmica já existe | Segregar DDL/DML, provisionar papéis e testar grants do runtime | P1 |
| DT-06 | Unificação gradual do editor; intencional | 🟡 Parcialmente implementado | Modelo DT-06; V27 e `RootProjectProvisioner` movem a home para o builder principal. `DemandDashboardController` mantém outro formato e rotas React seguem dedicadas | Definir o limite das páginas editáveis e completar integração institucional onde fizer sentido | P2 |
| DT-07 | Implantação, domínio, TLS e backup; a confirmar | 🟡 Parcialmente implementado | Modelo DT-07; `docs/deployment.md`, Compose saudável e restauração local. VPS, HTTPS e backup agendado sem evidência de operação | Homologar implantação após DT-05 e registrar restauração de produção em ambiente de teste | P1 |
| DT-08 | Proteção de branch; a confirmar | ❌ Ausente | Modelo DT-08; API retornou `protected:false` e regras efetivas vazias para `main`. O gate agregado também exclui E2E | Ajustar CI-06 e exigir checks para merge | P1 |
| DT-09 | E2E adicional e acessibilidade; intencional | 🟡 Parcialmente implementado | Modelo DT-09; cinco suites de fluxo principal. Sem casos E2E versionados para painel, respostas ou print/PDF. Sonda pontual do painel e PDF na seção 12 | Incluir cobertura funcional e acessibilidade com cenários representativos | P2 |
| DT-10 | Conteúdo institucional dinâmico; a confirmar | 🟡 Parcialmente implementado | Modelo DT-10; V23 e V27 permitem páginas versionadas, enquanto `docs/architecture/audit.md` registra conteúdo parcialmente estático e F-03 mostra catálogo de slugs fixos | Inventariar conteúdo e migrar o que exige manutenção editorial | P2 |
| DT-11 | Automatizar fluxos principais; não intencional | 🟡 Parcialmente implementado | Modelo DT-11; 25 casos executáveis e CI. `docs/dt-tasks.md:61` diz “Tratada/Paga”, enquanto `docs/technical-debt.md:31` diz “Tratada parcialmente”; CT21/25 falham e cobertura é parcial | Harmonizar status e manter casos rastreáveis. Associar Issue e definir critério de fechamento | P2 |
| DT-12 | Automatizar geração de PDF; a confirmar | ❌ Ausente | Modelo DT-12; `DemandAnalyticsPage.tsx:129,146` depende do diálogo de impressão. Não há geração automática encontrada | Definir necessidade de anexos/arquivo automatizado antes de implementar | P3 |
| DT-A01 | Tornar Playwright bloqueante; descoberta na auditoria | ❌ Ausente | `ci.yml:121–134,180–183`; sucesso remoto pode coexistir com falhas E2E locais do mesmo SHA | Corrigir CI-06 após F01/F02. Ainda sem Issue vinculada | P1 |
| DT-A02 | Validar vínculo ativo na demanda; descoberta por inspeção | 🟡 Parcialmente implementado | `DemandService:31–37` consulta existência de membership sem estado. `OrganizationRepository:36–45` filtra `ACTIVE` em fluxos de vínculo. Afeta associação de novas demandas | Alinhar serviços e testar associação ativa/inativa. Ainda sem Issue vinculada | P1 |
| DT-A03 | Preservar histórico operacional no banco; descoberta por comparação | 🟡 Parcialmente implementado | V23 e serviço protegem transição e operação normal, mas não há regra operacional equivalente a `event_immutable` em APD2 | Adicionar controles conforme SEC-03 após separar credenciais. Ainda sem Issue vinculada | P1 |
| DT-A04 | Paginação e visibilidade de limites; descoberta na auditoria | 🟡 Parcialmente implementado | `DemandService:56,78` limita a 100. `DemandAnalyticsService:63` e controlador limitam a lista/CSV. Usuários podem não localizar registros mais antigos | Paginar e informar truncamento/total. Ainda sem Issue vinculada | P2 |
| DT-A05 | Tamanho de bundles; observado no build atual | 🟡 Parcialmente implementado | Vite avisa sobre chunks acima de 500 kB. `export` ~726 kB e `blocks` ~776 kB minificados. Há carregamento em chunks, mas seu custo real no navegador não foi medido | Medir carregamento e dividir chunks onde beneficiar as rotas. Ainda sem Issue vinculada | P3 |

## 9. Documentação e gestão do projeto

| ID | Requisito | Status | Evidência | Lacuna / Próxima ação | Prioridade |
|---|---|---|---|---|---|
| DOC-01 | README e instalação | ✅ Implementado | `README.md:5–39`, `.env.example`, startup e health checks reproduzidos | — | — |
| DOC-02 | Ambiente de desenvolvimento | ✅ Implementado | `CONTRIBUTING.md:3–10`, `web/README.md:23–40`, `server/README.md:17–34`, `e2e/README.md` documentam dependências, comandos e dados de teste | — | — |
| DOC-03 | Documentação versionada e histórico Git | ✅ Implementado | `docs/INDEX.md`; commits `0f9dd95` (MongoDB), `644f7d7` (dívida técnica), `c3a84ad` (merge #30) e `9693fef` (resultados de teste) | — | — |
| DOC-04 | Fluxo de pull request | ✅ Implementado | `.github/pull_request_template.md`, `CONTRIBUTING.md`, gatilho `pull_request` em `ci.yml:3–8` e merges #30/#13/#10 no histórico local | Gate de branch ausente, DT-08 | — |
| DOC-05 | GitHub Issues e vínculo com dívidas | 🟡 Parcialmente implementado | A consulta pública a Issues retornou HTTP 200 e lista vazia no momento da auditoria. Modelos e convenções existem localmente em `docs/dt-issues/` e `docs/dt-tasks.md` | Publicar/vincular Issues quando autorizado e registrar o estado | P2 |
| DOC-06 | GitHub Projects e quadro Kanban ativo | ⚪ Não verificado | A API pública do repositório indica `has_projects=true`; rota REST de projetos devolveu 404. `criar-quadro.sh:71–79` usa Projects v2 no proprietário, que não foi confirmado pela consulta pública | Obter URL/número do quadro e verificar cartões e estados com acesso adequado | P2 |
| DOC-07 | GitHub Wiki | ❌ Ausente | API pública do [repositório](https://api.github.com/repos/vhlima1008/ites-manage-system) indica `has_wiki=false`. `docs/dt-tasks.md:39–45` registra a desativação | Usar documentação versionada como referência, ou habilitar Wiki se exigida na entrega | P3 |
| DOC-08 | Testes e dívida técnica documentados | ✅ Implementado | `docs/testes/`, `docs/technical-debt.md`, `docs/dt-tasks.md` e modelos por dívida | Ajustar divergência de DT-11 e registrar resultados atuais | — |
| DOC-09 | Documentação técnica de banco | 🟡 Parcialmente implementado | `docs/database/technical.md`, diagramas acadêmicos, `docs/database/nosql.md` e transcrições em `docs/database/evidence/` | Atualizar para V27 e adicionar modelo operacional completo | P2 |

## 10. Segurança e integridade

| ID | Requisito | Status | Evidência | Lacuna / Próxima ação | Prioridade |
|---|---|---|---|---|---|
| SEC-01 | Isolamento entre público, usuário e administração | ✅ Implementado | 401 anônimo em demandas, CT13 titularidade, CT20 negação de fila e 403 para analytics sem grant. `SecurityConfig`, `DemandService` e `OrganizationAuthorizationService` | — | — |
| SEC-02 | Associação ativa antes de registrar em nome de organização | 🟡 Parcialmente implementado | `DemandService:31–37` confirma linha de membership. `OrganizationRepository:36–45` usa condição `ACTIVE` em consultas próprias. Achado de inspeção estática | Padronizar verificação e cobrir membro removido/inativo em teste integrado | P1 |
| SEC-03 | Menor privilégio e imutabilidade de decisões no banco operacional | 🟡 Parcialmente implementado | `ites` tem `rolsuper=true` no Compose; V23 guarda transição e o serviço registra status/evento juntos, enquanto o banco acadêmico protege o histórico por trigger e grants próprios | Tornar a conta da API não proprietária, definir capacidade de somente inserir eventos e testar escritas fora do serviço | P1 |
| SEC-04 | Escopo de exportações e respostas | ✅ Implementado | `DemandAnalyticsController:31–76`, `PublicationController:168–191`, `ItesFlowTests.analyticsAndExportsRequireExplicitAdministrativeGrants` e `ProjectFlowTests`; CSV respondeu 200 com administrador | — | — |
| SEC-05 | Segredos e sessões na infraestrutura real | ⚪ Não verificado | `.env.example` usa placeholders, `.env` é ignorado, Compose local usa HTTP e documentação prevê `AUTH_COOKIE_SECURE=true` em produção. Sem acesso ao domínio ou aos parâmetros efetivos de VPS | Validar gestão de segredos, HTTPS, cookies e rotação durante homologação | P1 |
| SEC-06 | Identidade do ator verificada nos procedimentos acadêmicos | 🟡 Parcialmente implementado | `04_routines.sql:108–205` recebe `p_actor_id` e usa `SECURITY DEFINER`; `05_security.sql:38–43` concede execução ao grupo runtime. FK verifica existência do ator; a rotina acadêmica depende do chamador para autenticação e permissão de negócio | Manter procedimentos restritos a serviço confiável e explicitar a fronteira entre autorização da aplicação e do PostgreSQL | P2 |

Nenhum P0 foi confirmado no ambiente local isolado. A liberação externa depende da separação de credenciais, da integridade do histórico e da validação de HTTPS e recuperação.

## 11. Tarefas priorizadas e dependências

| Ordem | Prioridade | Tarefa | Dependências / Critério de término |
|---|---|---|---|
| 1 | P1 | Restaurar a fila “Todas” e diferenciar falhas na interface | Independente da matriz de papéis. CT25 passa e o filtro por situação de CT15 continua funcionando |
| 2 | P1 | Revisar e migrar grants de `DEMAND_MANAGER` | Aprovação da matriz de leitura, classificação e decisão. CT21 passa, CT20 continua negado e o gestor só executa operações autorizadas |
| 3 | P1 | Verificar vínculo ativo no servidor | Depende da política de membros e organizações. Cobrir ausência, inatividade e titularidade em testes de integração |
| 4 | P1 | Tornar E2E obrigatório e proteger `main` | Depois de 1 e 2, CI precisa propagar falhas, exigir checks no PR e arquivar relatório |
| 5 | P1 | Separar credenciais e proteger o histórico operacional | Criar papéis, aplicar grants/constraints e testar POST de decisão, acesso negado direto ao histórico e migração em cópia de dados |
| 6 | P1 | Homologar Dokploy/VPS, HTTPS e restauração | Depende de 4 e 5 para promoção. Validar domínio, cookies, backups fora da VPS, restauração e rollback compatível com Flyway |
| 7 | P2 | Atualizar requisitos, ERD e matrizes; registrar dívidas no quadro | Reconciliar V27, diferenças de queries e status DT-11. Vincular issues só quando houver registro autorizado |
| 8 | P2 | Completar UX, paginação, perfil e cobertura do sistema | Normalizar whitespace e erros por campo. Adicionar editor, respostas, painel, PDF e acessibilidade. Validar escopo de criação de páginas e busca |
| 9 | P3 | Decidir PDF automático, integração MongoDB e otimização de bundles | PDF/Mongo dependem de necessidade aprovada. Para Mongo integrado, definir esquema, sincronização e proteção do histórico antes da primeira escrita |

## 12. Execuções de build, testes e validações

### Ambiente e resultados

As verificações usaram o checkout de referência, cópias temporárias de `web/`, `server/` e `e2e/`, Docker/Compose e o projeto isolado `ites-audit` na porta 13000, com volume novo e credenciais descartáveis. O PostgreSQL acadêmico e o MongoDB 7 usaram contêineres separados, com scripts montados somente para leitura. Os testes E2E existentes foram executados sem alteração, no Chromium headless com um worker e gravação de vídeo desligada. Foram gerados JSON, screenshots e traces das falhas. Os resultados desta seção foram transcritos das saídas locais, sem incorporar dados ou tokens de teste ao relatório.

| Validação | Comando / evidência | Resultado atual |
|---|---|---|
| Docker Compose | `docker compose --env-file <env> -p ites-audit up -d --build --wait` | Imagens construídas; três serviços saudáveis; 27 migrações concluídas |
| Frontend | `npm ci`, `npm run typecheck`, `npm run lint -- --max-warnings=0`, `npm test`, `npm run build` em Node 22 | Comandos concluídos; 50 testes aprovados, zero falhas. Aviso Vite para `export` e `blocks` acima de 500 kB |
| Backend | `./mvnw --batch-mode verify` via Temurin 25 e Docker/Testcontainers | `BUILD SUCCESS`, 45 testes, zero falhas, erros ou ignorados. Contagem por classe: ServerApplication 1, ProjectFlow 19, OrganizationPermissionFlow 11, ItesFlow 6, FormVersionMigration 1 e AuthFlow 7 |
| Playwright | `playwright test` com `E2E_BASE_URL=http://localhost:13000`, suite original | 25 executados em 237,6 s. **23 passaram, 2 falharam e 0 foram ignorados**. Relatório JSON: `expected=23, unexpected=2, skipped=0, flaky=0` |
| Compose HTTP | `/`, `/health`, `/api/actuator/health`, `/api/ites/pages`, `/api/ites/pages/inicio`, `/api/ites/site/root` com autenticação quando exigida | 200 nos endpoints listados, health da API `UP`, seis entradas no catálogo e projeto raiz disponível. `/api/ites/demands` anônimo retornou 401 |
| Casos de fila HTTP e SQL | Filtro explícito com administrador e com gestor, fila sem filtro com administrador. `PREPARE` do predicado `$1 IS NULL OR status=$2` no PostgreSQL | Administrador com filtro 200. Gestor com filtro 403, mesmo após atribuição do papel. Administrador sem filtro 500. O PostgreSQL respondeu `could not determine data type of parameter $1`. Contagens `ADMINISTRATOR=17`, `DEMAND_MANAGER=0` |
| Ciclo de vida por API | Criação de três demandas descartáveis e decisões pelo administrador na instância da auditoria | Criação 201 com estado Pendente. Rejeição e cancelamento a partir de Pendente retornaram 200. Aceite → Em atendimento → Concluída retornou 200 nas três etapas e gerou três eventos no relatório. Tentativa de concluir diretamente e de reabrir cada terminal retornou 400 |
| Dashboard, relatórios e CSV | `GET /api/ites/{analytics/demands,dashboards/demandas,reports/demands/{id},reports/demands.csv}` | Quatro 200 com administrador. Analytics retornou 403 para gestor sem grant. CSV continha cabeçalho esperado. Sonda Chromium adicional abriu o painel após login, baixou `relatorio-demandas.csv`, confirmou a chamada a `window.print()` por interceptação e gerou PDF com cabeçalho `%PDF-` via `page.pdf()`. O diálogo nativo e a qualidade visual não foram avaliados |
| PostgreSQL acadêmico | `psql -U postgres -f /sql/run_all.sql` em `postgres:16-alpine`, com `ON_ERROR_STOP` | 11 consultas executadas. 49 constraints validadas no catálogo. Rotinas, gatilhos, validação e `security_tests_passed`. Grupos exercitados por SET ROLE |
| Backup e volume | `pg_dump -Fc`, `pg_restore --exit-on-error --no-owner --no-acl` em banco descartável e recriação do projeto Compose sem excluir volume | Dump e restauração completos do banco da auditoria, sem ownership/ACLs, concluídos. Origem, restauração e volume após recriação preservaram 27 registros de migração, 15 demandas, 12 eventos de demanda e 1 projeto raiz. Health checks voltaram a passar. |
| MongoDB acadêmico | `mongosh --quiet --file database/nosql/run_all.js` em MongoDB 7 local | Modelagem, seed, CRUD e 7 agregações concluídos. 30 documentos antes/depois, 5 índices customizados + `_id_`, descrição curta recusada e duplicata E11000. Histórico atualizado junto ao status; também foi possível alterar elemento do histórico no exemplo isolado |
| GitHub | Consultas públicas de [jobs](https://api.github.com/repos/vhlima1008/ites-manage-system/actions/runs/50682981155/jobs), [artefatos](https://api.github.com/repos/vhlima1008/ites-manage-system/actions/runs/50682981155/artifacts), [branch](https://api.github.com/repos/vhlima1008/ites-manage-system/branches/main) e [regras](https://api.github.com/repos/vhlima1008/ites-manage-system/rules/branches/main) | Cinco jobs verdes no SHA auditado. Artefato E2E listado; resultados individuais remotos não inspecionados. `main` retornou `protected:false` e lista de regras vazia |

### Resultado por suite Playwright

| Suite | Casos atuais | Passaram | Falharam |
|---|---|---:|---:|
| ST01 Autenticação | CT01–CT05 | 5 | 0 |
| ST02 Registro | CT06–CT12 | 7 | 0 |
| ST03 Acompanhamento | CT13–CT14 | 2 | 0 |
| ST04 Revisão e decisões | CT15–CT21, CT25 | 6 | 2 (CT21, CT25) |
| ST05 Portal | CT22–CT24 | 3 | 0 |
| **Total** | **25** | **23** | **2** |

| Caso | Resultado observado |
|---|---|
| CT07 | “Feira abc”, 9 caracteres, bloqueada pelo navegador por `validity.tooShort`; nenhuma demanda criada. Sondagem direta à API retornou 400 |
| CT08 | “Feira abcd”, 10 caracteres, aceita, persistida e visível como Pendente. Sondagem à API retornou 201 |
| CT09 | “  Feiraabc”, 10 caracteres brutos, 8 após retirar espaços, rejeitada sem criar demanda. A UI exibiu mensagem genérica e a API retornou 400 na sondagem |
| CT21 | `st04-decidir-demanda.spec.ts:171`: esperado HTTP 200, observado 403 para `DEMAND_MANAGER`. Falha F01 reproduzida |
| CT25 | `st04-decidir-demanda.spec.ts:138+`: esperado HTTP 200, observado 500 na opção “Todas” para analista com papel administrador. Falha F02 reproduzida |

### Contagens do PostgreSQL acadêmico

Contagens finais após as etapas de validação e segurança, em ordem de tabela: `demand_events=29`, `demands=31`, `grant_audit=47`, `organizations=20`, `page_events=22`, `page_versions=21`, `pages=20`, `permissions=20`, `role_permissions=61`, `roles=20`, `user_roles=45`, `users=30`.

As validações de produção, entrega por e-mail, recuperação em VPS e acesso autenticado a Projects v2 continuam em aberto. Os resultados locais sustentam priorizar a fila e o papel de gestor, usar essas correções para fechar a proteção de merge, e concluir credenciais e restauração antes de promover o sistema para produção.

## Acompanhamento das correções

| Requisitos da linha de base | Implementação e evidência atual | Trabalho restante |
|---|---|---|
| F-11, F-12, F-21, F-22, HU06–HU08, T-11/T-12, DT-01/DT-02 | V28 concede somente `demands.read`, `demands.review` e `demands.decide` ao gestor. A fila aceita consulta sem status, busca literal e páginas. O teste integrado cobre busca sem filtro, classificação, recusa e negação de acesso à gestão de papéis. A criação de demandas exige vínculo ativo | Configurar os responsáveis da ITES com o papel adequado no ambiente real |
| F-17, AR-08, DT-03 | Validação no Java retira whitespace Unicode das extremidades. A interface identifica descrição e condição inválidas pelos respectivos campos. O teste integrado rejeita uma descrição curta delimitada por tabs | Estender mensagens por campo aos demais formulários da plataforma |
| F-10, HU03 | Perfil autenticado permite atualizar nome, sobrenome e WhatsApp. V30 guarda o contato. Teste integrado confirma persistência, 401 anônimo e separação entre perfis | — |
| F-03, HU09, DT-06/DT-10 | Páginas adicionais publicadas pelo projeto raiz aparecem na navegação institucional e são servidas pelo slug. O teste integrado verifica que uma nova página permanece 404 até a publicação | Migrar o conteúdo legado das seções editoriais e definir quais rotas operacionais devem passar pelo editor |
| CI-06, DT-08/DT-11, DT-A01 | `ci-success` depende de `e2e`; falhas no Playwright reprovam o job e os artefatos continuam publicados | Ativar o check obrigatório e confirmar run remoto após o push |
| DB-14/DB-16, SEC-03, DT-05/DT-A03 | Perfil `production` aceita credenciais Flyway/runtime separadas e exige cookie seguro. V29 protege histórico contra UPDATE, DELETE e TRUNCATE e valida transições gravadas em novos eventos. Smoke local com perfil production: API saudável com identidades distintas. O catálogo confirmou que a conta runtime não pode criar no schema, ler o catálogo Flyway ou atualizar eventos, mas pode inserir eventos | Provisionar contas de produção, verificar privilégio específico de cada operação em homologação e reconciliar eventos históricos antes de validar a constraint legada |
| INF-08–INF-10, SEC-05, DT-07 | Guia descreve configuração de papéis, backup e restauração. A auditoria anterior já ensaiou restauração local | Configurar Dokploy, domínio/TLS, segredos, backup periódico e recuperação no destino real |
| SQL-B1/SQL-C3, NO-07/NO-10 | B1 filtra estritamente Em atendimento. C3 retorna as demandas, com código, serviço, situação e solicitante. MongoDB espelha as projeções e valida descrição normalizada. Os dois scripts completos foram reexecutados | Preservar fixtures representativas e reconciliar extensões futuras do schema |
| NO-11–NO-14 | `export_operational.sql` obtém snapshot num único SELECT. `import_operational.js` publica projeção opcional após a carga e preserva UUIDs, código, dados embutidos e histórico. Reimportação local confirmada com seis índices, incluindo `_id_` | Agendar importação e provisionar credenciais de leitura/escrita no MongoDB alvo. A coleção acadêmica de CRUD continua sendo uma demonstração |
| F-31, DT-09/DT-12 | A interface baixa o PDF individual, gerado no navegador. Sonda Chromium abriu um relatório real e salvou o arquivo com cabeçalho PDF válido. ST06 acrescenta cenários de perfil e download | Geração no servidor e envio automático de anexos exigem implementação própria. Ainda faltam cenários Playwright completos de editor, respostas e acessibilidade |
| DT-A04 | Fila e solicitações do titular usam páginas de 100 registros e ordenação determinística | A listagem do painel e a exportação CSV ainda têm limites próprios |
| AR-06/AR-07, DOC-06/DOC-07, DT-04/DT-A05 | O mapeamento de schemas permanece na seção 6. O [modelo operacional V30](docs/database/operational-model.md) registra as 35 tabelas de domínio e suas chaves estrangeiras | O trabalho estrutural de separar JDBC dos controllers, publicar o quadro/Wiki e otimizar a entrega de bundles continua pendente |

A atualização do Compose local preservou o volume existente e aplicou V28–V30. O build e os health checks ficaram verdes. No código atualizado, o frontend passou typecheck, lint e 50 testes. O backend passou `./mvnw --batch-mode verify` com 47 testes. O resultado do navegador pós-correção está registrado abaixo.

| Playwright após as correções | Resultado em Compose isolado |
|---|---|
| ST01–ST05, casos originais CT01–CT25 | 25 aprovados, incluindo CT21 e CT25; 4,2 min |
| ST06, novos CT26 e CT27 | 2 aprovados em 47,8 s. O perfil persistiu após recarregar e o relatório foi baixado como PDF |

As duas execuções usaram instâncias isoladas e os testes originais permaneceram inalterados. O Compose principal continuou saudável após a atualização.

### Contagem atualizada

| Resultado | Quantidade |
|---|---:|
| Requisitos avaliados | 158 |
| ✅ Implementados | 124 |
| 🟡 Parcialmente implementados | 29 |
| ❌ Ausentes | 1 |
| 🔴 Quebrados | 0 |
| ⚪ Não verificados | 4 |
| **Conclusão verificada** | **78,48%** |

Foram mantidos os 158 IDs, o denominador e a fórmula da linha de base. A conclusão conta apenas itens implementados.

- **Reclassificados como implementados:** F-03, F-10, F-12, F-17, F-21, F-22, HU03, HU06, HU07, HU08, HU09, CI-06, T-11, T-12, DB-14, SQL-B1, SQL-C3, NO-07, DT-01, DT-02, DT-03, DT-A01, DT-A02, DOC-09, SEC-02.
- **Reclassificados como parcialmente implementados:** NO-12, NO-13, NO-14, DT-05, DT-08, DT-12. A projeção MongoDB foi validada localmente e depende de agendamento e credenciais no destino. A separação de papéis de banco está disponível, mas falta implantá-la. A regra obrigatória da branch depende do GitHub. O PDF individual é gerado no navegador.
- **Requisitos ainda ausentes:** DOC-07. A projeção operacional restringe a escrita por papel quando provisionada. A demonstração acadêmica ainda permite alteração direta do histórico; NO-14 permanece parcial pelo caminho operacional disponível.


## Atualização final — 20/12/2026

- A solicitação de demandas agora é página pública do projeto raiz em `/solicitar-demanda`, vinculada à entrada institucional. A submissão exige autenticação, preserva o rascunho na sessão e cria demanda pelo endpoint autenticado. CT28 cobre visitante → login → envio.
- Ajustes de infraestrutura local: Compose permite a origem `host.docker.internal:3000` usada no navegador E2E; V33/V34 removem valores JSON nulos dos blocos da home, com V32 preservada para manter checksum.
- Execução completa E2E em Chromium no Compose local: 28/28 aprovados. O backend executou 48 testes com 0 falhas. Build web e API concluído; os três containers estão saudáveis e as rotas de chave e formulário público respondem HTTP 200.
- Inventário operacional: 36 tabelas de domínio; Flyway V34. A camada de resolução pública segue Controller → Service → Repository.
- A tabela de 158 requisitos acima é a métrica da auditoria anterior e não foi recalculada para o requisito novo CT28/V32–V34. Itens que dependem do GitHub remoto (Issues, Projects e branch protection) e da VPS (domínio, TLS, backups e restauração) não podem ser tratados como concluídos por alteração local; continuam requerendo acesso e execução nos ambientes respectivos.
