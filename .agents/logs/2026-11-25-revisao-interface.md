# Revisão da interface administrativa e descoberta de páginas

- **Data:** 25/11/2026
- **Categoria:** fix
- **Backlog:** FIX-002
- **Commit:** `fix(ites): melhora descoberta de páginas`

## Resumo

- Tornou explícito o escopo da organização na lista de projetos, a quantidade de páginas e o papel do projeto raiz.
- Unificou a navegação das áreas administrativas e distinguiu revisão editorial da gestão de demandas.
- Corrigiu o filtro opcional da fila de demandas e a mensagem de erro apresentada ao administrador.
- Melhorou o cabeçalho móvel do editor, ocultou breadcrumbs redundantes em telas estreitas e removeu modelos/blocos de portfólio das opções de nova inserção.
- Registrou conteúdo demonstrativo encontrado no portal como pendência FIX-005, sem alterar publicação institucional.

## Arquivos e áreas

Frontend `web/` (shell, projetos, editor, catálogo e áreas ITES), contratos e consultas em `server/`, documentação de interface e estado em `docs/`, evidências Playwright em `docs/evidence/interface-review/` e orientações locais em `.agents/`.

## Verificações

- `npm run lint -- --max-warnings=0`: aprovado.
- `npm run typecheck`: aprovado.
- `npm test`: 50 testes aprovados.
- `npm run catalog:check`: 153 blocos e 25 modelos prontos verificados.
- `docker compose up -d --build web`: imagem construída e serviços do Compose saudáveis.
- Playwright no Compose: 13 capturas; 1920×1080 e 390×844; APIs de demandas e revisões HTTP 200; nenhum erro JavaScript ou overflow horizontal.
- `ItesFlowTests`: seis testes PostgreSQL/Testcontainers aprovados em cópia temporária do servidor, pois `server/target` local é de propriedade de outro usuário do contêiner.
- `git diff --check`: aprovado.

## Limitação registrada

A página pública e a página `About` do projeto raiz ainda contêm texto e mídia genéricos. A publicação foi preservada até haver conteúdo institucional aprovado; o acompanhamento está no FIX-005.
