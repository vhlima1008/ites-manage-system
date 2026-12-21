# 4. Matriz de rastreabilidade

Relaciona cada requisito aos casos de teste, ao procedimento, ao script automatizado e ao resultado histórico no GitHub Actions e na execução local atual. **EX01** é a [execução 49797981177](https://github.com/kauafiuza/Website-e-Sistema-de-gestao-da-ITES/actions/runs/49797981177) (16/12/2026). **EX02** é a execução seguinte, depois do ajuste dos testes ([CI do commit 253cd9a](https://github.com/kauafiuza/Website-e-Sistema-de-gestao-da-ITES/commit/253cd9a3bb846792f77f84ae5ef971dad4d6cda8), 16/12/2026): 23 aprovados e 2 reprovados.

| Requisito / critério | CT | Suíte / PT | Script (filtro) | EX01 | EX02 | Local 20/12/2026 |
|---|---|---|---|---|---|---|
| HU02 / CA01 — login válido e retorno à rota | CT01 | ST01 / PT01 | [`st01-autenticacao.spec.ts`](../../e2e/tests/st01-autenticacao.spec.ts) (`-g CT01`) | Aprovado | Aprovado | Aprovado |
| HU02 / CA02 — credenciais inválidas | CT02 | ST01 / PT01 | `st01-autenticacao.spec.ts` (`-g CT02`) | Aprovado | Aprovado | Aprovado |
| HU02 / formato do e-mail (limite) | CT03 | ST01 / PT01 | `st01-autenticacao.spec.ts` (`-g CT03`) | Aprovado | Aprovado | Aprovado |
| HU02 / senha obrigatória | CT04 | ST01 / PT01 | `st01-autenticacao.spec.ts` (`-g CT04`) | Aprovado | Aprovado | Aprovado |
| HU02 / CA03 — rota protegida sem sessão | CT05 | ST01 / PT01 | `st01-autenticacao.spec.ts` (`-g CT05`) | Aprovado | Aprovado | Aprovado |
| HU04 / CA01, CA02, RB01 — código e Pendente | CT06 | ST02 / PT02 | [`st02-registrar-demanda.spec.ts`](../../e2e/tests/st02-registrar-demanda.spec.ts) (`-g CT06`) | Aprovado | Aprovado | Aprovado |
| HU04 / CA04 — descrição de 9 caracteres | CT07 | ST02 / PT02 | `st02-registrar-demanda.spec.ts` (`-g CT07`) | Aprovado | Aprovado | Aprovado |
| HU04 / CA01 — descrição de 10 caracteres | CT08 | ST02 / PT02 | `st02-registrar-demanda.spec.ts` (`-g CT08`) | Aprovado | Aprovado | Aprovado |
| HU04 / CA04 — espaços nas pontas | CT09 | ST02 / PT02 | `st02-registrar-demanda.spec.ts` (`-g CT09`) | Aprovado | Aprovado | Aprovado |
| HU04 / CA03 — "Outra" sem descrição | CT10 | ST02 / PT02 | `st02-registrar-demanda.spec.ts` (`-g CT10`) | Aprovado | Aprovado | Aprovado |
| HU04 / CA03 — "Outra" com descrição | CT11 | ST02 / PT02 | `st02-registrar-demanda.spec.ts` (`-g CT11`) | Aprovado | Aprovado | Aprovado |
| HU04 / CA03, CA04 — "Outra" com espaços | CT12 | ST02 / PT02 | `st02-registrar-demanda.spec.ts` (`-g CT12`) | Aprovado | Aprovado | Aprovado |
| HU05 / CA01, RB02, RNF03 — só as próprias | CT13 | ST03 / PT03 | [`st03-acompanhar-demandas.spec.ts`](../../e2e/tests/st03-acompanhar-demandas.spec.ts) (`-g CT13`) | Aprovado | Aprovado | Aprovado |
| HU05 / CA02 — situação e decisão visíveis | CT14 | ST03 / PT03 | `st03-acompanhar-demandas.spec.ts` (`-g CT14`) | Aprovado | Aprovado | Aprovado |
| HU06 / CA02 — filtro por situação | CT15 | ST04 / PT04 | [`st04-decidir-demanda.spec.ts`](../../e2e/tests/st04-decidir-demanda.spec.ts) (`-g CT15`) | Aprovado | Aprovado | Aprovado |
| HU07 / CA01, RB04 — aceitar com justificativa | CT16 | ST04 / PT04 | `st04-decidir-demanda.spec.ts` (`-g CT16`) | Reprovado (F02) | Aprovado | Aprovado |
| HU07 / CA04, RB05 — sem justificativa | CT17 | ST04 / PT04 | `st04-decidir-demanda.spec.ts` (`-g CT17`) | Não executado | Aprovado | Aprovado |
| HU07 / CA03, CA04 — conclusão sem nota | CT18 | ST04 / PT04 | `st04-decidir-demanda.spec.ts` (`-g CT18`) | Não executado | Aprovado | Aprovado |
| HU07 / CA03 — conclusão com nota | CT19 | ST04 / PT04 | `st04-decidir-demanda.spec.ts` (`-g CT19`) | Não executado | Aprovado | Aprovado |
| HU06 / CA04, RB08 — solicitante sem permissão | CT20 | ST04 / PT04 | `st04-decidir-demanda.spec.ts` (`-g CT20`) | Aprovado | Aprovado | Aprovado |
| HU06 / M3 — perfil Gestor de demandas | CT21 | ST04 / PT04 | `st04-decidir-demanda.spec.ts` (`-g CT21`) | Reprovado (F01) | Reprovado (F01) | Aprovado |
| HU06 / CA01 — fila sem filtro ("Todas") | CT25 | ST04 / PT04 | `st04-decidir-demanda.spec.ts` (`-g CT25`) | — (criado após a EX01) | Reprovado (F02) | Aprovado |
| HU01 / CA01, CA04 — página inicial publicada | CT22 | ST05 / PT05 | [`st05-portal-publico.spec.ts`](../../e2e/tests/st05-portal-publico.spec.ts) (`-g CT22`) | Aprovado | Aprovado | Aprovado |
| HU01 / CA03, RNF04 — página não publicada | CT23 | ST05 / PT05 | `st05-portal-publico.spec.ts` (`-g CT23`) | Aprovado | Aprovado | Aprovado |
| HU01 / CA03 — página inexistente | CT24 | ST05 / PT05 | `st05-portal-publico.spec.ts` (`-g CT24`) | Aprovado | Aprovado | Aprovado |
| HU01/HU04 — formulário público, login e preservação do rascunho | CT28 | ST05 / PT05 | `st05-portal-publico.spec.ts` (`-g CT28`) | — | — | Aprovado |

Detalhes de cada execução e das falhas F01 e F02 no [relatório de execução](05-relatorio-de-execucao.md).

## Cobertura adicionada após a auditoria

| Requisito | Caso | Suíte | Verificação |
|---|---|---|---|
| HU03 — Manter os dados do perfil | CT26 | ST06 | Edita nome e WhatsApp em Configurações, salva e recarrega o perfil |
| HU10 — Exportar relatório individual | CT27 | ST06 | Filtra a demanda pelo código, abre o relatório e baixa um arquivo com assinatura PDF |
| HU01/HU04 — Solicitar demanda pela página pública | CT28 | ST05 | Preserva rascunho durante autenticação e registra a demanda |

Os dois casos estão em [st06-perfil-relatorios.spec.ts](../../e2e/tests/st06-perfil-relatorios.spec.ts).
