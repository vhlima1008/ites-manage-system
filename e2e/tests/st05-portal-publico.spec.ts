import { expect, test } from "@playwright/test"
import { createUser, type TestUser } from "../helpers/api"
import { fillLogin } from "../helpers/ui"

/**
 * ST05 — Consultar o portal institucional (HU01; RB07 e RNF04)
 * Procedimento: PT05. Casos: CT22 a CT24 e CT28.
 *
 * Técnica: classes de equivalência sobre o estado da página
 * (publicada | cadastrada sem publicação | inexistente). Nenhum caso
 * exige login: o visitante não está autenticado; CT28 cobre a autenticação exigida para enviar o formulário público.
 */
test.describe("ST05 - Portal público", () => {
  let requester: TestUser
  test.beforeAll(async () => { requester = await createUser("DemandaPublica") })

  test("CT22 - Visitante vê a página inicial publicada sem fazer login", { tag: "@HU01" }, async ({ page }) => {
    const home = page.waitForResponse((response) => response.url().endsWith("/api/public/site/key"))
    await page.goto("/")

    // Esperado: a versão publicada da página inicial é entregue e exibida.
    expect((await home).status()).toBe(200)
    await expect(page.getByRole("heading", { name: "Economia solidária se constrói em conjunto" })).toBeVisible()
    await expect(page.getByRole("link", { name: "Enviar uma demanda" }).first()).toBeVisible()
  })

  test("CT23 - Página cadastrada sem versão publicada não exibe conteúdo", { tag: "@HU01" }, async ({ page, request }) => {
    // Pré-condição: localizar uma página institucional ainda não publicada.
    const pages = (await (await request.get("/api/ites/pages")).json()) as { slug: string; title: string }[]
    let unpublished: { slug: string; title: string } | undefined
    for (const candidate of pages) {
      if ((await request.get(`/api/ites/pages/${candidate.slug}`)).status() === 404) {
        unpublished = candidate
        break
      }
    }
    test.skip(!unpublished, "Todas as páginas já estão publicadas neste ambiente.")

    await page.goto(`/institucional/${unpublished!.slug}`)

    // Esperado: aviso de página não publicada e nenhum conteúdo de rascunho.
    await expect(page.getByRole("status")).toHaveText("Esta página ainda não foi publicada.")
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("")
  })

  test("CT24 - Endereço de página inexistente informa que não há publicação", { tag: "@HU01" }, async ({ page }) => {
    await page.goto("/institucional/pagina-que-nao-existe-e2e")

    await expect(page.getByRole("status")).toHaveText("Esta página ainda não foi publicada.")
    await expect(page.locator("header.ites-header").getByRole("link", { name: "Enviar demanda" })).toBeVisible()
  })

  test("CT28 - Formulário público preserva os dados até o login e registra a demanda", { tag: ["@HU04", "@HU01"] }, async ({ page }) => {
    await page.goto("/")
    await page.getByRole("link", { name: "Enviar uma demanda" }).first().click()
    await expect(page).toHaveURL(/\/solicitar-demanda$/)
    await expect(page.getByRole("heading", { name: "Solicite apoio à ITES" })).toBeVisible()
    await page.getByLabel("Descreva sua necessidade").fill("Precisamos de orientação para organizar a comercialização do coletivo.")
    await page.getByRole("button", { name: "Continuar para enviar" }).click()
    await expect(page).toHaveURL(/\/entrar$/)
    await fillLogin(page, requester.email, requester.password)
    await expect(page).toHaveURL(/\/solicitar-demanda$/)
    await expect(page.getByLabel("Descreva sua necessidade")).toHaveValue("Precisamos de orientação para organizar a comercialização do coletivo.")
    await page.getByRole("button", { name: "Continuar para enviar" }).click()
    await expect(page.locator("[data-demand-submit-status]")).toContainText(/Demanda registrada: ITES-/)
  })
})
