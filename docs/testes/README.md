# Testes de sistema (E2E) — Portal e Sistema de Gestão da ITES

Atividade de testes de software: planejamento, especificação, automação com **Playwright** e execução de testes de sistema (end-to-end) de **6 funcionalidades**, com **28 casos de teste**.

| Artefato | Conteúdo |
|---|---|
| [1. Requisitos selecionados](01-requisitos-selecionados.md) | As histórias de usuário e os critérios de aceitação testados |
| [2. Casos de teste](02-casos-de-teste.md) | Os 28 casos, com classes de equivalência e análise de valor-limite |
| [3. Suítes e procedimentos](03-suites-e-procedimentos.md) | As suítes ST01 a ST06 e seus procedimentos |
| [4. Matriz de rastreabilidade](04-matriz-de-rastreabilidade.md) | Requisito → caso → procedimento → script → resultado |
| [5. Relatório de execução](05-relatorio-de-execucao.md) | Como obter o relatório, resultados, totais e falhas encontradas |
| [6. Tarefas do Kanban](06-tarefas-kanban.md) | Tarefas da atividade para o quadro do projeto |
| [Scripts Playwright](../../e2e/) | Código dos testes e instruções de execução ([README](../../e2e/README.md)) |

## Resumo

| Suíte | Funcionalidade | História | Casos |
|---|---|---|---|
| ST01 | Autenticação | HU02 | CT01 a CT05 |
| ST02 | Registrar demanda | HU04 | CT06 a CT12 |
| ST03 | Acompanhar minhas demandas | HU05 | CT13, CT14 |
| ST04 | Análise e decisão de demandas | HU06, HU07 | CT15 a CT21, CT25 |
| ST05 | Portal público e formulário público | HU01, HU04 | CT22 a CT24, CT28 |
| ST06 | Perfil e relatórios | HU03, HU10 | CT26, CT27 |

Os testes rodam automaticamente no job `e2e` do GitHub Actions, contra a aplicação real em Docker. O relatório HTML fica no artefato `relatorio-testes-e2e` de cada execução.
