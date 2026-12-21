# 5. Relatório de execução dos testes

Os testes rodam no job `e2e` do GitHub Actions, que sobe a aplicação real em Docker (PostgreSQL, API Spring Boot e portal) e executa os casos com o Playwright no Chromium. As execuções EX01 e EX02 abaixo são registros históricos. Em 20/12/2026, a execução local atual do Playwright Chromium passou em 28 de 28 casos, incluindo os antigos CT21/CT25 e o novo CT28.

## Onde estão as evidências

- **Resumo da execução:** aba **Actions** → execução do CI → *Resumo*. A tabela "Testes E2E" mostra o resultado de cada caso.
- **Artefato `relatorio-testes-e2e`:** link no fim do log da etapa *Publicar relatório de testes* do job `e2e`, ou na seção *Artefatos* do resumo. Contém:
  - `playwright-report/index.html`: relatório HTML, com passos, duração, erros e capturas de tela de cada caso;
  - `resultados/resultados.json`: resultados em formato de dados;
  - `test-results/`: capturas de tela, vídeo e trace (`trace.zip`) dos casos que falharam. O trace abre com `npx playwright show-trace` e mostra cada requisição feita à API.

## Execuções

| Execução | Data | Ambiente | Aprovados | Reprovados | Não executados | Observação |
|---|---|---|---:|---:|---:|---|
| Local atual | 20/12/2026 | Compose local, Chromium | 28 | 0 | 0 | `npm test`, 6 suítes; relatório gerado localmente em `e2e/playwright-report/` |

| Execução | Data | Versão (commit) | Link | Aprovados | Reprovados | Não executados | Duração |
|---|---|---|---|---|---|---|---|
| EX01 | 16/12/2026 | `bab1e58` | [execução 49797981177](https://github.com/kauafiuza/Website-e-Sistema-de-gestao-da-ITES/actions/runs/49797981177) | 19 | 2 | 3 | 429 s |
| EX02 | 16/12/2026 | `253cd9a` | [CI do commit 253cd9a](https://github.com/kauafiuza/Website-e-Sistema-de-gestao-da-ITES/commit/253cd9a3bb846792f77f84ae5ef971dad4d6cda8) | 23 | 2 | 0 | 245 s |

**Ambiente:** GitHub Actions (Ubuntu), aplicação em Docker com banco novo, navegador Chromium, 1 worker.

## EX01 — resultados por caso

| Suíte | CT | Resultado esperado (resumo) | Obtido |
|---|---|---|---|
| ST01 | CT01 | Login válido e retorno a `/demandas` | Aprovado |
| ST01 | CT02 | Senha incorreta recusada | Aprovado |
| ST01 | CT03 | E-mail `…@ites.c` rejeitado | Aprovado |
| ST01 | CT04 | Senha vazia rejeitada | Aprovado |
| ST01 | CT05 | Área administrativa sem sessão → login | Aprovado |
| ST02 | CT06 | Demanda válida: código ITES- e Pendente | Aprovado |
| ST02 | CT07 | Descrição de 9 caracteres bloqueada | Aprovado |
| ST02 | CT08 | Descrição de 10 caracteres aceita | Aprovado |
| ST02 | CT09 | 10 caracteres com espaços recusados | Aprovado |
| ST02 | CT10 | "Outra" sem descrição bloqueada | Aprovado |
| ST02 | CT11 | "Outra" com descrição aceita | Aprovado |
| ST02 | CT12 | "Outra" só com espaços recusada | Aprovado |
| ST03 | CT13 | Só as próprias demandas | Aprovado |
| ST03 | CT14 | Situação e decisão visíveis | Aprovado |
| ST04 | CT15 | Filtro por situação | Aprovado |
| ST04 | CT16 | Aceite com justificativa | **Reprovado** — a decisão foi registrada na tela, mas a verificação pela fila sem filtro recebeu erro 500 (F02) |
| ST04 | CT17 | Decisão sem justificativa recusada | Não executado (a suíte é sequencial e parou no CT16) |
| ST04 | CT18 | Conclusão sem nota recusada | Não executado |
| ST04 | CT19 | Conclusão com nota registrada | Não executado |
| ST04 | CT20 | Solicitante sem permissão bloqueado | Aprovado |
| ST04 | CT21 | Gestor de demandas consulta a fila | **Reprovado** — a API respondeu 403 ao usuário com o papel Gestor de demandas (F01) |
| ST05 | CT22 | Página inicial publicada exibida | Aprovado |
| ST05 | CT23 | Página não publicada sem conteúdo | Aprovado |
| ST05 | CT24 | Página inexistente tratada | Aprovado |

**Critério de aceitação:** atendido **parcialmente**. As funcionalidades de autenticação (HU02), registro (HU04), acompanhamento (HU05) e portal (HU01) passaram em todos os casos. A análise e decisão (HU06/HU07) apresentou falhas.

## Ajustes depois da EX01

A análise do erro do CT16 mostrou que o problema estava no sistema, não no passo testado: a decisão foi registrada, e a falha veio da consulta à fila sem filtro, usada na verificação final. Para separar as causas:

1. As verificações pela API passaram a consultar a fila **sempre com filtro de situação**. Assim CT16 a CT19 testam só a decisão.
2. Foi criado o **CT25**, que testa especificamente a fila sem filtro ("Todas", o padrão da tela) e deve reprovar enquanto a F02 existir.
3. CT20 e CT21 passaram a conferir o **código de resposta da API** (403 ou 200), deixando explícito o motivo de cada resultado.

**Resultado histórico esperado na EX02:** 25 casos; 23 aprovados e 2 reprovados (CT21 por F01 e CT25 por F02). Os defeitos foram corrigidos posteriormente e passaram na execução local atual.

## EX02 — resultados

Registro histórico da execução seguinte ao ajuste dos testes, ainda com os 25 casos daquela versão. O resultado foi exatamente o esperado para os defeitos então existentes.

| CT | Obtido |
|---|---|
| CT01 a CT15 | Aprovados |
| CT16 a CT19 | Aprovados (com a verificação pela fila filtrada, a decisão foi testada isoladamente) |
| CT20 | Aprovado |
| CT21 | **Reprovado** — 403 para o papel Gestor de demandas (F01) |
| CT22 a CT24 | Aprovados |
| CT25 | **Reprovado** — erro 500 na fila sem filtro (F02) |

**Critério de aceitação:** atendido para HU01, HU02, HU04, HU05 e HU07. **Não atendido** para HU06 (análise da fila) até a correção de F01 e F02. Depois da correção, basta rodar o CI de novo: CT21 e CT25 devem passar sem mudar os testes.

## Falhas históricas identificadas (resolvidas)

### F01 — O papel "Gestor de demandas" não tem nenhuma permissão (CT21)

- **Requisito afetado:** M3 do documento da ITES e HU06. O perfil Gestor de demandas deve analisar, aceitar e recusar demandas.
- **Evidência (EX01):** o trace do CT21 mostra `GET /api/ites/demands/review` respondendo **403** para um usuário com o papel `DEMAND_MANAGER`. A tela exibe "Você não tem permissão para consultar demandas.".
- **Causa:** a migração `server/src/main/resources/db/migration/V23__ites_domain.sql` cria os papéis `DEMAND_MANAGER` (Gestor de demandas) e `COLLABORATOR` (Colaborador), mas só associa permissões ao `ADMINISTRATOR`. Não existe tela nem API para associar permissões a um papel.
- **Correção sugerida:** nova migração que associe ao `DEMAND_MANAGER` as permissões `demands.read`, `demands.review` e `demands.decide`, e ao `COLLABORATOR` as permissões pertinentes.
- **Severidade:** alta. Hoje só o administrador consegue analisar demandas.

### F02 — A fila de demandas sem filtro devolve erro 500 (CT16 na EX01; CT25)

- **Requisito afetado:** HU06, CA01. O analista autorizado deve consultar a fila de demandas.
- **Evidência (EX01):** `GET /api/ites/demands/review` sem o parâmetro `status` respondeu **500 Internal Server Error**. Com o filtro de uma situação, a mesma consulta funciona (CT15 aprovado).
- **Efeito para o usuário:** a tela "Gestão de demandas" abre com o filtro "Todas". Por isso **até o administrador** vê "Você não tem permissão para consultar demandas." ao entrar, e só consegue trabalhar escolhendo uma situação no filtro. A mensagem é enganosa: o problema não é de permissão.
- **Causa:** em `DemandService.listForReview`, a consulta usa `WHERE (? IS NULL OR d.status=?)`. Quando o parâmetro vai nulo, o PostgreSQL não consegue determinar o tipo dele e a consulta falha.
- **Correção sugerida:** declarar o tipo do parâmetro, `WHERE (CAST(? AS varchar) IS NULL OR d.status = ?)`, ou montar a consulta sem a condição quando não houver filtro. Também vale a tela diferenciar erro do servidor (500) de falta de permissão (403).
- **Severidade:** alta. Afeta a tela principal da equipe.

### Observação de usabilidade (CT09 e CT12)

A tela aceita enviar uma descrição que só tem 10 caracteres por causa de espaços nas pontas, e uma condição "Outra" preenchida só com espaços. O servidor recusa corretamente, mas a mensagem é genérica ("Confira os dados e tente novamente."). Sugestão: validar sem os espaços também na tela e dizer qual campo está errado.

## Execução local atual — 20/12/2026

O Playwright executou 28 casos nas seis suítes contra o Compose local. Resultado: **28 aprovados, 0 reprovados, 0 não executados**. CT21 (papel Gestor de demandas), CT25 (fila sem filtro), CT22 (página inicial publicada) e CT28 (formulário público com preservação do rascunho durante login) passaram. CT07, CT08 e CT09 também passaram com os limites de descrição. A execução produziu relatório HTML em `e2e/playwright-report/` e JSON em `e2e/resultados/resultados.json`.
