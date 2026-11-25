# Instruções e skills locais

Este diretório orienta agentes que trabalham na plataforma ITES: o portal institucional e o sistema de gestão de demandas da Incubadora Tecnológica de Economia Solidária do IFRJ Campus Niterói.

## Documentos locais

- [AGENTS.md](AGENTS.md): domínio, arquitetura, segurança, skills, commits, logs e backlog.
- [DESIGN.md](DESIGN.md): identidade e experiência visual do portal, da gestão e do editor.
- [interface-review.md](interface-review.md): mapa de navegação e roteiro de inspeção visual.
- [Contexto Spring Boot](skills/spring-boot-architecture-guardian/references/local-context.md): resumo dos padrões observados no backend atual.

## Uso das skills

O responsável pelo projeto está atualizando as skills locais. Cada agente deve descobrir o catálogo atual em `skills/` no início da tarefa, ler o `SKILL.md` das skills relevantes e seguir também suas referências. Ao retomar uma tarefa, releia os arquivos: o conteúdo pode ter mudado.

| Tipo de trabalho | Skills locais a considerar |
|---|---|
| Java e Spring Boot | `java-conventions`, `spring-boot-server`, `spring-boot-architecture-guardian` e as skills focadas `spring-boot-*` pertinentes |
| Interface React | `shadcn`, `beui`, `vercel-react-best-practices`, `vercel-optimize`, `web-design-guidelines`, `vercel-composition-patterns` e `vercel-react-view-transitions` conforme o pedido |
| Revisão e refatoração | [architecture-aware-code-review-refactoring](skills/architecture-aware-code-review-refactoring/SKILL.md), composta com skills de stack pertinentes |
| Histórico e organização de commits | [git-commit-history-analysis](skills/git-commit-history-analysis/SKILL.md) e `conventional-commit` |
| Requisitos e arquitetura por especificação | `sdd4j` e o adaptador de arquitetura somente quando a tarefa solicitar ou o projeto declarar essa abordagem |
| Documentação e escrita | `writing-guidelines` quando a tarefa envolver redação substancial |
| Diagramas | `mermaid`, `diagrams` ou `drawio`, de acordo com o formato solicitado |
| Outras stacks | `microprofile-server`, `quarkus-jnosql`, `migrate-to-bce` e outras somente se a tarefa afetar essas tecnologias |

Essa lista é um mapa inicial, não uma cópia do catálogo. Consulte os diretórios e os gatilhos das skills para encontrar atualizações e referências novas. Não aplique recomendações de Next.js, JPA, Quarkus, MicroProfile ou outra tecnologia quando o código e a tarefa não as utilizarem.

Skills devem ser compostas conforme a necessidade; não é preciso carregar todas em toda tarefa. Quando houver conflito, prevalecem as instruções superiores, o pedido do usuário e a arquitetura atual do projeto.

## Registro do trabalho

- [Logs](logs/README.md): registro de tarefas concluídas, verificações e assunto do commit.
- [Backlog](backlog/README.md): itens identificados nas categorias `fix`, `feat` e `docs`, com status `pending` ou `finished`.

Cada alteração deve ser commitada em uma unidade coesa. Em workspace compartilhado, faça stage apenas dos arquivos da própria tarefa.
