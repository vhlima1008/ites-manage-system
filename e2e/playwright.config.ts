import { defineConfig, devices } from "@playwright/test"

/**
 * Configuração dos testes de sistema (E2E) da aplicação ITES.
 *
 * A aplicação precisa estar em execução (por exemplo, com `docker compose up`)
 * no endereço de E2E_BASE_URL. A conta de administrador inicial
 * (INITIAL_ADMIN_EMAIL / INITIAL_ADMIN_PASSWORD do .env) é usada apenas para
 * preparar a massa de teste pela API: cada suíte cria as próprias contas.
 *
 * Os testes rodam em série (workers: 1) e somente no Chromium porque o
 * servidor limita os logins a 20 por IP a cada 5 minutos e a 5 por e-mail a
 * cada 15 minutos. Uma execução completa faz cerca de 14 logins.
 */
export default defineConfig({
  testDir: "./tests",
  globalSetup: "./global-setup.ts",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [
    ["list"],
    ["html", { outputFolder: "playwright-report", open: "never" }],
    ["json", { outputFile: "resultados/resultados.json" }],
  ],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000",
    locale: "pt-BR",
    // Evidências: captura de tela de todos os testes; trace e vídeo das falhas.
    screenshot: "on",
    trace: "retain-on-failure",
    video: process.env.E2E_VIDEO === "off" ? "off" : "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        // Permite usar o Chrome instalado na máquina (E2E_CHANNEL=chrome).
        ...(process.env.E2E_CHANNEL ? { channel: process.env.E2E_CHANNEL } : {}),
      },
    },
  ],
})
