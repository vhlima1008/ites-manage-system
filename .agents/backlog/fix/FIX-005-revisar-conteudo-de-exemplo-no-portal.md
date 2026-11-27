# FIX-005 — Revisar conteúdo de exemplo no portal

- **Tipo:** fix
- **Status:** pending
- **Criado em:** 2026-11-25
- **Origem:** revisão visual do portal público e do projeto raiz

## Contexto

As capturas do portal e do editor identificaram microtexto em inglês (“No credit card required · Made for your next idea”), imagem genérica de ambiente corporativo e uma página `About` com conteúdo de demonstração no projeto raiz. Esses elementos não representam claramente a ITES.

## Critérios de aceite

- [ ] Obter texto institucional aprovado para substituir conteúdo demonstrativo.
- [ ] Obter imagens institucionais autorizadas ou selecionar mídia com licença compatível.
- [ ] Revisar rascunho e versão publicada sem descartar conteúdo existente antes de validação.
- [ ] Confirmar marca, acessibilidade, atribuição das imagens e exibição responsiva.

## Observação

O conteúdo publicado não foi alterado durante a revisão para evitar inventar texto ou publicar imagens sem validação institucional.

## Progresso em 27/11/2026

Removidos os microtextos promocionais em inglês e as fotos externas padrão dos renderizadores `HeroClassic`, `HeroSplit` e `AboutClassic`. O estado sem imagem agora usa o placeholder geométrico existente. Rascunho e publicação persistidos foram preservados. O cartão continua `pending` até receber texto institucional aprovado, mídia autorizada e validação responsiva/acessível.

Discussão entre agentes confirmou que seeds e templates do repositório não comprovam aprovação institucional. Fontes oficiais do IFRJ podem embasar fatos para uma proposta parafraseada e atribuída, mas a página deve permanecer não publicada até revisão de uma pessoa responsável pelo conteúdo. Nenhuma fotografia deve ser adicionada sem licença/consentimento; o estado da página `About` publicada precisa ser conferido sem editar seu snapshot.

Foi preparado o rascunho textual de `Quem somos` em [arquivo de revisão](../../../docs/content-drafts/ites-quem-somos-review.md) e [documento candidato](../../../docs/content-drafts/ites-quem-somos-draft.json). O texto é uma paráfrase curta, com fonte identificada no material editorial e sem imagens ou chamadas de ação. Ele permanece fora do documento editável da raiz porque a publicação do projeto publica o documento completo; importar o candidato antes do aceite poderia expor conteúdo ainda não revisado. O cartão segue `pending` até aprovação editorial, confirmação do estado publicado e validação do conteúdo final.
