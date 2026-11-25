# FIX-002 — Revisar descoberta de páginas e fluxo da administração

- **Tipo:** fix
- **Status:** finished
- **Criado em:** 2026-11-25
- **Origem:** revisão visual solicitada e reprodução local da fila administrativa

## Contexto

A listagem em `/projects` consulta projetos da organização ativa, mas o rótulo anterior não explicava o escopo e os cartões não mostravam quantas páginas o documento continha nem destacavam a página raiz. As áreas de gestão tinham cabeçalhos próprios e não compartilhavam toda a navegação da plataforma. A consulta inicial da fila de revisão também falhava no PostgreSQL com HTTP 500 quando o parâmetro de status era nulo; a tela apresentava esse erro como falta de permissão.

## Escopo

- Exibir escopo, quantidade de páginas e função do projeto raiz na navegação dos projetos/editor.
- Integrar páginas administrativas à navegação autenticada compartilhada, respeitando grants na apresentação.
- Corrigir a consulta sem filtro e diferenciar negação de permissão de erro operacional.
- Remover modelos de página e blocos de portfólio das opções de criação, preservando renderização de documentos já salvos.
- Corrigir adaptação móvel do breadcrumb global e do cabeçalho do editor.
- Registrar referências e roteiro de revisão visual em português.

## Critérios de aceite

- [x] `/projects` informa que a lista segue a organização ativa e mostra a quantidade de páginas por projeto.
- [x] O projeto raiz é reconhecível na lista e dentro do editor.
- [x] As áreas operacionais usam a navegação compartilhada e têm nomes distintos do fluxo editorial.
- [x] A fila de demandas retorna HTTP 200 sem filtro e com filtro de status; falhas 500 não são descritas como autorização negada.
- [x] Modelos e blocos de portfólio não aparecem nas opções de nova inserção; renderizadores são preservados para documentos existentes.
- [x] Breadcrumbs e cabeçalho do editor se adaptam a telas móveis sem overflow horizontal.
- [x] Playwright percorre as telas principais e captura evidências em 1920×1080 e 390×844 sem dados pessoais.
- [x] Build, typecheck, lint e testes pertinentes passam.

## Conclusão

- **Log:** `.agents/logs/2026-11-25-revisao-interface.md`.
- **Commit:** `fix(ites): melhora descoberta de páginas`.
- **Verificações:** lint, typecheck, 50 testes web, build Docker, 13 capturas Playwright e teste integrado `ItesFlowTests` passaram; os detalhes estão no log.
