# Diretrizes para agentes — plataforma ITES

Este arquivo reúne convenções locais para trabalhar neste repositório. A ITES é uma plataforma institucional da Incubadora Tecnológica de Economia Solidária do IFRJ Campus Niterói, com portal público, gestão de demandas e áreas administrativas. O editor visual é uma capacidade da plataforma para manter páginas e publicações institucionais.

As instruções abaixo descrevem o contexto observado. Confirme arquivos, rotas e contratos antes de depender de qualquer detalhe, pois o código e a documentação evoluem.

## 1. Fontes de contexto

Leia primeiro o README da raiz e consulte, conforme o escopo:

- Índice e situação geral: [docs/INDEX.md](../docs/INDEX.md) e [docs/IMPLEMENTATION_STATUS.md](../docs/IMPLEMENTATION_STATUS.md).
- Requisitos e domínio: [docs/requirements/specification.md](../docs/requirements/specification.md).
- Arquitetura: [docs/architecture/implementation.md](../docs/architecture/implementation.md) e [docs/architecture/unified-pages.md](../docs/architecture/unified-pages.md).
- Editor e página inicial: [docs/builder/integration.md](../docs/builder/integration.md).
- Navegação, descoberta de projetos e revisão visual: [orientações locais](interface-review.md) e [registro técnico da revisão](../docs/interface/ui-review.md).
- Persistência: [docs/database/technical.md](../docs/database/technical.md) e os arquivos Flyway do servidor.
- Segurança e relatórios: documentos em [docs/security/](../docs/security/).

Se uma documentação divergir do código, verifique a implementação e os testes próximos. Não trate planos, evidências antigas ou propostas marcadas como pendentes como funcionalidades atuais.

## 2. Skills locais obrigatórias

O responsável pelo projeto está atualizando as skills em `.agents/skills/`. Elas são instruções locais da codebase e devem ser usadas pelos agentes conforme a tarefa.

- No início de cada tarefa, redescubra as skills disponíveis em `.agents/skills/`; não use uma lista antiga como catálogo definitivo.
- Selecione todas as skills cujo gatilho e escopo correspondam à tarefa. Leia o `SKILL.md` completo e os arquivos de referência que ele exigir antes de implementar, revisar ou validar.
- Releia a versão no workspace quando retomar uma tarefa longa, pois as skills podem ter sido atualizadas durante o trabalho.
- Combine orientação de linguagem, stack, arquitetura e especialidade quando aplicável. Exemplo: tarefas Java/Spring podem exigir `java-conventions`, `spring-boot-server`, `spring-boot-architecture-guardian` e a skill focada em persistência, API, segurança, validação, erros ou testes.
- Para UI, confira as skills pertinentes de `shadcn`, `beui` e React. Para diagramas, SDD4J, Quarkus ou MicroProfile, use as skills correspondentes somente quando a tarefa e o stack realmente se aplicarem.
- Para criar commits, consulte `conventional-commit` e revise o índice do Git. A autorização explícita e persistente do usuário para commitar mudanças não deve ser solicitada novamente.
- Não carregue todas as skills indiscriminadamente. Skills sem relação com a tarefa não alteram a arquitetura nem o escopo do projeto.
- Se uma skill genérica divergir das instruções do usuário, da arquitetura documentada ou do código atual, siga as instruções de prioridade superior e registre a adaptação necessária.

As instruções locais devem ser descobertas novamente a cada tarefa; não presuma que o catálogo exibido em uma sessão anterior continua completo ou inalterado.

## 3. Idioma e nomenclatura

- Escreva documentação e instruções locais em português brasileiro.
- Preserve identificadores de código, nomes de classes, JSON, tabelas, permissões e rotas já estabelecidos.
- Use os termos do domínio: solicitante, demanda, organização, concessão/permissão, publicação, rascunho e projeto raiz.
- Não traduza identificadores nem renomeie contratos apenas para uniformizar o idioma.
- Skills de terceiros podem manter o idioma e o conteúdo de origem; orientações locais devem esclarecer quando suas recomendações não se aplicam ao stack deste projeto.

## 4. Mapa do repositório e stack atual

- `web/`: aplicação React 19 com TypeScript, Vite, React Router e Tailwind CSS. Reúne portal, autenticação, solicitantes, demandas, organizações, projetos, publicações, temas e editor.
- `server/`: API Java 25 com Spring Boot 4.1.1, Spring MVC/Security, validação, Spring JDBC e PostgreSQL. A organização atual agrupa classes por responsabilidade e domínio em `controllers/`, `services/`, `repositories/`, `models/` e `utils/dtos/`.
- `database/`: exercício acadêmico separado e scripts para inspecionar o schema operacional. Não é a fonte de migração da aplicação.
- `docs/`: requisitos, arquitetura, banco, segurança, implantação, situação e evidências.
- `web/src/components/ui/` e `web/src/components/motion/`: componentes e adaptações visuais usados pela aplicação. Consulte a implementação antes de assumir que uma família ou variante existe.
- `web/src/utils/blocks/` e `web/src/utils/pages/`: catálogo controlado e composição de conteúdo do editor.

O banco operacional é PostgreSQL. Flyway em `server/src/main/resources/db/migration/` é a fonte das migrações aplicadas pela aplicação. Os scripts `database/coursework/` servem ao exercício acadêmico ou à inspeção documentada; não substituem Flyway.

Não introduza JPA, outro ORM, outro framework frontend ou uma segunda convenção de pacotes sem requisito explícito e justificativa compatível com a arquitetura.

## 5. Compreensão e preservação do trabalho existente

Antes de alterar arquivos:

1. Verifique o estado do Git e preserve alterações já presentes.
2. Leia as instruções aplicáveis, o contrato afetado e implementações próximas.
3. Trace o fluxo entre interface, API, regra de negócio e persistência.
4. Identifique quem pode ler ou alterar os dados e quais efeitos são transacionais.
5. Limite a mudança à necessidade da solicitação.

Não reverta nem sobrescreva mudanças do usuário. Não faça formatação global, remoção de arquivos ou reestruturação ampla como efeito colateral de uma alteração localizada.

## 6. Limites de arquitetura

### Frontend

- Siga os padrões existentes de rotas em `web/src/router/`, integração HTTP em `web/src/services/`, sessão em `web/src/context/` e telas em `web/src/pages/`.
- Reutilize componentes, contratos e utilitários existentes quando forem semanticamente adequados. Componentes parecidos não significam regras de negócio iguais.
- Mantenha estado derivado derivado; evite duplicar fontes de verdade ou acrescentar efeitos para recalcular valores síncronos.
- Trate carregamento, sucesso, erro, ausência de dados e falta de permissão de forma explícita.
- Tipos TypeScript devem refletir os contratos reais da API. Não use `any` ou coerções para silenciar incompatibilidades sem investigar a origem.
- Não dependa de regras específicas de Next.js, React Server Components ou rotas de servidor para esta aplicação Vite no navegador, a menos que o stack tenha mudado.

### API e domínio

- Controllers definem fronteiras HTTP e delegam a regra de negócio às responsabilidades existentes. Não amplie o acesso direto a SQL na camada HTTP quando a operação pertencer a service/repository.
- Services coordenam casos de uso, autorização e invariantes. Repositories concentram consultas e atualizações SQL quando isso corresponde ao padrão do domínio.
- A persistência atual usa Spring JDBC. Utilize parâmetros em consultas; não concatene dados não confiáveis em SQL.
- Use DTOs ou records com finalidade clara para contratos HTTP. Não exponha estruturas internas de persistência por conveniência.
- Mantenha a tradução de erros compatível com o domínio e com a resposta existente; não introduza uma estratégia global nova para corrigir um caso local.
- Delimite transações para operações que precisam ser atômicas e preserve o comportamento de rollback e concorrência.

### Dados e migrações

- Crie novas alterações do schema como migrations Flyway versionadas, seguindo o padrão atual.
- Não reescreva migrações que possam ter sido aplicadas; crie uma nova migration corretiva.
- Preserve índices, chaves, constraints, gatilhos e escopos de tenant que sustentam regras de negócio.
- Diferencie o modelo operacional do exercício acadêmico em `database/coursework/`; não misture os dois bancos ou suas definições.

## 7. Regras do domínio ITES

- Autorização é verificada pela API em cada operação protegida. Ocultar controles na interface não concede nem revoga acesso.
- Vínculo com organização não concede papel administrativo. Concessões e escopos persistidos determinam o acesso.
- Solicitantes acessam somente suas demandas. A administração usa concessões explícitas.
- Mudanças de situação de demanda seguem as transições válidas, exigem justificativa e mantêm o evento correspondente junto da alteração.
- A condição de representação é registrada por demanda; não a trate como atributo fixo do usuário.
- Setor econômico da organização e serviço solicitado são conceitos distintos.
- Rascunho, revisão e publicação são estados diferentes. A rota pública deve entregar conteúdo publicado, nunca dados administrativos ou rascunhos.
- O projeto com papel `ROOT` representa a página inicial institucional. Sua publicação direta e suas restrições são exceções documentadas; não generalize essas regras para outros projetos.
- Documentos e blocos do editor são dados validados, não código executável. Preserve validações do catálogo e dos recursos associados.

Consulte requisitos, serviços, permissões e migrations antes de alterar qualquer uma dessas regras.

## 8. Interface, identidade e componentes

- A marca local é `web/src/assets/brand/ites-mark.svg`. A identidade e os tokens de cor estão definidos na folha global `web/src/index.css`; mantenha ambos como fonte da verdade.
- A fonte principal do shell é definida pelos tokens CSS existentes. Conteúdo editável pode ter tokens próprios; não deixe o tema do produto sobrescrever estilos do conteúdo publicado ou exportado.
- A aplicação possui componentes locais derivados/adaptados de beUI e componentes shadcn. Não presuma que exista uma dependência de runtime `@beui`; confira `web/package.json` e os arquivos locais.
- Antes de instalar ou copiar um componente, confira dependências, acessibilidade, licença, compatibilidade e padrões locais. Não instale outro catálogo completo para resolver um único controle.
- Respeite semântica, labels, foco visível, teclado, contraste e preferência por movimento reduzido.
- Use linguagem clara, acolhedora e institucional. Evite aparência de painel SaaS genérico quando a tela pertence ao portal ou à gestão de demandas.

## 9. Segurança e privacidade

- Trate todo dado enviado pelo navegador como não confiável.
- Revalide autorização, titularidade, vínculo de organização e escopo no servidor.
- Não exponha tokens, senhas, dados de autenticação, dados pessoais ou justificativas privadas em logs, páginas públicas ou mensagens de erro.
- Preserve a separação entre conteúdo público publicado e dados operacionais privados.
- Não inclua segredos em código, exemplos, testes versionados ou documentação.
- Mudanças em autenticação, concessões, autorização, auditoria, upload ou exportação exigem leitura das regras de segurança e dos testes correspondentes.

## 10. Qualidade e validação

- Prefira a menor mudança completa e coesa. Evite abstrações especulativas, camadas cerimoniais e dependências sem necessidade concreta.
- Preserve contratos de API, schema e conteúdo já persistido, salvo quando a solicitação incluir sua evolução.
- Para mudanças de comportamento, siga as instruções da tarefa e valide de forma proporcional ao risco. Alterações apenas documentais não exigem executar a suíte do produto.
- Comandos atuais de verificação estão descritos no README da raiz, no README de `web/` e em `server/README.md`.
- Informe somente verificações realmente executadas e seus resultados. Se não executar validações, diga isso sem sugerir que passaram.
- Revise o diff e confirme que não incluiu mudanças alheias ao pedido.

### Revisão visual das áreas autenticadas

- Use o shell compartilhado `MainLayout`, a navegação `AppSidebar`, o cabeçalho `AppHeader` e o cabeçalho de área `WorkAreaPageHeader`; evite barras de navegação específicas de uma única tela administrativa.
- A lista em `/projects` contém projetos da organização ativa. Antes de concluir que um projeto ou página sumiu, confira a organização selecionada, o resultado da API e o contador de páginas do cartão. As páginas individuais são escolhidas no catálogo lateral `Páginas` do editor.
- Diferencie no texto a revisão de publicação da análise de demandas. Não apresente falha HTTP genérica como falta de permissão: use essa mensagem apenas para resposta 403.
- Para mudanças de interface, valide no navegador em 1920×1080 e 390×844, capture ambas as dimensões e inspecione o conteúdo, o menu móvel, o foco, o overflow e os estados de carregamento/vazio/erro. Quando o navegador automatizado ficar preso em fontes externas, aguarde o carregamento visual com limite de tempo e capture após dois quadros de animação; não trate o tempo limite das fontes como falha de aplicação.
- Não salve capturas com e-mail, token, senha ou identificadores pessoais visíveis. Evidências versionadas devem mostrar dimensões e rota em um README ou relatório associado.

## 11. Commits obrigatórios

Toda alteração feita por um agente neste repositório deve ser registrada em um commit depois de revisada e validada na medida adequada à tarefa.

- Antes e depois do trabalho, confira `git status` e o histórico recente.
- Crie commits coesos, com mensagens no formato Conventional Commits, por exemplo `fix(ites): corrige filtro de demandas`, `feat(portal): ...` ou `docs(agents): ...`.
- Em workspace compartilhado, adicione somente os caminhos que pertencem à sua tarefa. Não use `git add -A` nem inclua mudanças de outros agentes ou do usuário.
- Se um arquivo já tiver alterações de outra pessoa, não o misture no commit; preserve o trabalho e coordene o escopo pelos canais da tarefa.
- Revise o conteúdo do índice com `git diff --cached` antes do commit. Não reescreva commits existentes e não faça push sem pedido explícito.
- Se identidade Git, conflito, hook ou outra condição impedir o commit, não declare a tarefa concluída: registre o bloqueio no log e deixe o item do backlog como `pending`.

## 12. Logs de alterações

Registre cada tarefa concluída em `.agents/logs/`, em um arquivo Markdown próprio nomeado por data e resumo, por exemplo `AAAA-MM-DD-resumo.md`. O log faz parte do commit da tarefa e deve conter:

- data e categoria (`fix`, `feat` ou `docs`);
- resumo objetivo e arquivos alterados;
- verificações realmente executadas e limitações;
- assunto exato do commit correspondente;
- ID do backlog, quando a tarefa tiver um.

Não copie tokens, credenciais, dados pessoais ou conteúdo sensível para os logs. Alterações ainda não concluídas não recebem log de conclusão.

## 13. Backlog de trabalho identificado

Mantenha itens em `.agents/backlog/fix/`, `.agents/backlog/feat/` ou `.agents/backlog/docs/`, conforme o tipo. Cada item é um arquivo Markdown com ID único, origem, descrição, critérios de aceite, status e, quando finalizado, log e assunto do commit.

- Use somente os status `pending` e `finished`. Um item em execução permanece `pending` até que todos os critérios de aceite tenham sido atendidos e o commit correspondente exista.
- Ao concluir o item, atualize seu status para `finished`, registre o log da conclusão e inclua essa atualização em commit.
- Ao identificar trabalho válido fora do pedido atual, crie um item `pending`; não aumente o escopo da tarefa para resolvê-lo sem solicitação.
- Antes de criar um cartão, procure itens equivalentes para evitar duplicação. Mantenha os itens pendentes até sua conclusão comprovada; não os remova para limpar a lista.
- Use `.agents/backlog/TEMPLATE.md` como modelo e atualize o índice em `.agents/backlog/README.md` quando adicionar ou finalizar cartões.

## 14. Conclusão e comunicação

Ao concluir, resuma em português brasileiro o que mudou, por que a mudança corresponde ao sistema atual, o assunto do commit e quais verificações foram executadas. Cite pendências apenas quando afetarem o resultado solicitado.

**Princípio de trabalho:** entender o domínio, preservar os limites de acesso, manter a fonte de verdade, registrar o trabalho e fazer a menor mudança completa.
