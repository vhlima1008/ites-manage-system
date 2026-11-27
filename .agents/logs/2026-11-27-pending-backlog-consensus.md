# Consenso da discussão entre agentes — itens pendentes

- **Data:** 2026-11-27
- **Categoria:** docs
- **Backlog:** FIX-005, FEAT-001 e FEAT-002 (todos permanecem `pending`)
- **Participantes:** agentes que revisaram conteúdo do portal, integração de páginas públicas e notificações de demandas.
- **Resumo:** os três pareceres convergiram em preservar os snapshots ativos e as fronteiras entre páginas públicas e operação interna. Seeds/templates não são prova de aprovação institucional. O piloto editorial sugerido é uma página `Quem somos` em `/quem-somos`, preparada como rascunho interno, parafraseada e atribuída a fontes oficiais, sem imagens e sem publicação antes do aceite de uma pessoa responsável pelo conteúdo. A rota antiga `/institucional/:slug` permanece até a migração aprovada; depois, uma ponte/redirect deve resolver somente conteúdo publicado. Para notificações, manter envio desligado: M9 não inclui e-mail, `email_verified_at` pode ser atribuído administrativamente e a plataforma ainda não tem preferência persistida. Após aprovação do escopo, o primeiro slice pode tratar apenas a disposição inicial para contas autenticadas com controle de endereço confirmado e opt-in explícito; avisos devem ser genéricos e levar à área autenticada. Intake anônimo e status anônimo ficam fora do primeiro slice.
- **Decisões ainda necessárias:** nomear responsável pelo conteúdo e aprovar texto/página; decidir a destinação da página `About` publicada e qualquer mídia; aprovar alteração de M9 e definir mecanismo de confirmação do endereço/preferência antes de habilitar e-mails.
- **Fontes oficiais de referência para fatos:** [perfil ITES no Integra IFRJ](https://integra.ifrj.edu.br/portfolio/laboratorios/incubadora-tecnologica-de-economia-solidaria-do-ifrj-campus-niteroi--ites-campus-niteroi--campus-niteroi) e [notícia do IFRJ sobre projetos de extensão tecnológica](https://portal.ifrj.edu.br/pitch-projetos-extensao-tecnologica). Referência pública não equivale a autorização para reproduzir texto exato ou mídia.
- **Arquivos:** cartões FIX-005, FEAT-001, FEAT-002, `docs/IMPLEMENTATION_STATUS.md` e este log.
- **Verificações:** discussão read-only entre agentes e `git diff --check`; sem alterações de produto ou execução de testes nesta etapa.
- **Commit:** `docs(backlog): registra consenso entre agentes`
