# Schema operacional V30

- **Data:** 27/11/2026
- **Categoria:** docs
- **Backlog:** DOCS-002
- **Commit:** `docs(database): valida schema operacional v30`

## Resumo

- Atualizou o percurso isolado de inspeção para aplicar as migrações oficiais V1–V30.
- Ampliou a validação para 36 tabelas, seis gatilhos, intake anônimo e índices/colunas de prefixo de rota.
- Acrescentou uma evidência atual do PostgreSQL 16, preservando e identificando como histórico o relatório anterior à V29/V30.
- Reconciliou os números e descrições entre o README do banco, índice, documentação técnica, requisitos e estado atual.
- Identificou no backlog que as áreas operacionais continuam internas e que apenas conteúdo público aprovado deve migrar para o editor.

## Arquivos e áreas

`database/coursework/product/`, `database/coursework/README.md`, `docs/database/`, `docs/INDEX.md`, `docs/requirements/specification.md`, `.agents/backlog/feat/FEAT-001-integrar-paginas-ao-editor.md` e este log.

## Verificações

- `database/coursework/run_product.sql` em `postgres:16-alpine`, com o repositório montado somente para leitura: V1–V30, 36 tabelas e 17 permissões; todas as validações, incluindo intake anônimo e 11 consultas, passaram.
- `git diff --check`: aprovado.

## Limitações

- A evidência acadêmica permanece separada do schema Flyway. A exceção acadêmica de catálogos menores que 20 ainda depende de aceite do orientador.
- O diagrama completo do schema operacional não foi criado; o diagrama existente está identificado como modelo acadêmico.
