# DOCS-002 — Reconciliar modelo acadêmico e schema operacional

- **Tipo:** docs
- **Status:** finished
- **Criado em:** 2026-11-25
- **Origem:** limitações e próximos passos em `docs/IMPLEMENTATION_STATUS.md`; `docs/database/technical.md`

## Contexto

O coursework acadêmico e o banco operacional têm finalidades e definições distintas. A documentação atual registra que o diagrama e parte das evidências acadêmicas ainda precisam ser reconciliados com o schema operacional completo.

## Escopo

Revisar diagrama, dicionário, consultas, evidências e instruções para deixar explícitos o modelo acadêmico, o schema criado por Flyway e as diferenças semânticas entre eles. Não alterar o schema operacional para fazê-lo coincidir artificialmente com o exercício acadêmico.

## Critérios de aceite

- [x] O modelo acadêmico e o schema operacional estão identificados separadamente em todas as referências pertinentes.
- [x] O diagrama indica claramente qual modelo representa.
- [x] As evidências reproduzem versões e comandos verificáveis.
- [x] O índice da documentação e os READMEs apontam para as fontes corretas.

## Conclusão

- **Log:** `.agents/logs/2026-11-27-schema-operacional-v30.md`.
- **Commit:** `docs(database): valida schema operacional v30`.
- **Verificações:** `database/coursework/run_product.sql` aplicado em PostgreSQL 16 descartável, com V1–V30, 36 tabelas, seis gatilhos, intake anônimo e 11 consultas aprovados.
