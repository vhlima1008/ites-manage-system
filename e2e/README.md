# Testes de sistema (E2E) — Playwright

Testes automatizados de ponta a ponta da aplicação ITES. Eles usam o navegador para executar as funcionalidades selecionadas, do mesmo jeito que um usuário, contra a aplicação real (portal, API e banco).

A documentação dos testes (requisitos, casos, suítes, procedimentos, matriz e relatório) está em [`docs/testes/`](../docs/testes/README.md).

## Estrutura

```
e2e/
├── playwright.config.ts      # configuração (Chromium, relatórios, evidências)
├── global-setup.ts           # login do administrador inicial pela API
├── helpers/
│   ├── api.ts                # preparação de massa de teste (contas, papéis, demandas)
│   └── ui.ts                 # passos de interface reutilizados (login, cartões)
└── tests/
    ├── st01-autenticacao.spec.ts        # ST01 — HU02 — CT01 a CT05
    ├── st02-registrar-demanda.spec.ts   # ST02 — HU04 — CT06 a CT12
    ├── st03-acompanhar-demandas.spec.ts # ST03 — HU05 — CT13 e CT14
    ├── st04-decidir-demanda.spec.ts     # ST04 — HU06/HU07 — CT15 a CT21 e CT25
    ├── st05-portal-publico.spec.ts      # ST05 — HU01 — CT22 a CT24
    └── st06-perfil-relatorios.spec.ts   # ST06 — HU03/HU10 — CT26 e CT27
```

## Execução automática (GitHub Actions)

O job `e2e` do arquivo `.github/workflows/ci.yml` roda a cada push e pull request na `main`:

1. sobe a aplicação com `docker compose up`;
2. instala o Playwright e executa os 27 casos;
3. mostra o resumo (aprovados e reprovados) na página da execução;
4. publica o artefato **relatorio-testes-e2e**, com o relatório HTML, o JSON dos resultados, as capturas de tela e o trace das falhas.

Para baixar o relatório: aba **Actions** → execução do CI → seção **Artifacts** → `relatorio-testes-e2e`. Descompacte e abra `playwright-report/index.html`.

## Execução local

Pré-requisitos: Docker Desktop e Node.js 22.

1. Na raiz do projeto, configure o `.env` (veja o README principal) com `INITIAL_ADMIN_EMAIL` e `INITIAL_ADMIN_PASSWORD` preenchidos e suba a aplicação:

   ```sh
   docker compose up --build -d
   ```

2. Em outro terminal, na pasta `e2e`:

   ```sh
   npm ci
   npx playwright install chromium
   ```

3. Informe a conta de administrador inicial e rode os testes.

   No Linux/macOS:

   ```sh
   E2E_ADMIN_EMAIL=seu-admin@exemplo.com E2E_ADMIN_PASSWORD='senha-do-admin' npx playwright test
   ```

   No Windows (PowerShell):

   ```powershell
   $env:E2E_ADMIN_EMAIL="seu-admin@exemplo.com"; $env:E2E_ADMIN_PASSWORD="senha-do-admin"; npx playwright test
   ```

4. Abra o relatório: `npx playwright show-report`.

| Objetivo | Comando |
|---|---|
| Todos os testes | `npx playwright test` |
| Uma suíte | `npx playwright test tests/st02-registrar-demanda.spec.ts` |
| Um caso | `npx playwright test -g "CT08"` |
| Por história de usuário | `npx playwright test -g "@HU04"` |
| Navegador visível | `npx playwright test --headed` |
| Modo gráfico | `npx playwright test --ui` |
| Relatório HTML | `npx playwright show-report` |
| Trace de uma falha | `npx playwright show-trace test-results/<pasta-do-caso>/trace.zip` |

Variáveis opcionais: `E2E_BASE_URL` (padrão `http://localhost:3000`), `E2E_CHANNEL=chrome` (usar o Chrome instalado) e `E2E_VIDEO=off` (não gravar vídeo).

## Observações importantes

- **Limite de logins do servidor:** a API aceita 20 logins por IP a cada 5 minutos e 5 por e-mail a cada 15 minutos. Por isso os testes rodam em série, só no Chromium. Cada suíte cria contas novas e reaproveita a mesma sessão entre os seus casos. Uma execução completa faz cerca de 14 logins. Espere 5 minutos entre execuções completas seguidas.
- **Dados isolados:** cada execução cria contas com e-mail único (`e2e.<suíte>.<sufixo>@example.com`). Rode sempre em ambiente de teste, nunca em produção.
- **Conta de administrador:** é usada só para preparar dados pela API, com um login por execução, e não pode ter verificação em duas etapas ativa.
