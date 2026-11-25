# Referência de interface — projetos, páginas e áreas administrativas

## Objetivo

Este guia ajuda a manter uma experiência única para o portal institucional, o editor e a operação ITES. Consulte também [diretrizes visuais](DESIGN.md), [diretrizes gerais](AGENTS.md) e o [registro da revisão](../docs/interface/ui-review.md).

## Mapa de navegação observado

- `Site institucional`: projetos e páginas, identidade visual, publicações e revisões de publicação.
- `Operação ITES`: demandas do solicitante, gestão de demandas, indicadores e respostas, usuários e papéis. Itens administrativos devem refletir as concessões efetivas retornadas pela API.
- `Organização`: membros, permissões e trilha de auditoria.
- `/projects`: lista os projetos pertencentes à organização selecionada no cabeçalho. O filtro de texto atua nessa lista; não representa uma busca global em todas as organizações.
- Cartão do projeto: mostra situação da publicação, contagem de páginas e, para o papel raiz, a indicação da rota `/` e a ação de editar a página inicial.
- Editor do projeto: a aba lateral `Páginas` apresenta a árvore de páginas do documento, o contador e as ações de criação/seleção. O catálogo de blocos é outra aba; não confundir catálogo de componentes com a lista de páginas do projeto.
- O selo `Projeto raiz · rota /` identifica o papel do projeto, separado do nome da página atualmente selecionada. Não confunda essa identificação com a seleção da página na árvore.
- Blocos e modelos específicos de portfólio não são oferecidos para novas inserções. Os renderizadores permanecem registrados para preservar a leitura de documentos já salvos.
- `Revisões de publicação` é o fluxo editorial de sites. `Gestão de demandas` é a fila operacional de solicitações da ITES. Use rótulos que tornem essa distinção explícita.

## Regras de consistência

1. Prefira o shell autenticado compartilhado (`MainLayout`, `AppSidebar`, `AppHeader`, `PlatformBreadcrumb` e `WorkAreaPageHeader`) às barras próprias de cada tela.
2. Informe o escopo ativo em listas. Se a API filtra por organização, o título, a descrição, o vazio e a busca devem deixar isso claro.
3. Mostre estados de publicação, acesso e contagem de conteúdo junto ao projeto, sem exigir que o usuário abra cada cartão para descobrir que há páginas.
4. Diferencie `403` (acesso negado), erros de servidor (falha operacional) e respostas vazias. A interface não deve atribuir um erro interno à autorização.
5. Uma rota de gestão precisa estar acessível pela navegação permitida e manter a mesma navegação em desktop e mobile.
6. O editor deve destacar visualmente a página raiz e sua rota `/`; ações que alterem a página inicial devem explicar o impacto de publicação.
7. Visibilidade na navegação é conveniência. A API continua responsável pela autorização.

## Padrões úteis observados no material de referência

O material de suporte do Beehiiv apresenta práticas de experiência que podem ser adaptadas sem copiar sua implementação: inventário de páginas com estados, distinção entre rascunho e publicação, prévia antes de publicar, conferência de visualização desktop/mobile e configuração global da navegação. Para a ITES, aplique essas ideias dentro dos componentes e dos contratos existentes; elas não substituem a autorização, o modelo de páginas, nem a validação no backend.

- [Entendimento das páginas](https://www.beehiiv.com/support/article/43660795215255-understanding-pages-in-the-website-builder)
- [Pré-visualização do site](https://www.beehiiv.com/support/article/43660586677911-previewing-your-site-in-the-website-builder)
- [Publicação do site](https://www.beehiiv.com/support/article/34055410040727-how-to-publish-your-website)
- [Personalização da navegação global](https://www.beehiiv.com/support/article/43688476040087-customizing-your-navbar-in-the-website-builder)

## Roteiro Playwright para revisão visual

Use a conta administrativa local sem registrar sua identidade nas evidências. Capture a rota pública e as áreas autenticadas nos viewports `1920×1080` e `390×844`.

1. Abra `/` e verifique marca, navegação, conteúdo publicado, responsividade e acesso ao fluxo de demandas.
2. Entre em `/projects`, confirme organização ativa, pesquisa, cartões, número de páginas, estado de publicação e sinalização da raiz.
3. Abra o projeto raiz. No editor, confira se a aba `Páginas` mostra a página inicial, o contador, o caminho `/` e as ações de adicionar, ordenar, selecionar e editar.
4. Acesse gestão de demandas, indicadores e respostas, publicações e permissões pela navegação comum; confirme título, breadcrumb, estado de carregamento, vazio, sucesso e erro.
5. Em mobile, confirme menu expansível, rolagem, ausência de corte horizontal e acesso às ações principais.
6. Valide APIs e resultados reais do banco além da aparência. Não considere botão visível como prova de autorização.
7. Oculte e-mails/identificadores visuais e salve apenas imagens necessárias em `docs/evidence/interface-review/`, com uma nota de rota e viewport.

## Limitações conhecidas

A contagem de páginas do cartão ajuda a encontrar conteúdo existente, mas não substitui a árvore dentro do editor. Uma interface que mostre `0 páginas` ou não carregue a árvore deve ser investigada junto ao documento retornado por `GET /projects/{id}` e ao seletor de organização. Não crie páginas ou projetos paralelos para contornar um problema de escopo.

Em cabeçalhos de áreas autenticadas, o breadcrumb pode ser ocultado em telas estreitas quando o título da área já estiver visível. O cabeçalho do editor deve manter contexto do projeto e da página selecionada sem gerar rolagem horizontal; valide tanto a árvore aberta quanto os controles principais.
