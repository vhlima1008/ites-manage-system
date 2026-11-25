# FIX-004 — Globalizar o sistema de temas

- **Tipo:** fix
- **Status:** finished
- **Criado em:** 2026-11-25
- **Origem:** solicitação do usuário sobre a inconsistência do tema global

## Contexto

A tela de temas alterava `document.theme`, que estiliza somente o conteúdo autoral e suas prévias. O `ThemeProvider` da plataforma controlava apenas o modo claro/escuro, sem aplicar a paleta aos tokens semânticos usados pelo shell, pela navegação e pelas áreas de gestão. O editor também expunha um painel de personalização próprio.

## Escopo

- Aplicar o tema escolhido na tela de temas aos tokens globais da plataforma.
- Manter o tema próprio do conteúdo publicado escopado ao conteúdo.
- Remover a personalização do tema do editor e mantê-la na área de temas.

## Critérios de aceite

- [x] A paleta aplicada altera os tokens semânticos do shell, formulários, navegação, gráficos e autenticação.
- [x] O editor não oferece a personalização de tema; a página do projeto continua usando seu tema no conteúdo autoral.
- [x] Páginas institucionais publicadas preservam o tema do respectivo projeto.
- [x] A checagem de tipos passa.
- [x] A tela de acesso e o portal são inspecionados em 1920×1080 e 390×844.

## Conclusão

- **Log:** `.agents/logs/2026-11-25-globalizar-sistema-de-temas.md`.
- **Commit:** `fix(theme): aplica tema global à plataforma`.
- **Verificações:** `npm run typecheck`, `git diff --check` e revisão visual em `/entrar` e `/` nos dois tamanhos passaram. O conteúdo publicado do portal mostrou o estado de indisponibilidade porque a API não estava ativa.
