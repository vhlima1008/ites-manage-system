# ITES — Diretrizes visuais do portal e da plataforma

Este documento orienta mudanças visuais no portal institucional, nas jornadas de solicitantes e nas áreas administrativas da Incubadora Tecnológica de Economia Solidária do IFRJ Campus Niterói. O editor visual faz parte da plataforma para manter páginas e publicações institucionais.

## 1. Escopo e fontes de verdade

A interface reúne quatro contextos relacionados:

1. Portal público e conteúdo institucional publicado.
2. Cadastro, conta e acompanhamento de demandas pelo solicitante.
3. Gestão interna de demandas, organizações, concessões, indicadores e relatórios.
4. Projetos, publicações e editor visual de páginas controladas.

Antes de redesenhar uma tela, confira a rota em `web/src/router/`, a implementação em `web/src/pages/` e os fluxos descritos em `docs/`. Este documento é orientação visual; não confirma a existência de uma rota, dado, estado ou permissão que não esteja implementada.

A identidade, os tokens, o tema e os componentes existentes são a referência principal em `web/src/assets/brand/ites-mark.svg`, `web/src/index.css`, `web/src/components/ui/` e `web/src/components/motion/`. Não substitua esses elementos por ativos, cores ou componentes inventados.

## 2. Identidade institucional

A marca da ITES usa círculos concêntricos, associados à cooperação e à construção coletiva. Preserve o SVG original, sua proporção e as cores definidas no arquivo. Não substitua a marca por monogramas genéricos ou imitações em CSS.

A paleta institucional observada nos tokens é:

| Token | Valor atual | Papel visual |
|---|---|---|
| `--ites-green` | `#24724f` | Ações e identidade principal |
| `--ites-forest` | `#174d38` | Ênfase escura institucional |
| `--ites-sage` | `#84ac8b` | Apoio e realce suave |
| `--ites-cream` | `#f5f7ef` | Fundo claro institucional |
| `--ites-red` | `#b9403b` | Cor institucional de apoio |
| `--ites-orange` | `#c78d26` | Cor institucional de apoio |

Os valores devem continuar centralizados nos tokens de `web/src/index.css`. Para novas necessidades, prefira tokens semânticos existentes; não espalhe valores hexadecimais em telas nem use cores institucionais para sinalizar sucesso, erro ou urgência sem significado claro.

A tipografia padrão do shell usa Nunito Sans Variable conforme os tokens globais. O editor pode oferecer famílias tipográficas para o conteúdo criado; essa escolha não deve alterar a tipografia do portal administrativo.

## 3. Princípios de experiência

- **Serviço público compreensível:** explique o que a ITES oferece e como iniciar ou acompanhar uma solicitação.
- **Confiança:** mostre claramente o estado da operação, os próximos passos e os motivos de decisões que o usuário pode consultar.
- **Conteúdo legível:** organize informação institucional, formulários e tabelas com hierarquia simples e linguagem direta.
- **Acessibilidade:** semântica, teclado, foco visível, contraste, labels e redução de movimento fazem parte do comportamento esperado.
- **Consistência:** reutilize os tokens e componentes compartilhados sem forçar o mesmo layout em páginas públicas, formulários e ferramentas internas.
- **Privacidade:** não coloque dados pessoais, justificativas internas ou informação operacional em áreas públicas ou exemplos fixos.
- **Honestidade de estado:** não mostre conclusão, publicação ou decisão antes de a operação correspondente ser confirmada pela API.

## 4. Separação de superfícies

### Portal público

Priorize a apresentação da ITES, dos serviços, das formas de contato e do conteúdo institucional publicado. A página inicial lê a publicação ativa do projeto raiz. A navegação deve conduzir com clareza às ações disponíveis, como entrar, solicitar acesso e acompanhar demandas.

Não introduza conteúdo fictício, estatísticas ilustrativas ou promessas de serviço sem fonte nos dados ou requisitos.

### Jornadas do solicitante

Cadastro, autenticação e demandas devem priorizar leitura, formulários acessíveis, explicação de campos e confirmação dos próximos passos. A lista e o detalhe exibem apenas as informações autorizadas do próprio solicitante. Mantenha nomes de situação e regras coerentes com o domínio documentado.

### Gestão interna

Demandas, organizações, membros, permissões, indicadores e relatórios podem usar uma densidade informacional maior. Filtros, ordenação, totais e ações devem ter rótulos explícitos. Tabelas precisam permanecer utilizáveis em telas estreitas e não podem ocultar o contexto da ação.

Não use apenas cor, ícone ou posição para comunicar autorização, urgência ou situação. Não exponha controles sem concessão como mecanismo de segurança: a API continua sendo a autoridade.

### Editor, projetos e publicações

O editor modifica documentos controlados por catálogo, com rascunho, prévia, revisões e publicação. A página pública continua usando a revisão publicada. Separe visualmente o chrome da aplicação do conteúdo autoral e respeite o tema definido no documento editado.

O projeto raiz ITES tem tratamento de publicação específico. Não estenda essa exceção para projetos comuns. Páginas operacionais e de autenticação não devem ser descritas como editáveis pelo construtor enquanto isso não estiver implementado.

## 5. Componentes, layout e movimento

- Prefira os componentes já existentes em `components/ui` e `components/motion`; adapte a composição antes de criar outro componente.
- O repositório contém fontes locais derivadas/adaptadas de beUI e primitivas shadcn. A dependência `@beui` não deve ser presumida como runtime.
- Use animações apenas para indicar abertura, seleção, carregamento ou mudança de contexto. Preserve suporte a `prefers-reduced-motion`.
- Evite efeitos de profundidade, brilho, glassmorphism e degradês decorativos quando reduzirem contraste ou competirem com o conteúdo.
- O tema escuro está definido globalmente, mas confirme que a página e os estilos próprios suportam o tema antes de afirmar compatibilidade completa.
- Em mobile, reordene ou empilhe conteúdo mantendo formulários, ações principais, filtros e dados essenciais acessíveis.

## 6. Estados e conteúdo da interface

Para cada fluxo relevante, considere estados de carregamento, vazio, erro recuperável, sucesso confirmado e falta de permissão. Use mensagens específicas e em português brasileiro. Preserve a distinção entre erro de validação, falha de rede, sessão expirada e autorização negada quando o contrato permitir diferenciá-los.

Formulários devem ter labels persistentes, instruções perto dos campos, indicação textual de obrigatoriedade e erros associados ao campo. Evite limpar dados digitados diante de falhas recuperáveis.

Na gestão de demandas, mantenha as transições permitidas pelo domínio; não ofereça botões para estados que a API rejeitará. A conclusão exige informação de conclusão, e decisões mantêm justificativa e histórico.

## 7. Critérios para mudanças visuais

Antes de concluir uma mudança, verifique visualmente e no código que:

1. A tela pertence ao contexto correto: portal, solicitante, gestão ou editor.
2. Marca, cores e tipografia continuam ligados às fontes de verdade existentes.
3. O texto distingue claramente conteúdo público, rascunho e informação interna.
4. Ações e estados correspondem aos dados e permissões reais.
5. Teclado, foco, labels, contraste e movimento reduzido continuam atendidos.
6. Em larguras estreitas, conteúdo e ações permanecem disponíveis sem overflow desnecessário.
7. Conteúdo criado no editor não herda acidentalmente o tema do shell da plataforma.

## 8. Limites

Este guia não autoriza alterar regras de demanda, permissões, autenticação, persistência, geração de conteúdo ou migrações. Se uma alteração visual exigir um contrato novo ou uma regra de domínio, siga a documentação técnica correspondente e trate o comportamento necessário junto à tela.
