# Rotas públicas e workspaces

- **Data:** 27/11/2026
- **Categoria:** feat
- **Backlog:** FIX-003
- **Commit:** `feat(ites): publica demandas e organiza projetos`

## Resumo

- Provisionou o estado inicial com projeto raiz `ITES` e o projeto público `Demandas`, sem listar páginas que ainda não foram publicadas.
- Criou envio anônimo de demandas em `/demandas`; consulta, decisão, usuários e permissões continuam protegidos por autenticação e grants.
- Desativou o cadastro público de contas e removeu da navegação a ação separada de edição da página inicial.
- Implementou prefixo de rota para projetos não raiz, com configuração na entrada do editor e no cabeçalho, validação de conflitos e rotas reservadas.
- Removeu autosave remoto do editor. Alterações são preservadas primeiro em `localStorage` e enviadas por ação explícita de salvar ou `Ctrl/Cmd+S`.
- Completou a criação de workspaces com proprietário, recursos e grants iniciais, incluindo o fluxo legado da área ITES.
- Atualizou o smoke de CI para validar o estado inicial, intake anônimo e proteção das APIs internas.

## Arquivos e áreas

Backend e migrations V29–V30 em `server/`; navegação, portal, formulários e editor em `web/`; workflow em `.github/workflows/ci.yml`; requisitos, arquitetura, integração do editor, implantação, checkpoint e evidências de interface em `docs/`; backlog FIX-003.

## Verificações

- Frontend: `npm run typecheck`, `npm run lint -- --max-warnings=0`, `npm test` (50 testes) e `npm run build` passaram. O Vite manteve avisos de bundles acima de 500 kB.
- Backend: `./mvnw --batch-mode -o verify` passou com configuração de cache Maven em área gravável temporária e cópia de validação sincronizada com `server/src/`; 47 testes aprovados.
- Compose: `docker compose config --quiet`, build das imagens e smoke passaram. A lista pública de páginas vazias, `/`, `/demandas`, submissão anônima e APIs internas retornaram os estados esperados.
- Persistência: o registro de verificação permaneceu após recriar os contêineres do projeto Compose isolado. O projeto e seu volume de teste foram removidos; o Compose padrão não foi alterado.
- `git diff --check`: aprovado.

## Limitações

- A execução remota do GitHub Actions ocorrerá quando a branch for usada em um pull request para `main`; este envio não altera nem implanta produção.
- Texto e mídia institucionais aprovados ainda são necessários para substituir o conteúdo genérico registrado em FIX-005.
