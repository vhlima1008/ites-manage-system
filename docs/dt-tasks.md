# Convenção dos cartões de dívida técnica

**Projeto:** Portal e Sistema de Gestão da ITES  
**Quadro:** GitHub Projects **Dívidas Técnicas — ITES**  
**Página de referência (Wiki):** [Dívidas Técnicas](technical-debt.md)

Este documento define como cada dívida técnica vira uma Issue e um cartão no quadro Kanban, e como Issue e Wiki ficam vinculadas.

## 1. Uma Issue por dívida

- A convenção prevê uma Issue por linha de `docs/technical-debt.md`. A existência e o vínculo de Issues/Projects não foram confirmados no ambiente local; os rótulos “Backlog/Pendente” abaixo são o fluxo proposto no documento, não evidência de cartões remotos ativos.
- As Issues são abertas com o modelo **Dívida técnica** (`.github/ISSUE_TEMPLATE/divida-tecnica.yml`).
- Título: `[DT-XX] Verbo no infinitivo + objeto`, por exemplo `[DT-05] Separar credenciais de migração e runtime`.
- O corpo informa ID, tipo, intencionalidade, situação, evidência, critérios para considerar a dívida paga e o link para a Wiki.

## 2. Rótulos

Toda Issue recebe `divida-tecnica` e um ou mais rótulos de tipo:

| Rótulo | Uso |
|---|---|
| `DT-código` | Defeito, limitação ou atalho no código da aplicação |
| `DT-testes` | Falta de testes, cobertura ou execução documentada |
| `DT-banco` | Modelagem, migrações, papéis e permissões do banco |
| `DT-documentação` | Documentação ausente, desatualizada ou divergente |
| `DT-infraestrutura` | Implantação, domínio, TLS, backups e operação |
| `DT-processo` | Processo de equipe, CI e configurações do GitHub |

## 3. Colunas do quadro

| Coluna | Quando usar | Estado da Issue |
|---|---|---|
| **Backlog/Pendente** | Dívida registrada, ainda não iniciada | Aberta |
| **Em andamento** | Alguém está trabalhando nela (há responsável e branch ou PR) | Aberta |
| **Tratada/Paga** | Todos os critérios atendidos e comprovados por evidência (commit, PR, teste aprovado ou configuração confirmada) | Fechada como *completed* |

Uma dívida **tratada parcialmente** vai para Tratada/Paga apenas quando o trabalho restante já estiver registrado em outra Issue, como a DT-11, cujo restante segue na DT-09. Caso contrário, permanece em Em andamento.

## 4. Vínculo com a Wiki

- A Wiki do GitHub está desativada; `docs/technical-debt.md` é a página versionada. Se a Wiki for habilitada, copie a página para lá e use o link da Wiki nas Issues.
- Cada Issue tem o link da página de Dívidas Técnicas na seção **Vínculos**.
- A coluna **Tarefa Kanban** da página tem o link para a Issue correspondente (`[#N](url)`).
- Ao mover um cartão, atualize também a coluna **Situação** da página no mesmo PR que resolve a dívida.
- PRs que tratam uma dívida usam `Closes #N` na descrição.

## 5. Relação das Issues

| ID | Título da Issue | Rótulos | Coluna inicial |
|---|---|---|---|
| DT-01 | Corrigir permissões do papel Gestor de demandas | DT-código, DT-testes | Tratada/Paga (código corrigido; Issue remota não verificada) |
| DT-02 | Corrigir erro 500 na fila de demandas sem filtro | DT-código, DT-testes | Tratada/Paga (código corrigido; Issue remota não verificada) |
| DT-03 | Indicar o campo inválido em entradas compostas só por espaços | DT-código | Backlog/Pendente |
| DT-04 | Reconciliar modelo acadêmico e schema operacional | DT-banco, DT-documentação | Backlog/Pendente |
| DT-05 | Separar credenciais de migração e runtime | DT-banco, DT-infraestrutura | Backlog/Pendente |
| DT-06 | Completar integração das páginas no editor | DT-código | Backlog/Pendente |
| DT-07 | Configurar implantação, domínio, TLS e backups | DT-infraestrutura, DT-documentação | Backlog/Pendente |
| DT-08 | Configurar proteção da branch e validações obrigatórias | DT-processo | Backlog/Pendente |
| DT-09 | Ampliar testes E2E e acessibilidade | DT-testes | Backlog/Pendente |
| DT-10 | Transformar conteúdo institucional estático em conteúdo versionado | DT-código, DT-documentação | Backlog/Pendente |
| DT-11 | Especificar e automatizar testes E2E dos fluxos principais | DT-testes, DT-documentação | Tratada/Paga (fechada) |
| DT-12 | Automatizar a geração de PDF | DT-código | Backlog/Pendente |

Os textos completos estão em [`docs/dt-issues/`](dt-issues/).

## 6. Criação automatizada

O script `docs/dt-issues/criar-quadro.sh` cria os rótulos, as Issues e o quadro, configura as três colunas, posiciona cada cartão, fecha as dívidas tratadas e preenche a coluna **Tarefa Kanban** de `docs/technical-debt.md`.

```bash
gh auth login
gh auth refresh -s project
DRY_RUN=1 bash docs/dt-issues/criar-quadro.sh   # conferir antes
bash docs/dt-issues/criar-quadro.sh
git add docs/technical-debt.md
git commit -m "docs: vincula issues das dívidas técnicas"
```

O script não duplica Issues se for executado novamente. Para colocar cartões em **Em andamento**, use `EM_ANDAMENTO="DT-01 DT-02"`.
