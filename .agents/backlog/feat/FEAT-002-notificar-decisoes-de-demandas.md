# FEAT-002 — Notificar solicitantes sobre decisões de demandas

- **Tipo:** feat
- **Status:** finished
- **Criado em:** 2026-11-25
- **Origem:** requisito M9 em `docs/requirements/specification.md` e limitações em `docs/IMPLEMENTATION_STATUS.md`

## Contexto

A situação e a confirmação interna estão visíveis ao solicitante. O e-mail de decisão exige confirmação de posse do endereço, opt-in persistido e um provedor disponível.

## Escopo

Definir se e como avisar o titular após uma decisão, respeitando preferências e disponibilidade do serviço de e-mail. Não incluir justificativas ou dados operacionais indevidos na mensagem.

## Critérios de aceite

- [x] Eventos e situações que geram aviso estão definidos: somente `Pendente` → `Aceita para atendimento`, `Recusada` ou `Cancelada`.
- [x] Falhas de envio não desfazem uma decisão já persistida.
- [x] Mensagem genérica não revela status, código, justificativa ou detalhes e leva à área protegida `/conta/demandas`.
- [x] O comportamento sem provedor está exposto no campo `deliveryAvailable`; a opção começa desligada e não gera confirmação sem provedor.
- [x] O fluxo está documentado e coberto por testes de confirmação, autorização, transições, intake anônimo e falha do gateway.

## Implementação em 27/11/2026

O backend adiciona uma prova de posse do endereço independente de `email_verified_at` e preferência de notificações desligada por padrão. O solicitante autenticado pede confirmação pelo endereço atual; um token de uso único com validade de 30 minutos ativa o opt-in somente após confirmação. Desativar limpa a preferência e confirmações pendentes; trocar o e-mail limpa a prova e o opt-in.

Somente decisões iniciais de demandas vinculadas a uma conta autenticada e ativa podem gerar aviso. A mensagem não inclui situação, código, justificativa ou dados da demanda e leva à área protegida `/conta/demandas`. O e-mail de confirmação abre `/conta/notificacoes-demandas/confirmar?token=...`; a interface confirma o token por `POST /auth/demand-notifications/confirm`. Intake anônimo não recebe aviso nem link de acompanhamento.

Contrato da preferência: `GET` e `POST /auth/account/demand-notifications` retornam `email`, `enabled`, `addressConfirmed`, `confirmationPending` e `deliveryAvailable`; `DELETE` desativa e retorna 204. O POST agenda a confirmação para envio após commit e não promete entrega síncrona. `deliveryAvailable` representa configuração atual do provedor, não confirmação da entrega de uma mensagem específica. Com `MAILER_ENABLED=false`, nenhum novo token de confirmação é criado nem preferência ativada; preferências já ativadas permanecem registradas, mas não há envio enquanto o provedor estiver indisponível. Falhas posteriores do gateway são registradas pelo mailer sem reverter decisões. Não há retry/outbox nesta entrega.

## Conclusão

- **Log:** `.agents/logs/2026-11-27-notificacoes-demandas.md`.
- **Commit:** `feat(demandas): envia avisos de decisão`.
- **Verificações:** `./mvnw --batch-mode --offline verify` (53 testes em cópia temporária), typecheck, lint, testes (50) e build do frontend; `database/coursework/run_product.sql` aplicou V1–V32 em PostgreSQL 16. A inspeção visual em navegador não foi executada porque o desktop/navegador de automação não está disponível nesta sessão.
