# FEAT-002 — Notificar solicitantes sobre decisões de demandas

- **Tipo:** feat
- **Status:** pending
- **Criado em:** 2026-11-25
- **Origem:** requisito M9 em `docs/requirements/specification.md` e limitações em `docs/IMPLEMENTATION_STATUS.md`

## Contexto

A situação e a confirmação interna estão visíveis ao solicitante. Notificações por e-mail sobre mudanças de estado ainda não fazem parte do fluxo e dependem de um provedor configurado.

## Escopo

Definir se e como avisar o titular após uma decisão, respeitando preferências e disponibilidade do serviço de e-mail. Não incluir justificativas ou dados operacionais indevidos na mensagem.

## Critérios de aceite

- [ ] Eventos e situações que geram aviso estão definidos.
- [ ] Falhas de envio não desfazem uma decisão já persistida.
- [ ] Mensagem não revela dados a destinatário não autorizado e usa links seguros.
- [ ] O comportamento sem provedor configurado permanece explícito e funcional.
- [ ] Fluxo e limitações ficam documentados e cobertos por validações pertinentes.
