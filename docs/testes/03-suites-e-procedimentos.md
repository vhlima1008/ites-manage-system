# 3. Suítes e procedimentos de teste

Os casos estão agrupados em 6 suítes, uma por funcionalidade. Cada suíte tem um procedimento (PT) que diz a ordem de execução, a preparação dos dados e as verificações. O script Playwright de cada suíte implementa o seu procedimento, com comentários explicando cada passo e cada verificação.

| Suíte | Funcionalidade | Casos | Procedimento | Script |
|---|---|---|---|---|
| ST01 | Autenticação (HU02) | CT01 a CT05 | PT01 | `e2e/tests/st01-autenticacao.spec.ts` |
| ST02 | Registrar demanda (HU04) | CT06 a CT12 | PT02 | `e2e/tests/st02-registrar-demanda.spec.ts` |
| ST03 | Acompanhar minhas demandas (HU05) | CT13, CT14 | PT03 | `e2e/tests/st03-acompanhar-demandas.spec.ts` |
| ST04 | Análise e decisão (HU06, HU07) | CT15 a CT21, CT25 | PT04 | `e2e/tests/st04-decidir-demanda.spec.ts` |
| ST05 | Portal público e formulário público (HU01, HU04) | CT22 a CT24, CT28 | PT05 | `e2e/tests/st05-portal-publico.spec.ts` |
| ST06 | Perfil e relatórios (HU03, HU10) | CT26, CT27 | PT06 | `e2e/tests/st06-perfil-relatorios.spec.ts` |

## Ambiente de execução (comum a todos os procedimentos)

| Item | Valor |
|---|---|
| Sistema | Portal e Sistema de Gestão de Demandas da ITES — branch `main` |
| Ambiente | Aplicação completa em Docker (`docker compose up`): PostgreSQL 16, API Spring Boot e portal React/nginx, em banco novo |
| Execução | Automatizada com Playwright Test, navegador Chromium (Desktop Chrome), no GitHub Actions (Ubuntu) ou em máquina local |
| Massa de teste | Criada pelos próprios testes via API, com e-mails únicos por execução (`e2e.<suíte>.<sufixo>@example.com`) e senha `Qx9!vRt2#mLp` |
| Conta de apoio | Administrador inicial (`INITIAL_ADMIN_EMAIL`), usado só para criar contas, conceder papéis e preparar demandas |
| Evidências | Relatório HTML do Playwright, JSON de resultados, captura de tela de cada caso, trace e vídeo das falhas |

**Restrição do servidor considerada:** são aceitos no máximo 20 logins por IP a cada 5 minutos e 5 por e-mail a cada 15 minutos. Por isso as suítes ST02, ST03 e ST04 fazem um único login e executam os casos em série na mesma sessão.

## PT01 — Autenticação (CT01 a CT05)

**Pré-condição:** conta de solicitante ativa, criada pela administração.

| Passo | Ação (automatizada) | Resultado esperado |
|---|---|---|
| 1 | Criar a conta de teste pela API | Conta criada com o papel Solicitante |
| 2 | **CT01:** abrir `/internal/demandas` sem sessão | Redirecionamento para `/entrar` |
| 3 | **CT01:** informar e-mail e senha corretos e clicar em "Entrar" | Volta a `/internal/demandas`; "Minhas demandas" e "Sair" visíveis |
| 4 | **CT02:** em nova sessão, informar a senha errada | Alerta "E-mail ou senha incorretos…"; `/internal/demandas` continua bloqueada |
| 5 | **CT03:** informar `e2e.limite@ites.c` | "Informe um e-mail válido."; permanece em `/entrar` |
| 6 | **CT04:** informar e-mail válido e senha vazia | "Digite sua senha." |
| 7 | **CT05:** abrir `/administracao/demandas` sem sessão | Redirecionamento para `/entrar` |

## PT02 — Registrar demanda (CT06 a CT12)

**Pré-condição:** solicitante autenticado em `/internal/demandas` (um login para a suíte).

**Ordem:** os casos válidos e inválidos se alternam. Antes de cada caso, a quantidade de demandas listadas é anotada. Depois do envio, a página é recarregada para ler o estado gravado no servidor e conferir se a quantidade aumentou em 1 (válido) ou ficou igual (inválido). Assim nenhum caso depende do resultado do anterior.

| Passo | Ação (automatizada) | Resultado esperado |
|---|---|---|
| 1 | Criar o solicitante pela API e entrar pela tela de login | Tela "Minhas demandas" |
| 2 | **CT06:** preencher condição, serviço, urgência Alta e descrição de 65 caracteres; "Enviar demanda" | "Demanda registrada: ITES-…"; após recarregar, a demanda aparece Pendente; total +1 |
| 3 | **CT07:** digitar descrição de 9 caracteres e enviar | Campo inválido (tamanho mínimo); nenhuma mensagem; total igual |
| 4 | **CT08:** digitar descrição de 10 caracteres e enviar | "Demanda registrada…"; total +1 |
| 5 | **CT09:** digitar 2 espaços + 8 letras e enviar | "Confira os dados e tente novamente."; total igual |
| 6 | **CT10:** escolher "Outra", deixar a condição vazia e enviar | Campo obrigatório; total igual |
| 7 | **CT11:** escolher "Outra", descrever a condição e enviar | "Demanda registrada…"; total +1 |
| 8 | **CT12:** escolher "Outra", preencher a condição com espaços e enviar | "Confira os dados e tente novamente."; total igual |

## PT03 — Acompanhar minhas demandas (CT13 e CT14)

**Pré-condições:** preparadas pela API antes do login.

| Passo | Ação (automatizada) | Resultado esperado |
|---|---|---|
| 1 | Criar os solicitantes A e B; A registra 2 demandas e B registra 1 | Demandas criadas, todas Pendentes |
| 2 | A equipe aceita uma demanda de A, com justificativa | Demanda de A em "Aceita para atendimento" |
| 3 | A entra pela tela de login em `/internal/demandas` | Lista "Solicitações enviadas" visível |
| 4 | **CT13:** ler os códigos exibidos | Exatamente os 2 códigos de A; o de B não aparece |
| 5 | **CT14:** conferir os cartões | Decidida: nova situação e "Decisão: <justificativa>"; a outra segue Pendente, sem decisão |

## PT04 — Análise e decisão de demandas (CT15 a CT21 e CT25)

**Pré-condições:** um solicitante com D1 e D2 Pendentes e D3 em "Em atendimento" (levada pela API: Pendente → Aceita → Em atendimento). As verificações pela API consultam a fila sempre com filtro de situação, para não depender da falha F02.

**Ordem:** primeiro o filtro (CT15), depois as decisões e, por último, a fila sem filtro (CT25). As decisões que devem ser recusadas (CT17 e CT18) usam demandas diferentes das que devem ser aceitas, e CT19 só conclui D3 depois de CT18 comprovar que a conclusão sem nota não alterou a situação.

| Passo | Ação (automatizada) | Resultado esperado |
|---|---|---|
| 1 | Criar o analista e conceder o papel Administrador; entrar em `/administracao/demandas` | "Gestão de demandas" |
| 2 | **CT15:** filtrar por "Pendente" | Só cartões Pendentes; D1 presente e D3 ausente |
| 3 | **CT16:** "Analisar" D1; conferir os botões; justificar e clicar em "Aceita para atendimento" | Botões: Aceita, Recusada, Cancelada; "Decisão registrada."; D1 aceita (conferido na API) e fora do filtro |
| 4 | **CT17:** "Analisar" D2; justificativa vazia; "Recusada" | "Decisão recusada…"; D2 continua Pendente |
| 5 | **CT18:** filtrar "Em atendimento"; "Analisar" D3; justificar, deixar a nota vazia e clicar em "Concluída" | Botões: Concluída, Cancelada; "Decisão recusada…"; D3 continua Em atendimento |
| 6 | **CT19:** preencher a nota de conclusão e clicar em "Concluída" | "Decisão registrada."; D3 Concluída |
| 7 | **CT25:** voltar o filtro para "Todas" | API responde 200; D2 e D3 aparecem; nenhuma mensagem de erro |
| 8 | **CT20:** em nova sessão, o solicitante comum abre `/administracao/demandas` | API responde 403; "Você não tem permissão para consultar demandas."; nenhum cartão |
| 9 | **CT21:** criar um usuário com o papel Gestor de demandas, abrir `/administracao/demandas` e filtrar por "Pendente" | API responde 200; a fila exibe as demandas pendentes |

## PT05 — Portal público e formulário público (CT22 a CT24 e CT28)

**Pré-condição:** nenhum login.

| Passo | Ação (automatizada) | Resultado esperado |
|---|---|---|
| 1 | **CT22:** abrir `/` | Página inicial publicada (resposta 200 da API) exibida |
| 2 | **CT23:** consultar a lista de páginas pela API e escolher uma sem versão publicada (resposta 404); abrir `/institucional/<slug>` | "Esta página ainda não foi publicada."; nenhum conteúdo. Se todas estiverem publicadas, o caso é marcado como ignorado |
| 3 | **CT24:** abrir `/institucional/pagina-que-nao-existe-e2e` | "Esta página ainda não foi publicada." |

| 4 | **CT28:** abrir a página pública, preencher a necessidade e continuar sem sessão | Redireciona ao login com rascunho preservado; após autenticar, permite enviar e mostra o código ITES criado |
