# Avisos por e-mail sobre decisões iniciais de demandas

- **Data:** 2026-11-27
- **Categoria:** feat
- **Backlog:** FEAT-002

## Resumo

Foi implementado o primeiro fluxo de M9 para que solicitantes autenticados optem por receber avisos genéricos sobre as disposições iniciais de suas demandas. A preferência começa desligada e só é ativada por um token de uso único enviado ao e-mail atual; essa prova é independente de `email_verified_at`. Troca de endereço limpa prova e opt-in. A confirmação e as decisões enviam e-mail após commit, e uma falha de entrega não desfaz a operação. Intake anônimo e transições posteriores não recebem aviso. A interface informa a disponibilidade configurada do provedor e requer clique explícito para confirmar o token.

## Arquivos

- Backend: controllers de conta/autenticação, `DemandService`, `AuthMailer`, gateways, repositório de tokens, modelo de token, configuração e migration Flyway V32.
- Frontend: configurações de notificações da conta, confirmação pública por token, rotas, serviços e tipos.
- Testes: `AuthFlowTests`, `ItesFlowTests`, `DemandNotificationPreferenceServiceTests` e `RecordingMailGateway`.
- Documentação: requisito M9, estado/checkpoint, coursework runner/validador, cartão FEAT-002 e índice do backlog.

## Verificações

- `./mvnw --batch-mode --offline verify`, em cópia temporária gravável: 53 testes, sem falhas.
- `npm run typecheck`, `npm run lint -- --max-warnings=0`, `npm test` e `npm run build`: passaram; 50 testes de frontend. O build manteve o aviso existente para chunks acima de 500 kB.
- `database/coursework/run_product.sql`: migrations V1–V32 e validação em PostgreSQL 16 descartável; 36 tabelas, 17 permissões, seis triggers e preferência inicial desligada.
- `git diff --check`: passou.
- A inspeção visual em navegador não foi executada: esta sessão não oferece desktop ou navegador automatizado, e o Compose local não pôde ser consultado sem variáveis de senha de migração/bootstrap.

## Commit

- **Assunto:** `feat(demandas): envia avisos de decisão`
