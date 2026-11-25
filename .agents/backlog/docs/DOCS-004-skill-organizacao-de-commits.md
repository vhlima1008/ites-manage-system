# DOCS-004 — Criar skill de análise de histórico e commits

- **Tipo:** docs
- **Status:** finished
- **Criado em:** 2026-11-25
- **Origem:** solicitação do usuário

## Contexto

A organização de commits exige entender os padrões históricos e separar alterações completas sem incluir trabalho de outros agentes ou mudanças incompletas.

## Escopo

Criar uma skill que inspeciona histórico, estado staged/unstaged/untracked e stashes; monta grupos atômicos; verifica o índice; cria commits apenas para grupos seguros; e informa o estado final e exclusões.

## Critérios de aceite

- [x] Convenções são inferidas do histórico antes de novos commits.
- [x] Mudanças incompletas e incertas permanecem intactas e fora dos commits.
- [x] Stage é seletivo; operações destrutivas, reescrita de histórico e push são proibidos.
- [x] A skill integra a política local de logs/backlog e consta no índice.

## Conclusão

- **Log:** `.agents/logs/2026-11-25-skill-organizacao-de-commits.md`.
- **Commit:** `docs(skills): adiciona skills de revisão e commits`.
- **Verificações:** validador local de skills executado; links relativos conferidos.
