# 2. Casos de teste

28 casos de teste em 6 suítes. Os passos detalhados estão nos [procedimentos](03-suites-e-procedimentos.md), e cada caso está automatizado no script indicado.

**Técnicas:** CE = classes de equivalência; AVL = análise de valor-limite.

## Técnicas aplicadas

| Entrada | Classes / limites | Casos |
|---|---|---|
| Credenciais (HU02) | válidas · senha incorreta · senha vazia | CT01, CT02, CT04 |
| Domínio final do e-mail (HU02) | ≥ 2 caracteres (válido) · 1 caractere (limite externo) | CT01, CT03 |
| Sessão (HU02) | com sessão · sem sessão | CT01, CT05 |
| Descrição da demanda, contada sem espaços nas pontas (HU04) | < 10 inválida · ≥ 10 válida · **9** (limite externo) · **10** (limite interno) · 10 digitados com só 8 úteis | CT06 a CT09 |
| Condição "Outra" (HU04) | com descrição · vazia · só espaços | CT10 a CT12 |
| Titularidade da demanda (HU05) | própria · de outra pessoa | CT13 |
| Situação da demanda (HU05) | com decisão · sem decisão | CT14 |
| Situação de origem (HU07) | Pendente · Em atendimento | CT15, CT16, CT18 |
| Justificativa (HU07) | preenchida · vazia | CT16, CT17 |
| Nota de conclusão (HU07) | preenchida · vazia | CT18, CT19 |
| Perfil de acesso (HU06) | administrador · solicitante · gestor de demandas | CT15, CT20, CT21 |
| Filtro da fila (HU06) | situação escolhida · sem filtro ("Todas") | CT15, CT25 |
| Estado da página (HU01) | publicada · cadastrada sem publicação · inexistente | CT22 a CT24 |

## ST01 — Autenticação (HU02) · `e2e/tests/st01-autenticacao.spec.ts`

**Pré-condição comum:** conta de solicitante ativa, criada pela administração, sem verificação em duas etapas.

| CT | Objetivo | Técnica | Dados de entrada | Resultado esperado |
|---|---|---|---|---|
| CT01 | Entrar com credenciais válidas a partir de uma rota protegida | CE válida | `/internal/demandas` sem sessão; e-mail e senha corretos | Vai para `/entrar`; depois do login volta a `/internal/demandas`, com "Minhas demandas" e o botão "Sair" |
| CT02 | Recusar senha incorreta | CE inválida | e-mail correto; senha `SenhaErrada#123` | Alerta "E-mail ou senha incorretos…"; continua em `/entrar`; `/internal/demandas` segue bloqueada |
| CT03 | Rejeitar e-mail com domínio final de 1 caractere | AVL (limite externo) | `e2e.limite@ites.c` | Mensagem "Informe um e-mail válido."; nenhum login enviado |
| CT04 | Rejeitar senha em branco | CE inválida | e-mail válido; senha vazia | Mensagem "Digite sua senha." |
| CT05 | Bloquear área administrativa sem sessão | CE inválida | `/administracao/demandas` sem login | Redirecionamento para `/entrar` |

## ST02 — Registrar demanda (HU04) · `e2e/tests/st02-registrar-demanda.spec.ts`

**Pré-condição comum:** solicitante autenticado em `/internal/demandas`. Serviço "Comercialização" e urgência "Média", salvo quando indicado.

| CT | Objetivo | Técnica | Dados de entrada | Resultado esperado |
|---|---|---|---|---|
| CT06 | Registrar demanda válida | CE válida | Condição "Representante de grupo"; urgência Alta; descrição de 65 caracteres | "Demanda registrada: ITES-XXXXXXXXXXXX"; após recarregar, a demanda aparece com "Situação: Pendente" |
| CT07 | Bloquear descrição curta | AVL (limite externo) | Descrição `Feira abc` (**9** caracteres) | Formulário não enviado (campo inválido); nenhuma demanda nova |
| CT08 | Aceitar descrição no limite | AVL (limite interno) | Descrição `Feira abcd` (**10** caracteres) | Demanda registrada, situação Pendente |
| CT09 | Recusar descrição que só atinge 10 com espaços | AVL + CE inválida | `␣␣Feiraabc` (10 digitados, 8 úteis) | "Confira os dados e tente novamente."; nenhuma demanda nova |
| CT10 | Exigir a descrição da condição "Outra" | CE inválida | Condição "Outra"; descrição da condição vazia | Formulário não enviado (campo obrigatório); nenhuma demanda nova |
| CT11 | Aceitar condição "Outra" descrita | CE válida | Condição "Outra"; "Moradora que organiza o grupo de artesãs" | Demanda registrada |
| CT12 | Recusar condição "Outra" só com espaços | CE inválida | Condição "Outra"; 5 espaços | "Confira os dados e tente novamente."; nenhuma demanda nova |

## ST03 — Acompanhar minhas demandas (HU05) · `e2e/tests/st03-acompanhar-demandas.spec.ts`

**Pré-condição comum:** o solicitante A tem 2 demandas e o solicitante B tem 1. Uma demanda de A foi aceita pela equipe com a justificativa "Demanda alinhada às linhas de atuação da ITES; equipe definida.".

| CT | Objetivo | Técnica | Dados de entrada | Resultado esperado |
|---|---|---|---|---|
| CT13 | Listar só as próprias demandas | CE (própria x de outra pessoa) | Login de A em `/internal/demandas` | Aparecem os 2 códigos de A; o código de B não aparece |
| CT14 | Mostrar situação e decisão | CE (com x sem decisão) | Mesma sessão do CT13 | Demanda decidida: "Situação: Aceita para atendimento" e "Decisão: <justificativa>"; a outra segue Pendente, sem decisão |

## ST04 — Análise e decisão de demandas (HU06 e HU07) · `e2e/tests/st04-decidir-demanda.spec.ts`

**Pré-condição comum:** um solicitante com 3 demandas: D1 e D2 Pendentes, e D3 levada a "Em atendimento". Analista com papel Administrador autenticado em `/administracao/demandas` (CT15 a CT19 e CT25).

| CT | Objetivo | Técnica | Dados de entrada | Resultado esperado |
|---|---|---|---|---|
| CT15 | Filtrar por situação | CE | Filtro "Pendente" | Só cartões "Situação: Pendente"; D1 aparece e D3 não |
| CT16 | Aceitar demanda pendente | CE válida | D1; justificativa preenchida; botão "Aceita para atendimento" | Botões oferecidos: Aceita, Recusada, Cancelada; "Decisão registrada."; D1 passa a "Aceita para atendimento" |
| CT17 | Recusar decisão sem justificativa | CE inválida | D2; justificativa vazia; botão "Recusada" | "Decisão recusada…"; D2 continua Pendente |
| CT18 | Recusar conclusão sem nota | CE inválida | D3; justificativa preenchida; nota vazia; "Concluída" | Botões oferecidos: Concluída, Cancelada; "Decisão recusada…"; D3 continua Em atendimento |
| CT19 | Concluir com nota | CE válida | D3; justificativa e nota preenchidas | "Decisão registrada."; D3 passa a Concluída |
| CT20 | Negar a fila a quem não tem permissão | CE inválida (perfil) | Solicitante comum em `/administracao/demandas` | API responde 403; "Você não tem permissão para consultar demandas."; nenhum cartão |
| CT21 | Permitir a fila ao Gestor de demandas | CE válida (perfil) | Usuário com o papel `DEMAND_MANAGER`; filtro "Pendente" | API responde 200 e a fila exibe as demandas pendentes |
| CT25 | Listar a fila sem filtro (padrão da tela) | CE válida (filtro) | Analista autorizado; filtro "Todas" | API responde 200 e as demandas de todas as situações aparecem (D2 e D3), sem mensagem de erro |

## ST05 — Portal público (HU01) · `e2e/tests/st05-portal-publico.spec.ts`

**Pré-condição comum:** visitante sem login.

| CT | Objetivo | Técnica | Dados de entrada | Resultado esperado |
|---|---|---|---|---|
| CT22 | Exibir a página inicial publicada | CE (publicada) | `/` | A API devolve a página inicial (200); portal exibido, sem "indisponível" nem "carregando" |
| CT23 | Não exibir página sem publicação | CE (cadastrada sem publicação) | `/institucional/<página não publicada>` | "Esta página ainda não foi publicada."; nenhum título nem conteúdo |
| CT24 | Tratar endereço inexistente | CE (inexistente) | `/institucional/pagina-que-nao-existe-e2e` | "Esta página ainda não foi publicada."; link "Enviar demanda" disponível |
| CT28 | Formulário público de demanda | Fluxo visitante → login → envio | `/solicitar-demanda`; descrição válida; solicitante criado via API | Dados preservados após login e demanda criada com código ITES- |
