# DOCS-003 — Criar skill de revisão arquitetural e refatoração

- **Tipo:** docs
- **Status:** finished
- **Criado em:** 2026-11-25
- **Origem:** solicitação do usuário

## Contexto

Os agentes precisam revisar a arquitetura de uma codebase e propor melhorias legíveis sem converter uma análise em refatoração não aprovada.

## Escopo

Criar uma skill que distingue convenções documentadas, padrões recorrentes, legado, exceções e incerteza; apresenta um relatório de revisão em pt-BR; e mantém a implementação atrás da aprovação do desenvolvedor e da estratégia escolhida.

## Critérios de aceite

- [x] A análise é evidência-first e não altera código.
- [x] O relatório e o roadmap usam a estrutura solicitada pelo usuário.
- [x] A implementação requer aprovação explícita e checkpoints de validação.
- [x] A skill é descoberta pelo catálogo local.

## Conclusão

- **Log:** `.agents/logs/2026-11-25-skill-revisao-arquitetural.md`.
- **Commit:** `docs(skills): adiciona skills de revisão e commits`.
- **Verificações:** validador local de skills executado; links relativos conferidos.
