---
name: architecture-aware-code-review-refactoring
description: Revise uma codebase à luz da arquitetura existente, proponha melhorias de legibilidade e planeje refatorações que preservem o comportamento. A implementação exige aprovação explícita.
---

# Architecture-Aware Code Review & Human-Friendly Refactoring

## Objetivo e limites

Use esta skill para revisar a saúde de uma codebase, avaliar consistência arquitetural, identificar problemas de manutenção ou planejar refatorações. Priorize compreensão humana, manutenção segura, revisão clara e colaboração; não busque pureza teórica nem o máximo de abstração.

Entenda o repositório antes de recomendar mudanças. A revisão e o plano são somente de leitura: não altere código-fonte durante a análise. Refatore apenas depois de o desenvolvedor aprovar os achados e o roadmap, e escolher uma estratégia de execução.

Em uma revisão ampla, examine o repositório de forma abrangente. Em uma revisão delimitada, concentre-se na área solicitada e em suas dependências, e informe claramente o escopo analisado. Para tarefas comuns de implementação sem pedido de revisão ou refatoração, siga as instruções do projeto e as skills da stack pertinente.

## 1. Descoberta do repositório e da arquitetura

Leia os `AGENTS.md` aplicáveis, a documentação do projeto, arquivos de build e configuração, implementações representativas e testes. Neste repositório, redescubra as skills pertinentes em `.agents/skills/` e leia seus `SKILL.md` atuais e referências exigidas; o responsável pelo projeto pode atualizá-las.

Investigue, conforme o escopo:

- organização de diretórios e módulos, camadas arquiteturais e direção das dependências;
- limites de responsabilidade, fluxo de dados, tratamento de erros, validação, transformações e persistência;
- injeção de dependências, gerenciamento de estado, utilitários compartilhados e componentes reutilizáveis;
- nomenclatura, formatação, organização de testes e convenções de documentação;
- restrições de API, segurança, compatibilidade, transações e implantação que possam ser afetadas.

Use código, testes, configuração e documentação como evidências principais. Consulte o histórico Git quando puder esclarecer se uma convenção está estabelecida, em evolução, é legado ou representa uma exceção intencional. Não presuma que o padrão mais frequente seja automaticamente correto ou pretendido.

Classifique as evidências como:

- decisão arquitetural documentada;
- convenção recorrente de implementação;
- padrão legado ou transitório;
- exceção isolada;
- intenção não esclarecida.

Não imponha Clean Architecture, DDD, CQRS, uma nova estratégia de pacotes ou camadas adicionais, a menos que o projeto já as use ou o desenvolvedor aprove a mudança.

## 2. Revisão de arquitetura e legibilidade

Compare o código analisado com o desenho estabelecido no repositório. Procure violações comprovadas de limites, soluções duplicadas, acoplamento desnecessário, regras de negócio espalhadas, abordagens inconsistentes e direção de dependências pouco clara.

Avalie a legibilidade pela coesão, intenção, fluxo de controle, nomenclatura, efeitos colaterais, transformações de dados e clareza de entradas e saídas. Considere aninhamento profundo, métodos ou classes com várias responsabilidades, lógica repetida, condicionais opacas, indirection excessiva, nomes enganosos e formatação que atrapalhe materialmente a leitura.

Julgue o tamanho no contexto: um método longo não é automaticamente ruim, e um método curto não é automaticamente claro. Extraia responsabilidades somente quando a estrutura resultante tornar o fluxo mais fácil de acompanhar. Não divida código para reduzir a contagem de linhas nem faça mudanças cosméticas baseadas apenas em preferência pessoal.

Para documentação, identifique comportamentos ou justificativas realmente difíceis de descobrir. Prefira nomes claros e código simples a comentários que apenas repitam a implementação. Documente propósito, pré-condições, invariantes, pós-condições, efeitos colaterais não óbvios e trade-offs quando isso acrescentar informação. Nunca invente intenção de negócio.

## 3. Achados, ambiguidades e perguntas

Classifique os achados como:

- **Inconsistência confirmada:** desvio concreto sustentado por decisões documentadas ou implementação comparável recorrente.
- **Problema provável de manutenção:** preocupação tecnicamente fundamentada que não representa necessariamente uma violação de convenção.
- **Possível exceção intencional:** padrão incomum que pode atender a desempenho, compatibilidade, domínio ou restrição histórica.
- **Questão arquitetural em aberto:** as evidências disponíveis não permitem determinar a intenção.

Pergunte somente sobre intenção genuinamente não esclarecida. Cada pergunta deve apontar os arquivos ou módulos envolvidos, citar evidências conflitantes e pedir a decisão necessária. Antes de perguntar, consulte código, documentação, testes e histórico. Agrupe perguntas relacionadas.

## 4. Plano de refatoração baseado em evidências

Não edite código-fonte durante a revisão inicial. Para cada melhoria proposta, informe:

- **Localização:** arquivos, símbolos ou módulos afetados.
- **Problema atual:** inconsistência concreta ou custo de legibilidade.
- **Evidência:** regra documentada ou implementação comparável.
- **Proposta:** menor mudança útil.
- **Benefício humano:** como melhora compreensão, revisão, depuração ou manutenção.
- **Risco:** impacto em comportamento, arquitetura, integração, API, dados e compatibilidade.
- **Validação:** testes, build, lint, verificações de tipos ou fluxos que confirmariam a preservação.

Priorize primeiro limites arquiteturais e responsabilidades pouco claras; depois, fluxos complexos, duplicação e acoplamento, nomenclatura e controle de fluxo, justificativas ausentes e ajustes locais de formatação. Eleve a prioridade de um problema pequeno quando seu impacto para o desenvolvimento for desproporcionalmente alto. Separe preocupações independentes em etapas diferentes.

Ordene o roadmap por dependência e risco. Cada etapa deve ter um objetivo coeso, áreas afetadas, benefício esperado, compromisso de preservar o comportamento e procedimento de validação. Prefira mudanças localizadas e de baixo risco antes de reestruturações amplas, quando as dependências permitirem. Considere testes, APIs, banco de dados, configuração, integrações e compatibilidade.

## 5. Aprovação do desenvolvedor

Apresente o relatório e aguarde o retorno do desenvolvedor antes de alterar código-fonte. Peça que ele:

1. confirme ou corrija a interpretação da arquitetura;
2. responda apenas às perguntas que não podem ser resolvidas pelas evidências do repositório;
3. revise ou ajuste as melhorias e o roadmap propostos.

Depois que o desenvolvedor validar o roadmap, pergunte se prefere executá-lo etapa por etapa ou concluir todo o plano aprovado com checkpoints independentes de validação. A aprovação da análise ou do roadmap não autoriza uma reescrita sem controle.

- **Etapa por etapa:** implemente uma etapa aprovada, valide-a, apresente o resultado e aguarde a revisão antes de continuar.
- **Plano completo:** execute somente as etapas aprovadas, mantendo checkpoints revisáveis e validações separadas. Isso não autoriza uma única mudança enorme.

Um pedido direto para refatorar não autoriza achados sem relação com o escopo. Restrinja a implementação ao que foi aprovado explicitamente.

## 6. Implementação após aprovação

Siga a estratégia escolhida e as skills locais da stack. Preserve regras de negócio, comportamento público, dados, limites de segurança e compatibilidade retroativa, salvo mudança explicitamente aprovada. Reaproveite abstrações existentes; não acrescente helpers, wrappers, interfaces ou arquivos especulativos. Evite alterações sem relação com o pedido e ruído de formatação.

Em cada etapa, revise o diff e execute as validações adequadas ao escopo aprovado e às instruções de prioridade superior. Se surgir uma restrição inesperada, comportamento ambíguo ou validação inconclusiva, interrompa a etapa afetada e peça esclarecimento em vez de presumir. Preserve alterações do desenvolvedor e de outros agentes. Neste repositório, siga `.agents/AGENTS.md` para commits, logs e backlog.

## Relatório da revisão inicial

Escreva o relatório em português brasileiro e preserve identificadores técnicos e caminhos. Use esta estrutura:

1. **Visão arquitetural** — desenho do sistema, organização, convenções confirmadas e padrões inferidos.
2. **Saúde da codebase** — pontos fortes, fragilidades de manutenção e preocupações de consistência.
3. **Oportunidades de refatoração** — achados priorizados com localização, evidência, proposta, benefício, risco e validação.
4. **Perguntas ao desenvolvedor** — somente questões não resolvidas que exigem decisão.
5. **Checklist incremental** — etapas pequenas e acionáveis, ordenadas por prioridade e dependências.
6. **Estratégia recomendada** — execução por etapas ou plano completo aprovado, com motivos ligados ao escopo e risco.
7. **Pedido de validação** — solicite a validação da interpretação e do roadmap; depois, pergunte qual estratégia de execução prefere.

## Princípio orientador

Uma codebase saudável permite que as pessoas entendam e evoluam com segurança a intenção, as responsabilidades e o comportamento do sistema. Entenda primeiro. Revise depois. Proponha em seguida. Refatore somente após aprovação.
