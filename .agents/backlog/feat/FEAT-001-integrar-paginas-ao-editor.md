# FEAT-001 — Integrar gradualmente páginas ao editor principal

- **Tipo:** feat
- **Status:** pending
- **Criado em:** 2026-11-25
- **Origem:** `docs/architecture/unified-pages.md` e `docs/IMPLEMENTATION_STATUS.md`

## Contexto

A página inicial já usa o projeto raiz do editor. A documentação registra que outras páginas institucionais, telas operacionais e publicação privada ainda não foram integradas ao mesmo modelo.

## Escopo

Planejar e migrar as áreas por etapas, preservando rotas de sistema, autorização, titularidade, escopos de organização/projeto e a separação entre rascunho e publicação. Cada etapa deve delimitar quais páginas são realmente editáveis.

## Critérios de aceite

- [ ] A etapa escolhida tem contrato de rota, visibilidade e autorização definidos no servidor.
- [ ] Conteúdo privado não é servido anonimamente e conteúdo público usa somente publicação ativa.
- [ ] Rotas de autenticação e operação não podem ser substituídas por páginas configuráveis.
- [ ] Testes de regressão cobrem a jornada migrada antes de remover sua apresentação anterior.
- [ ] Documentação de arquitetura e estado de implementação reflete o resultado.
