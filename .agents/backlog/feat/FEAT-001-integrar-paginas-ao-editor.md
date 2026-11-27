# FEAT-001 — Integrar gradualmente páginas ao editor principal

- **Tipo:** feat
- **Status:** pending
- **Criado em:** 2026-11-25
- **Origem:** `docs/architecture/unified-pages.md` e `docs/IMPLEMENTATION_STATUS.md`

## Contexto

A página inicial usa o projeto raiz e o formulário anônimo de demandas está no projeto público `Demandas`. A integração restante é de conteúdo institucional público. Telas de autenticação, solicitações recebidas, decisões e indicadores são internas por decisão de produto e não devem virar páginas públicas do editor. Um modelo de publicação privada também não existe.

## Escopo

Planejar e migrar somente conteúdo institucional público aprovado, preservando rotas de sistema e a separação entre rascunho e publicação. Manter autenticação e operação em telas internas protegidas. Cada etapa deve definir o contrato de visibilidade e autorização antes de disponibilizar a rota.

## Critérios de aceite

- [ ] A etapa escolhida tem contrato de rota, visibilidade e autorização definidos no servidor.
- [ ] Conteúdo privado não é servido anonimamente e conteúdo público usa somente publicação ativa.
- [ ] Rotas de autenticação e operação não podem ser substituídas por páginas configuráveis.
- [ ] Testes de regressão cobrem a jornada migrada antes de remover sua apresentação anterior.
- [ ] Documentação de arquitetura e estado de implementação reflete o resultado.

## Progresso em 27/11/2026

Adicionada cobertura de regressão para caminhos de projeto sem publicação e para os prefixos reservados. A execução expôs uma incompatibilidade entre a ação de auditoria gravada pelo serviço e a constraint do banco; a migration V31 corrige a lista permitida. A integração de páginas institucionais ainda depende da seleção e aprovação de conteúdo público; o cartão continua `pending`.

Conclusão comum da discussão: o primeiro piloto sugerido é `Quem somos`, no projeto raiz com caminho canônico `/quem-somos`, usando apenas fatos oficiais para um rascunho atribuído, sem imagens e sem publicação até aceite da pessoa responsável pelo conteúdo. `/institucional/:slug` continua servindo os snapshots legados durante a revisão; a migração exigirá uma ponte/redirect específico que consulte somente publicações ativas. `/institucional` permanece reservado e não deve receber prefixo de projeto.

Em 27/11/2026 foi preparado um `BuilderDocument` candidato e um roteiro de revisão em `docs/content-drafts/`. A rota, a visibilidade pública e a preservação das rotas legadas permanecem como definido acima. O candidato ainda não foi integrado ao rascunho do projeto raiz: a publicação atual abrange o documento inteiro e não há um gate editorial por página; incluir uma página não aprovada abriria risco de publicação acidental. FEAT-001 permanece `pending` até o aceite do conteúdo e a implementação/revisão controlada da etapa de migração.
