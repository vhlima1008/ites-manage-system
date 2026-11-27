# Integração do editor visual ao ITES

## Projeto institucional raiz

O projeto `ITES` é provisionado em `projects` com `site_role = ROOT`. A migração V27 cria a restrição de unicidade e a V30 fixa o prefixo do projeto raiz em `/`. `RootProjectProvisioner` importa a versão institucional publicada mais recente e cria a publicação inicial na mesma transação. A criação depende de um administrador ativo. Reiniciar a aplicação conserva o mesmo projeto e as revisões já salvas. A migration V29 adiciona o registro de envios anônimos de formulários de demandas.

O projeto raiz aparece na lista de projetos; não há opção “Editar página inicial” na navegação pública, pois a edição acontece pelo projeto no construtor. A rota anterior `/administracao/editor` redireciona para a lista. As operações de edição antigas para `inicio` não são mais aceitas; as tabelas institucionais são mantidas para preservar o histórico anterior à migração. Um segundo projeto público, `Demandas`, é criado em `/demandas` com formulário anônimo. Os prefixos de projetos não raiz são definidos na entrada do editor ou pelo caminho no canto superior esquerdo.

## Edição e publicação

1. O administrador abre o projeto `ITES` no editor visual principal.
2. O documento é mantido localmente enquanto o usuário edita e enviado ao servidor por **Salvar** ou `Ctrl/Cmd+S`, com controle de revisão concorrente. Não há autosave remoto.
3. A prévia usa o rascunho; a página pública continua usando `publication_versions`.
4. O administrador principal pode publicar diretamente o projeto raiz. A verificação é feita no serviço de publicação pelo papel persistido e pelo marcador `ROOT`.
5. A API `/ites/pages/inicio` e o resolvedor de caminhos devolvem somente snapshots de publicações ativas; `/` renderiza o projeto raiz e `/demandas` renderiza o formulário público de entrada.
6. Alterações posteriores permanecem privadas até a próxima publicação.

Para os demais projetos, a aprovação por outra pessoa continua exigida. A publicação do projeto raiz não concede acesso a dados operacionais. O servidor valida o documento, os contratos dos blocos e os recursos associados. O projeto raiz não pode ser excluído pela API.

## Segurança e limites

O acesso ao editor e à publicação depende da autorização de projeto no backend. O endpoint `/ites/site/root` exige `builder.access` e `builder.pages.edit`; uma pessoa sem esses grants não recebe o identificador administrativo. A leitura pública usa uma consulta separada que não devolve rascunhos. Blocos não executam código enviado no documento.

O construtor sustenta páginas públicas de conteúdo. Contas, solicitações recebidas, gestão de demandas, decisões, indicadores e auditoria continuam como recursos internos protegidos; não devem ser expostos como páginas públicas. As páginas institucionais restantes ainda dependem de migração e conteúdo aprovado. Um modelo geral de publicação privada e autorização por página continua pendente.
