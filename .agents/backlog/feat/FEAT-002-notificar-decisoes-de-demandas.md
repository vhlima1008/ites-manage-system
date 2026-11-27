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

## Progresso em 27/11/2026

Análise confirmou que `DemandService.decide` grava situação e evento na mesma transação e que `AuthMailer` envia apenas após o commit, sem reverter decisões por falha de envio. `MAILER_ENABLED=false` (padrão) usa gateway sem envio. Solicitantes autenticados consultam suas próprias demandas; envios anônimos guardam o e-mail informado, mas não têm consulta segura ou link de status. O cartão continua `pending` até definir quais transições notificam e como tratar envios anônimos sem expor dados.

Conclusão comum da discussão: manter o envio desligado. O requisito M9 atual não inclui e-mail; `email_verified_at` é preenchido durante o provisionamento administrativo sem confirmar posse da caixa; e não há preferência persistida. Um primeiro escopo seguro, após aprovação do requisito, seria apenas a disposição inicial (aceita, recusada ou cancelada), para conta autenticada com confirmação real do endereço e opt-in explícito. A mensagem deve ser genérica e apontar para `/conta/demandas`; submissões anônimas e consulta anônima de status ficam fora desse escopo. Desativação/falha do provedor não pode reverter a decisão.
