Página da atividade de testes de software do Portal e Sistema de Gestão da ITES: **6 funcionalidades**, **28 casos de teste**, automação com **Playwright** (testes de sistema / E2E) e execução no GitHub Actions contra a aplicação real.

## Artefatos

| Artefato | Link |
|---|---|
| Requisitos e critérios de aceitação selecionados | [01-requisitos-selecionados.md](https://github.com/kauafiuza/Website-e-Sistema-de-gestao-da-ITES/blob/main/docs/testes/01-requisitos-selecionados.md) |
| Casos de teste (classes de equivalência e valor-limite) | [02-casos-de-teste.md](https://github.com/kauafiuza/Website-e-Sistema-de-gestao-da-ITES/blob/main/docs/testes/02-casos-de-teste.md) |
| Suítes e procedimentos de teste | [03-suites-e-procedimentos.md](https://github.com/kauafiuza/Website-e-Sistema-de-gestao-da-ITES/blob/main/docs/testes/03-suites-e-procedimentos.md) |
| Matriz de rastreabilidade | [04-matriz-de-rastreabilidade.md](https://github.com/kauafiuza/Website-e-Sistema-de-gestao-da-ITES/blob/main/docs/testes/04-matriz-de-rastreabilidade.md) |
| Relatório de execução e falhas encontradas | [05-relatorio-de-execucao.md](https://github.com/kauafiuza/Website-e-Sistema-de-gestao-da-ITES/blob/main/docs/testes/05-relatorio-de-execucao.md) |
| Tarefas do Kanban | [06-tarefas-kanban.md](https://github.com/kauafiuza/Website-e-Sistema-de-gestao-da-ITES/blob/main/docs/testes/06-tarefas-kanban.md) |
| Scripts Playwright e instruções de execução | [pasta e2e](https://github.com/kauafiuza/Website-e-Sistema-de-gestao-da-ITES/tree/main/e2e) |
| Relatórios das execuções (artefato `relatorio-testes-e2e`) | [GitHub Actions — CI](https://github.com/kauafiuza/Website-e-Sistema-de-gestao-da-ITES/actions/workflows/ci.yml) |

## Suítes de teste

| Suíte | Funcionalidade | História | Casos | Script |
|---|---|---|---|---|
| ST01 | Autenticação | HU02 | CT01 a CT05 | [st01-autenticacao.spec.ts](https://github.com/kauafiuza/Website-e-Sistema-de-gestao-da-ITES/blob/main/e2e/tests/st01-autenticacao.spec.ts) |
| ST02 | Registrar demanda | HU04 | CT06 a CT12 | [st02-registrar-demanda.spec.ts](https://github.com/kauafiuza/Website-e-Sistema-de-gestao-da-ITES/blob/main/e2e/tests/st02-registrar-demanda.spec.ts) |
| ST03 | Acompanhar minhas demandas | HU05 | CT13, CT14 | [st03-acompanhar-demandas.spec.ts](https://github.com/kauafiuza/Website-e-Sistema-de-gestao-da-ITES/blob/main/e2e/tests/st03-acompanhar-demandas.spec.ts) |
| ST04 | Análise e decisão de demandas | HU06, HU07 | CT15 a CT21, CT25 | [st04-decidir-demanda.spec.ts](https://github.com/kauafiuza/Website-e-Sistema-de-gestao-da-ITES/blob/main/e2e/tests/st04-decidir-demanda.spec.ts) |
| ST05 | Portal público e formulário de demanda | HU01, HU04 | CT22 a CT24, CT28 |
| ST06 | Perfil e relatórios | HU03, HU10 | CT26, CT27 | [st05-portal-publico.spec.ts](https://github.com/kauafiuza/Website-e-Sistema-de-gestao-da-ITES/blob/main/e2e/tests/st05-portal-publico.spec.ts) |

## Como ver as evidências

1. Abra a aba **Actions** do repositório e escolha a execução mais recente do **CI**.
2. No job **e2e**, o *Summary* mostra a tabela de casos aprovados e reprovados.
3. No job **e2e**, abra a etapa *Publicar relatório de testes*: no fim do log há o link para baixar `relatorio-testes-e2e`. Descompacte e abra `playwright-report/index.html`.

## Resultado das execuções

- **EX01** ([execução 49797981177](https://github.com/kauafiuza/Website-e-Sistema-de-gestao-da-ITES/actions/runs/49797981177)): 19 aprovados, 2 reprovados e 3 não executados. A análise levou ao ajuste dos testes e à criação do CT25.
- **EX02** ([CI do commit 253cd9a](https://github.com/kauafiuza/Website-e-Sistema-de-gestao-da-ITES/commit/253cd9a3bb846792f77f84ae5ef971dad4d6cda8)): **23 aprovados e 2 reprovados** (CT21 e CT25).

Os 2 reprovados são falhas reais do sistema:

- **F01 — O papel "Gestor de demandas" não tem permissões (CT21).** A API responde 403 para quem tem esse papel, porque a migração `V23__ites_domain.sql` não associa permissões a ele.
- **F02 — A fila de demandas sem filtro devolve erro 500 (CT25).** A tela "Gestão de demandas" abre com o filtro "Todas" e mostra "Você não tem permissão…" até para o administrador. A causa é a consulta `(? IS NULL OR d.status=?)` com parâmetro nulo no PostgreSQL.

Detalhes, evidências e correções sugeridas no [relatório de execução](https://github.com/kauafiuza/Website-e-Sistema-de-gestao-da-ITES/blob/main/docs/testes/05-relatorio-de-execucao.md).
