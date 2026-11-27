# Especificação de requisitos e rastreabilidade

## Contexto

A ITES, no IFRJ Campus Niterói, apoia grupos de economia solidária com assessoria, formação, eventos e parcerias. O PDF original de requisitos não foi localizado no ambiente; esta especificação usa como fonte os requisitos reproduzidos no pedido do projeto.

## Atores

Visitante, solicitante, analista de demandas, administrador, editor de conteúdo e publicador. O vínculo institucional (coordenador, professor colaborador, bolsista, voluntário) **não** concede permissão administrativa automaticamente. O conteúdo público só aparece depois de publicado; dados pessoais e operacionais são privados.

## Regras principais

- A pessoa pode enviar uma demanda pelo formulário público sem criar conta ou fazer login. Uma conta de solicitante, quando necessária para acompanhar demandas próprias, é provisionada pela equipe autorizada e permite login e atualização de perfil. Demandas públicas guardam os dados de contato fornecidos no formulário sem criar uma sessão.
- Em cada demanda, o solicitante informa sua **condição**: representante de empreendimento/grupo/coletivo, integrante de fórum, representante de instituição parceira ou outros (com descrição obrigatória). Quando for o caso, associa uma organização.
- Cada demanda recebe um **código único**, começa na situação **Pendente**, e o solicitante só acompanha as próprias demandas e decisões.
- O administrador filtra, classifica e decide as demandas, com permissão explícita e justificativa.
- O editor de conteúdo edita blocos permitidos, salva e recarrega rascunhos. A publicação é aprovada separadamente pelo publicador.
- O **setor econômico** da organização é diferente do **serviço solicitado** à ITES.

## Transições de situação da demanda

| De | Para |
|---|---|
| Pendente | Aceita para atendimento, Recusada ou Cancelada |
| Aceita para atendimento | Em atendimento ou Cancelada |
| Em atendimento | Concluída ou Cancelada |

Toda decisão registra responsável, data e justificativa. A conclusão exige uma nota de conclusão. Os motivos de recusa e cancelamento ficam guardados. A transição e o registro no histórico acontecem juntos (de forma atômica).

## Rastreabilidade

| ID | Requisito | Onde é atendido | Critério de aceite | Estado observado |
|---|---|---|---|
| M1 | Perfil, organização e condição por demanda | `/ites/organizations`, `/ites/demands` e formulário público `/demandas` | associação de organização verificada pelo servidor; envio público não exige login | Implementado; testes integrados cobrem cadastro autenticado e intake anônimo |
| M2 | Demanda com código, serviço, urgência e situação Pendente | `DemandController`, `DemandService`, migração V23 e telas | código gerado e dados persistidos | Implementado e testado com PostgreSQL 16 |
| M3 | Autenticação, sessões e permissões | autenticação existente, `ItesAccessService`, papéis e grants | operação sem autenticação/permissão negada no servidor | Implementado; testes integrados e 401 verificado no Compose |
| M4 | Listar, filtrar, detalhar e classificar | `/ites/demands/review` e tela administrativa | filtro por situação e associações corretas | Implementado; testes de backend |
| M5 | Decisões e histórico | `DemandService.decide`, `demand_events` | responsável, data e motivo registrados; transição inválida falha | Implementado e testado com auditoria transacional |
| M6 | Acompanhamento das próprias demandas | `/ites/demands` e tela do solicitante | demanda de outro usuário inacessível | Implementado; teste de titularidade |
| M7 | Planejamento das atividades | evolução futura | extensão documentada | Futuro; não incluído no MVP |
| M8 | Relatórios | consultas acadêmicas | métricas conferidas | Parcial; consultas propostas existem, mas ainda precisam ser reconciliadas ao schema efetivo |
| M9 | Notificações | área autenticada do solicitante e preferência em `/auth/account/demand-notifications` | somente disposições iniciais de demandas autenticadas, após confirmação de posse do endereço e opt-in; mensagem genérica, pós-commit e sem dados da decisão | Implementado; opção começa desligada, intake anônimo não recebe e-mail, e disponibilidade do provedor é exposta na preferência |
| P1 | Seções públicas e publicação | projetos `ITES` (`/`) e `Demandas` (`/demandas`); páginas institucionais existentes | somente snapshots de publicações ativas aparecem publicamente | Implementado; conteúdo legado ainda depende de revisão e publicação |
| B1 | Editar, pré-visualizar, salvar, publicar e recarregar páginas | editor integrado e `/ites/pages` | operação protegida, cópia local de recuperação e gravação explícita; visitante recebe somente a versão publicada | Implementado para catálogo restrito; testes integrados cobrem gravação/publicação |
| G1 | Atribuição e revogação de papéis | tabelas de autorização e `/ites/roles`, `/ites/users` | autorização aplicada no backend | Implementado e testado |
| D1 | Modelo de dados e 20 registros por tabela | migrações Flyway e `database/coursework/` | contagens e chaves estrangeiras conferidas | Carga de 20+ registros validada no modelo acadêmico para tabelas de negócio. O schema operacional atual de 36 tabelas pode ser recriado e validado em banco isolado pelas migrações oficiais; os catálogos pequenos continuam com exceção semântica |
| D2 | 5 consultas simples, 3 com JOIN e 3 subconsultas | `database/coursework/academic/03_queries.sql` e `product/03_queries.sql` | resultados registrados | 11 consultas acadêmicas executadas com saída real; 11 consultas adicionais do schema operacional executadas em PostgreSQL 16 limpo |
| D3 | 3 procedures, 3 functions e 3 triggers | `database/coursework/academic/04_routines.sql` | testes positivos e negativos | 5 procedures, 3 functions e 3 triggers testados no modelo acadêmico; no schema operacional foram testados sincronização administrativa, transições de demanda e imutabilidade da auditoria |
| D4 | Papéis e privilégios do banco | scripts `05_security.sql`, `07_security_tests.sql` e `08_provision_users.sql` em `database/coursework/academic/` | operações não permitidas são negadas | Grupos e quatro contas LOGIN testados em banco descartável; runtime do produto ainda usa conta proprietária |
| DOC | Dicionário de dados, imagem do modelo e evidências | `docs/database/` | schema identificado e execução reproduzível | Diagrama lógico acadêmico e evidências acadêmicas preservados; schema operacional acessível por migrações oficiais e com evidência própria de execução limpa |
