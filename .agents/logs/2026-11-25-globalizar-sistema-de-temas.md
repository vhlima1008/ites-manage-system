# Globalização do sistema de temas

- **Data:** 2026-11-25
- **Categoria:** fix
- **Status:** finished
- **Backlog:** FIX-004

## Resumo

O tema configurado no dashboard era aplicado somente ao conteúdo do projeto; o provedor global alterava apenas claro/escuro. Agora, a tela de temas aplica a paleta aos tokens CSS da plataforma, incluindo shell, navegação, autenticação, formulários, gráficos e estados semânticos. A personalização foi removida do Canva/editor. Conteúdo publicado continua usando o tema próprio do projeto.

## Arquivos

- `.agents/backlog/README.md`
- `.agents/backlog/fix/FIX-004-globalizar-sistema-de-temas.md`
- `web/src/components/motion/animated-badge.tsx`
- `web/src/components/theme-provider.tsx`
- `web/src/index.css`
- `web/src/pages/auth/LoginPage.tsx`
- `web/src/pages/auth/components/AuthShell.tsx`
- `web/src/pages/editor/BuilderPage.tsx`
- `web/src/pages/editor/components/BuilderHeader.tsx`
- `web/src/pages/editor/components/PublicationControl.tsx`
- `web/src/pages/editor/lib/project-theme.ts`
- `web/src/pages/ites/DemandAnalyticsPage.tsx`
- `web/src/pages/ites/InstitutionalPage.tsx`
- `web/src/pages/ites/PortalPage.tsx`
- `web/src/pages/ites/ites.css`
- `web/src/pages/publications/PublicationDetailsPage.tsx`
- `web/src/pages/publications/PublicationsPage.tsx`
- `web/src/pages/themes/ThemeLabPage.tsx`
- `web/src/pages/themes/components/ThemeEditorPanel.tsx`
- `web/src/pages/themes/lib/use-theme-lab.ts`

## Verificações

- `npm run typecheck` — passou; o catálogo também foi verificado pelo pre-hook.
- `git diff --check` — passou.
- Inspeção visual de `/entrar` e `/` em 1920×1080 e 390×844 — sem overflow na tela de acesso ou no shell institucional; cores de fundo, campos, bordas e ações seguiram a paleta aplicada.
- Não foram executados testes, conforme a instrução da tarefa.
- O portal mostrou seu estado de indisponibilidade porque a API não estava ativa. A captura desktop de `/entrar` foi feita com WebGL desativado para evitar travamento do Chromium headless; a visualização mobile foi capturada com o efeito ativo.

## Limitação

A preferência global é salva em `localStorage` (`ites-platform-theme:v1`), portanto permanece entre rotas e abas deste navegador, mas não é sincronizada entre dispositivos ou usuários. Se o armazenamento estiver bloqueado, o tema continua ativo durante a sessão atual.

## Commit

- `fix(theme): aplica tema global à plataforma`
