# DOCS-001 — Documentar commits, logs e backlog dos agentes

- **Tipo:** docs
- **Status:** finished
- **Criado em:** 2026-11-25
- **Origem:** solicitação do usuário

## Contexto

Os agentes precisavam de um fluxo comum para registrar alterações, manter um backlog tipado e commitar o trabalho realizado.

## Escopo

Documentar as regras em `.agents/AGENTS.md`, criar índices e modelos para `.agents/logs/` e `.agents/backlog/`, e semear itens pendentes respaldados pela documentação vigente.

## Critérios de aceite

- [x] Todo trabalho concluído exige commit coeso e stage seletivo.
- [x] Cada tarefa concluída recebe log em `.agents/logs/`.
- [x] O backlog usa as categorias `fix`, `feat` e `docs` e os status `pending` e `finished`.
- [x] Itens documentados como pendentes foram semeados com origem e critérios de aceite.
- [x] O uso das skills locais atualizadas foi definido e comunicado às tarefas ativas do projeto.

## Conclusão

- **Logs:** `.agents/logs/2026-11-25-documentacao-e-fluxo-dos-agentes.md` e `.agents/logs/2026-11-25-uso-das-skills-locais.md`.
- **Commits:** `docs(agents): documenta contexto e fluxo de trabalho`; `docs(agents): orienta uso das skills locais`.
- **Verificações:** links relativos conferidos; testes de aplicação não executados por ser uma tarefa documental.
