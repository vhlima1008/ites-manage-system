# Dívidas Técnicas

**Projeto:** Portal e Sistema de Gestão da ITES  
**Revisado em:** 20/12/2026
**Fonte:** documentação versionada, EX02 de 16/12/2026 e [validação pós-auditoria](../PROJECT_AUDIT.md#acompanhamento-das-correções).

Esta página registra dívidas técnicas identificadas no estado atual do repositório. A classificação de intencionalidade é baseada nas evidências disponíveis; quando elas não permitem concluir se a equipe aceitou conscientemente a dívida, isso é indicado para confirmação. “Tratada parcialmente” significa que houve uma ação comprovada, mas ainda resta trabalho.

> **Publicação:** a Wiki do GitHub está desativada neste repositório. Este arquivo (`docs/technical-debt.md`) é a página versionada e pode ser copiado para a Wiki caso ela seja habilitada. Os links das tarefas Kanban devem ser preenchidos pela pessoa responsável pelo quadro após a criação das Issues; não há links de tarefas inventados nesta lista.

## Dívidas pendentes

| ID | Dívida e evidência | Tipo | Intencionalidade | Situação | Tarefa Kanban |
|---|---|---|---|---|---|
| DT-04 | O modelo de banco acadêmico (`database/coursework/`) é independente do schema operacional, aplicado pelo Flyway; as diferenças foram mapeadas na auditoria. O diagrama acadêmico representa apenas 12 tabelas, e o [modelo operacional](database/operational-model.md) registra 36 tabelas de domínio. O alinhamento de regras entre as duas entregas ainda é parcial. Evidência: [documentação técnica do banco](database/technical.md). | Banco de dados, modelagem e documentação | **Intencional**, a separação dos modelos está documentada; a reconciliação continua pendente. | **Tratada parcialmente** | Não verificado no GitHub remoto |
| DT-05 | O perfil de produção aceita identidades distintas de migração e runtime e passou por smoke local. Falta aplicar a separação no ambiente real. Evidência: [documentação técnica do banco](database/technical.md#administração-permissões-e-integridade--apd3) e [estado de implementação](IMPLEMENTATION_STATUS.md#limitações-e-riscos-conhecidos). | Banco de dados e arquitetura | **A confirmar com a equipe**; a pendência está documentada, mas não há registro da decisão que a aceitou. | **Tratada parcialmente** | Não verificado no GitHub remoto |
| DT-06 | O editor principal ainda não gerencia todas as páginas institucionais e operacionais: páginas de autenticação e operação permanecem em rotas React próprias, e o painel de indicadores usa representação separada. Evidência: [gestão de páginas](architecture/unified-pages.md#fronteiras-ainda-existentes). | Arquitetura e requisitos | **Intencional**, a migração gradual por área está documentada; a integração restante não foi concluída. | **Pendente** | Não verificado no GitHub remoto |
| DT-07 | Não há evidência de implantação em VPS/Dokploy nem de validação de domínio, TLS, backups e restauração no ambiente real. Evidência: [guia de implantação](deployment.md). | Implantação e operação | **A confirmar com a equipe**; a ausência de implantação está documentada, sem justificativa explícita para o adiamento. | **Pendente** | Não verificado no GitHub remoto |
| DT-08 | O workflow exige Playwright no job agregado. Falta tornar o check obrigatório no GitHub. Evidência: [estado de implementação](IMPLEMENTATION_STATUS.md#limitações-e-riscos-conhecidos). | Processo e configuração de CI | **A confirmar com a equipe**; a configuração pendente está documentada, mas sua aceitação não está registrada. | **Tratada parcialmente** | Não verificado no GitHub remoto |
| DT-09 | Os testes E2E cobrem seis fluxos principais, mas ainda faltam execuções de navegador documentadas para consulta de respostas, painel e impressão/exportação em PDF. Evidência: [próximos passos](IMPLEMENTATION_STATUS.md#próximos-passos) e [relatório E2E](testes/05-relatorio-de-execucao.md). | Testes | **Intencional**, registrado como próximo passo de validação. | **Pendente** | Não verificado no GitHub remoto |
| DT-10 | Parte do conteúdo de notícias, eventos, biblioteca e publicações continua estática, sem gestão pelo editor de páginas. Evidência: [auditoria da arquitetura](architecture/audit.md#limites-e-riscos-conhecidos). | Requisitos, arquitetura e código | **A confirmar com a equipe**; a limitação é conhecida, mas não há decisão registrada sobre o escopo dinâmico desse conteúdo. | **Pendente** | Não verificado no GitHub remoto |
| DT-12 | A tela baixa o relatório individual em PDF, gerado no cliente. A geração automática no servidor e o envio de anexos ainda dependem de definição. Evidência: [estado de implementação](IMPLEMENTATION_STATUS.md#limitações-e-riscos-conhecidos). | Código | **A confirmar com a equipe**; a limitação está documentada, sem decisão registrada sobre a geração no servidor. | **Tratada parcialmente** | Não verificado no GitHub remoto |

## Dívida tratada ou reduzida

| ID | Dívida e tratamento comprovado | Tipo | Intencionalidade | Situação | Tarefa Kanban |
|---|---|---|---|---|---|
| DT-01 | V28 atribui leitura, classificação e decisão ao Gestor de demandas. CT21 passou na execução local pós-auditoria. | Requisitos, autorização e código | **Não intencional**, descoberta durante os testes E2E; confirmar a matriz de permissões esperada com a equipe. | **Tratada/Paga** | Não verificado no GitHub remoto |
| DT-02 | A consulta da fila tipa o parâmetro de situação ausente. CT25 passou na execução local pós-auditoria. | Código e testes | **Não intencional**, descoberta durante os testes E2E. | **Tratada/Paga** | Não verificado no GitHub remoto |
| DT-03 | Descrição e condição recebem validação por campo, com mensagens associadas aos controles. CT09 e CT12 passaram na execução local pós-auditoria. | Requisitos, usabilidade e código | **Não intencional**, registrada após a execução dos testes. | **Tratada/Paga** | Não verificado no GitHub remoto |
| DT-11 | A especificação e automação de testes E2E para autenticação, registro e acompanhamento de demandas, análise/decisão e portal público foram adicionadas: há 28 casos documentados, scripts Playwright e integração no GitHub Actions. A EX02 histórica executou 25 casos; 23 passaram e 2 reprovaram, revelando as DT-01 e DT-02. Em 20/12/2026, a execução atual passou 28/28 casos, incluindo o formulário público CT28 e a regressão dos CT21/CT25. Portanto, a dívida de ausência de testes foi **reduzida**, mas a cobertura ainda não abrange todos os fluxos. Evidências: [casos de teste](testes/02-casos-de-teste.md), [relatório](testes/05-relatorio-de-execucao.md), [scripts E2E](../e2e/) e [workflow de CI](../.github/workflows/ci.yml). | Testes e documentação | **Não intencional**, tratada após a identificação da lacuna de testes. | **Tratada parcialmente** | Não verificado no GitHub remoto |

## Critérios para atualizar esta página

- Mude a situação para **Tratada/Paga** somente quando houver evidência verificável, como commit, pull request, teste aprovado ou configuração confirmada.
- Se a solução reduzir, mas não eliminar, a dívida, mantenha **Tratada parcialmente** e descreva o que falta.
- Atualize a coluna **Tarefa Kanban** com o link direto da Issue/cartão assim que a Pessoa B criá-lo.
- Registre novas dívidas encontradas durante revisão, testes ou manutenção; não marque a intencionalidade como confirmada sem evidência ou validação com a equipe.
