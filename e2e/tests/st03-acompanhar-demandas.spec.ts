import { expect, test, type Page } from "@playwright/test"
import { apiToken, createDemand, createUser, decideAsAdmin, type Demand, type TestUser } from "../helpers/api"
import { demandCard, loginAndOpen, visibleCodes } from "../helpers/ui"

/**
 * ST03 — Acompanhar minhas demandas (HU05; regras RB02 e RNF03)
 * Procedimento: PT03. Casos: CT13 e CT14.
 *
 * Técnica: classes de equivalência sobre a titularidade da demanda
 * (demanda própria x demanda de outra pessoa) e sobre a situação
 * (sem decisão x com decisão registrada).
 */
test.describe.configure({ mode: "serial" })

test.describe("ST03 - Acompanhar minhas demandas", () => {
  let page: Page
  let owner: TestUser
  let own: { pending: Demand; decided: Demand }
  let other: Demand
  const justification = "Demanda alinhada às linhas de atuação da ITES; equipe definida."

  test.beforeAll(async ({ browser }) => {
    // Pré-condições: dois solicitantes, cada um com suas demandas, e uma
    // decisão registrada pela equipe em uma das demandas do primeiro.
    owner = await createUser("Titular")
    const someoneElse = await createUser("Terceiro")
    const ownerToken = await apiToken(owner)
    const otherToken = await apiToken(someoneElse)
    own = {
      pending: await createDemand(ownerToken, "Oficina de precificação justa para o grupo do bairro."),
      decided: await createDemand(ownerToken, "Criação de catálogo digital dos produtos artesanais."),
    }
    other = await createDemand(otherToken, "Demanda de outra pessoa que não pode aparecer para o titular.")
    await decideAsAdmin(own.decided.id, "Aceita para atendimento", justification)

    page = await browser.newPage()
    await loginAndOpen(page, owner, "/internal/demandas")
    await expect(page.getByRole("heading", { name: "Solicitações enviadas" })).toBeVisible()
  })

  test.afterEach(async ({}, testInfo) => {
    await testInfo.attach("tela-final", { body: await page.screenshot({ fullPage: true }), contentType: "image/png" })
  })

  test.afterAll(async () => {
    await page.close()
  })

  test("CT13 - Solicitante vê somente as próprias demandas", { tag: "@HU05" }, async () => {
    await expect(demandCard(page, own.pending.code)).toBeVisible()
    await expect(demandCard(page, own.decided.code)).toBeVisible()

    // Esperado: a demanda de outro solicitante não é exibida.
    const codes = await visibleCodes(page)
    expect(codes).toContain(own.pending.code)
    expect(codes).not.toContain(other.code)
    expect(codes).toHaveLength(2)
  })

  test("CT14 - Situação e justificativa da decisão ficam visíveis ao solicitante", { tag: "@HU05" }, async () => {
    // Esperado: demanda decidida mostra a nova situação e a justificativa.
    const decided = demandCard(page, own.decided.code)
    await expect(decided).toContainText("Situação: Aceita para atendimento")
    await expect(decided).toContainText(`Decisão: ${justification}`)

    // Esperado: demanda sem decisão continua Pendente e sem justificativa.
    const pending = demandCard(page, own.pending.code)
    await expect(pending).toContainText("Situação: Pendente")
    await expect(pending).not.toContainText("Decisão:")
  })
})
