# Progresso parcial — FIX-005

- **Data:** 2026-11-27
- **Categoria:** fix
- **Backlog:** FIX-005 (permanece `pending`)
- **Resumo:** removidas dos renderizadores de hero e sobre a frase promocional em inglês e as fotografias externas automáticas quando não há imagem configurada. Os textos e as imagens de rascunhos e publicações persistidos não foram alterados.
- **Arquivos:** renderizadores `hero-classic`, `hero-split` e `about-classic`, cartão FIX-005 e este log.
- **Verificações:** `npm run typecheck`; `npm test` (50 testes); `npm run lint -- --max-warnings=0`; `npm run build`; `git diff --check`.
- **Limitação:** substituir texto institucional, aprovar mídia e revisar o snapshot publicado ainda depende de validação institucional.
- **Commit:** `fix(portal): remove fallback promocional`
