# Gestão de páginas do ITES

## Estado implementado em 27/11/2026

A página pública `/` pertence ao projeto `ITES`, identificado por `projects.site_role = 'ROOT'`. O índice parcial `uq_projects_root_site` limita esse papel a um projeto. O provisionamento transacional importa a última versão publicada de `inicio`, preserva o conteúdo existente e cria uma publicação vinculada ao projeto. A operação é idempotente; reiniciar a API não cria outro projeto raiz. O provisionamento de ambos os projetos públicos depende de uma conta administrativa ativa, criada previamente ou pelo provisionador inicial.

O editor principal usa `projects.document` para o rascunho, `project_revisions` para histórico e `publication_versions` para instantâneos publicados. O endpoint público `/ites/pages/inicio` lê exclusivamente a publicação ativa do projeto raiz. A rota `/` renderiza o documento retornado. A URL anterior `/administracao/editor` redireciona para a lista principal de projetos; a API anterior de edição de `inicio` responde 404. Os registros institucionais anteriores permanecem no banco como origem histórica da migração.

O projeto `Demandas` é provisionado com a rota pública `/demandas` e um formulário de entrada anônima. O projeto raiz e o projeto de demandas guardam snapshots de publicação separados dos rascunhos. O resolvedor público consulta apenas publicações ativas; páginas institucionais sem versão publicada não são exibidas.

O administrador do sistema pode publicar diretamente a revisão atual do projeto raiz, sem uma segunda pessoa. A exceção é resolvida no serviço de publicação com o papel administrativo persistido e o papel `ROOT` do projeto. Para os demais projetos, a revisão por outra pessoa continua obrigatória. Projetos não raiz definem um prefixo de rota ao entrar no editor ou pelo caminho no cabeçalho; prefixos reservados ou já usados são rejeitados. O projeto raiz permanece fixo em `/` e não pode ser excluído pela API.

## Fronteiras ainda existentes

As telas de autenticação e de operação continuam como rotas internas em `web/src/router/Router.tsx`, com autorização também aplicada pela API. Cadastro público e solicitação pública de acesso estão desativados; a equipe cria contas pela área autenticada de usuários e papéis. Essas telas não devem ser transformadas em páginas públicas do construtor. A resolução de caminhos de publicações ativas está implementada para os projetos publicados; um modelo geral de publicação privada e grants por página ainda não existe.

| Área | Estado atual | Próxima integração |
|---|---|---|
| Página inicial `/` | Projeto `ROOT`; leitura pública do snapshot ativo | Manter o editor e a publicação com escopo administrativo |
| Entrada pública de demandas `/demandas` | Projeto `Demandas`; envio anônimo e APIs de gestão protegidas | Ajustar formulário e conteúdo pelo editor sem expor dados recebidos |
| Outras páginas institucionais | Conteúdo público depende de publicação; registros legados permanecem em `institutional_pages` | Migrar páginas aprovadas para projetos quando houver conteúdo pronto |
| Autenticação, contas e acesso | Rotas internas; criação de conta pela equipe; convites exigem login para aceitar | Preservar as rotas internas fora do catálogo público |
| Gestão, revisão, indicadores e auditoria | Telas internas e serviços com autorização por papel/grant | Integrar melhorias sem publicar dados operacionais |

## Regras da migração restante

Uma futura publicação privada precisará resolver projeto, rota, autenticação e concessões no servidor antes de devolver o documento. Até lá, o resolvedor serve snapshots de publicações ativas e as áreas privadas permanecem nas rotas internas existentes. Componentes operacionais devem manter autorização e validação nos serviços atuais. Prefixos reservados impedem que projetos ocupem rotas de sistema. Conteúdo institucional legado só deve ser migrado depois de revisão e aprovação do conteúdo.
