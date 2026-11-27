# Revisão de interface — navegação administrativa e descoberta de páginas

**Data da revisão:** 25/11/2026
**Escopo:** portal público, lista de projetos, editor, catálogo, gestão de demandas e revisões, em desktop e celular.

**Atualização em 27/11/2026:** esta captura descreve o estado visual daquela revisão. A ação “Editar página inicial” foi removida da navegação; a página inicial é editada ao abrir o projeto raiz na área autenticada de projetos.

## Resumo

A inspeção da aplicação local identificou que a organização e a navegação das áreas autenticadas não deixavam evidente a relação entre projetos e páginas. Também havia páginas operacionais com cabeçalho e links próprios, fora da navegação compartilhada. Na consulta da fila de revisão, um erro SQL de servidor era apresentado como se fosse falta de permissão.

## Problemas reproduzidos e correções

### Lista de projetos e páginas

`GET /projects` retorna os projetos da organização ativa, não uma lista global. A página usava o rótulo “Meus projetos” e os cartões não informavam quantas páginas havia no documento nem destacavam a função especial do projeto `ROOT`. Isso tornava ambíguo onde o editor deveria procurar páginas já criadas.

Correções nesta revisão:

- A área passou a se chamar “Projetos e páginas” e informa o escopo da organização selecionada.
- Cada cartão apresenta a quantidade de páginas.
- Naquela revisão, o projeto raiz mostrava a indicação “Página inicial · rota /” e a ação “Editar página inicial”. A ação de excluir não era exibida para a raiz.
- Os estados vazios informam que é possível trocar a organização ou criar um projeto.
- A listagem e o editor continuam usando o documento persistido existente; não foi criada uma segunda lista de páginas.
- No editor, o selo identifica o **projeto raiz** (`Projeto raiz · rota /`), separado do nome da página atualmente selecionada. Assim, a seleção de `Sobre` ou outra página não sugere que ela própria seja o projeto de entrada.

As páginas individuais permanecem listadas na aba `Páginas` do catálogo do editor. O contador no cartão indica a existência de páginas antes de entrar no editor; não substitui a árvore do documento.

### Navegação das áreas administrativas

As páginas de demandas, indicadores e usuários tinham cabeçalhos próprios e links limitados, enquanto a aplicação dispõe de shell autenticado e seletor da organização ativa. Foi criado um wrapper compartilhado `ItesWorkAreaLayout` para reutilizar `MainLayout`, `AppSidebar`, `AppHeader`, breadcrumb e cabeçalho de área.

A navegação agora separa:

- **Site institucional:** projetos e páginas, identidade, publicações e revisões editoriais.
- **Operação ITES:** demandas do solicitante, gestão de demandas, indicadores/respostas e usuários/papéis.
- **Organização:** membros, permissões e auditoria.

Links administrativos são apresentados conforme as permissões efetivas carregadas pela API. Essa apresentação não substitui a autorização do servidor.

Em telas estreitas, o breadcrumb global é ocultado porque o título completo da área já aparece no cabeçalho do conteúdo. No editor, os controles são redistribuídos em linhas menores; o seletor de organização e as ações do workspace permanecem disponíveis sem ampliar o documento horizontalmente.

### Catálogo de blocos e modelos

A revisão localizou modelos prontos específicos de portfólio e blocos classificados ou nomeados como portfólio no catálogo de inserção. Os três modelos prontos de portfólio foram removidos do catálogo de páginas. Os blocos de portfólio deixaram de ser oferecidos para novas inserções; seus renderizadores permanecem registrados para que documentos já persistidos não deixem de ser exibidos. O catálogo passa a listar 25 modelos prontos.

### Fila de revisão

Na execução local, `GET /api/ites/demands/review` retornava HTTP 500 para o administrador quando a consulta não recebia filtro de situação. O PostgreSQL não conseguia inferir o tipo do parâmetro nulo na expressão `(? IS NULL OR ...)`. A tela tratava todo código não-2xx como uma negação de permissão, produzindo uma mensagem incorreta.

A consulta agora declara o tipo do parâmetro opcional com `CAST(? AS text)`. A interface só apresenta falta de acesso para HTTP 403 e usa mensagem operacional para outros erros. O teste de fluxo cobre a fila sem filtro, com filtro `Pendente` e a presença da demanda submetida.

## Referências de experiência

O suporte do Beehiiv documenta uma lista administrável de páginas, estados de publicação, prévia privada, conferência desktop/mobile, publicação explícita e navegação global consistente. Esses padrões foram usados como referência conceitual, mantendo as estruturas e as regras de autorização existentes na plataforma ITES:

- [Entendimento das páginas](https://www.beehiiv.com/support/article/43660795215255-understanding-pages-in-the-website-builder)
- [Pré-visualização do site](https://www.beehiiv.com/support/article/43660586677911-previewing-your-site-in-the-website-builder)
- [Publicação do site](https://www.beehiiv.com/support/article/34055410040727-how-to-publish-your-website)
- [Personalização da navegação](https://www.beehiiv.com/support/article/43688476040087-customizing-your-navbar-in-the-website-builder)

## Validação visual

O Playwright foi executado contra os contêineres locais, com autenticação administrativa real. Foram verificadas as páginas do projeto, identificação raiz, árvore de páginas, catálogo sem blocos de portfólio, fila de demandas, revisões editoriais, indicadores e permissões. As APIs da fila de demandas e de revisões responderam HTTP 200; o console do navegador não registrou erros JavaScript. As capturas em `docs/evidence/interface-review/` registram os viewports `1920×1080` e `390×844`, sem overflow horizontal. A navegação móvel e a árvore de páginas foram abertas durante a validação.

## Limitações e pendências

- O banco local consultado durante a auditoria continha apenas um projeto da organização administrativa; assim, a distinção entre múltiplos projetos deve ser exercitada quando houver dados correspondentes.
- As páginas do projeto são conteúdo do documento do editor; uma falha na organização selecionada, na consulta de projetos ou no carregamento do documento precisa ser diagnosticada separadamente.
- Revisão visual não comprova autorização. A API e os testes integrados continuam sendo a validação de acesso.
- Os renderizadores de hero e sobre já não exibem o microtexto promocional em inglês nem carregam uma foto externa padrão quando não há imagem configurada. O rascunho e a publicação persistidos não foram alterados. O conteúdo atual da página `About` publicada não foi confirmado nesta etapa; `About` no catálogo do editor é um modelo, não evidência do snapshot ativo. Substituir texto ou publicar mídia continua dependendo de validação institucional.
