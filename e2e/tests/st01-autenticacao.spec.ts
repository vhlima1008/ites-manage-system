import { expect, test } from "@playwright/test"
import { createUser, type TestUser } from "../helpers/api"
import { fillLogin } from "../helpers/ui"

/**
 * ST01 — Autenticação (HU02: autenticar-se e acessar recursos autorizados)
 * Procedimento: PT01. Casos: CT01 a CT05.
 *
 * Técnicas: classes de equivalência (credenciais válidas x inválidas,
 * campos vazios) e análise de valor-limite no formato do e-mail (o domínio
 * final precisa ter pelo menos 2 caracteres).
 */
test.describe("ST01 - Autenticação", () => {
  let user: TestUser

  test.beforeAll(async () => {
    // Pré-condição: conta ativa criada pela administração (sem 2FA).
    user = await createUser("Login")
  })

  test("CT01 - Acesso a rota protegida com credenciais válidas", { tag: "@HU02" }, async ({ page }) => {
    // Passo 1: visitante sem sessão tenta abrir a área de demandas.
    await page.goto("/internal/demandas")
    // Esperado: é levado à tela de login.
    await expect(page).toHaveURL(/\/entrar$/)

    // Passo 2: informa e-mail e senha corretos.
    await fillLogin(page, user.email, user.password)

    // Esperado: sessão criada e retorno à rota pedida originalmente.
    await expect(page).toHaveURL(/\/internal\/demandas$/)
    await expect(page.getByRole("heading", { name: "Minhas demandas" })).toBeVisible()
    await expect(page.getByRole("button", { name: "Sair" })).toBeVisible()
  })

  test("CT02 - Login com senha incorreta é recusado", { tag: "@HU02" }, async ({ page }) => {
    await page.goto("/entrar")
    // Classe inválida: e-mail existente com senha errada.
    await fillLogin(page, user.email, "SenhaErrada#123")

    // Esperado: mensagem de erro e nenhuma sessão criada.
    await expect(page.getByRole("alert")).toContainText("E-mail ou senha incorretos")
    await expect(page).toHaveURL(/\/entrar$/)
    await page.goto("/internal/demandas")
    await expect(page).toHaveURL(/\/entrar$/)
  })

  test("CT03 - E-mail com domínio final de 1 caractere é rejeitado (limite externo)", { tag: "@HU02" }, async ({ page }) => {
    await page.goto("/entrar")
    // Valor-limite: "ites.c" tem domínio final com 1 caractere (mínimo é 2).
    await fillLogin(page, "e2e.limite@ites.c", "QualquerSenha#1")

    // Esperado: validação na própria tela, sem chamada de login ao servidor.
    await expect(page.getByText("Informe um e-mail válido.")).toBeVisible()
    await expect(page).toHaveURL(/\/entrar$/)
  })

  test("CT04 - Senha em branco é rejeitada", { tag: "@HU02" }, async ({ page }) => {
    await page.goto("/entrar")
    // Classe inválida: campo obrigatório vazio.
    await fillLogin(page, user.email, "")

    await expect(page.getByText("Digite sua senha.")).toBeVisible()
    await expect(page).toHaveURL(/\/entrar$/)
  })

  test("CT05 - Área administrativa sem sessão redireciona para o login", { tag: "@HU02" }, async ({ page }) => {
    // Classe inválida: acesso sem autenticação a rota administrativa.
    await page.goto("/administracao/demandas")
    await expect(page).toHaveURL(/\/entrar$/)
    await expect(page.getByRole("button", { name: "Entrar" })).toBeVisible()
  })
})
