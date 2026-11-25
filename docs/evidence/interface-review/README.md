# Evidências da revisão visual

As imagens desta pasta foram capturadas com Playwright a partir da aplicação local em execução. As áreas autenticadas foram abertas com a conta administrativa de validação; dados identificáveis foram omitidos ou desfocados antes da captura. As imagens usam escala 1× e o tamanho corresponde ao viewport informado no nome do arquivo.

| Superfície | Desktop | Mobile |
|---|---|---|
| Portal público (`/`) | `portal-publico-desktop-1920x1080.png` | `portal-publico-mobile-390x844.png` |
| Projetos e páginas (`/projects`) | `projetos-desktop-1920x1080.png` | `projetos-mobile-390x844.png` |
| Editor, aba de páginas | `editor-paginas-desktop-1920x1080.png` | `editor-paginas-mobile-390x844.png` |
| Identificação do projeto raiz no editor | — | `editor-raiz-mobile-390x844.png` |
| Catálogo de blocos filtrado por “Portfólio” | `catalogo-sem-portfolio-desktop-1920x1080.png` | — |
| Navegação administrativa aberta | — | `navegacao-administrativa-mobile-390x844.png` |
| Gestão de demandas | `gestao-demandas-desktop-1920x1080.png` | `gestao-demandas-mobile-390x844.png` |
| Revisões de publicação | `revisoes-publicacao-desktop-1920x1080.png` | `revisoes-publicacao-mobile-390x844.png` |

O roteiro Playwright verifica títulos, identificação do projeto raiz, árvore de páginas, ausência de blocos de portfólio no catálogo de inserção, respostas da fila de demandas e revisões editoriais, erros JavaScript e overflow horizontal. As evidências foram capturadas com escala 1× e não exibem credenciais ou dados de solicitantes. O registro da análise está em [revisão de interface](../../interface/ui-review.md).
