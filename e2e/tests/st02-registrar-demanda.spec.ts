import { expect, test, type Page } from "@playwright/test"
import { createUser, type TestUser } from "../helpers/api"
import { DEMAND_CODE, loginAndOpen } from "../helpers/ui"

/**
 * ST02 — Registrar uma demanda (HU04 / UC01)
 * Procedimento: PT02. Casos: CT06 a CT12.
 *
 * Regra testada (banco): a descrição precisa ter pelo menos 10 caracteres
 * depois de remover os espaços das pontas: length(btrim(description)) >= 10.
 *   Classes da descrição: < 10 (inválida) | >= 10 (válida)
 *   Valores-limite: 9 (externo) e 10 (interno); 10 com espaços nas pontas.
 * Regra da condição "Outra": exige descrição da condição (não vazia, sem
 * contar espaços).
 *
 * Os casos rodam em série na mesma sessão para não ultrapassar o limite de
 * logins do servidor (1 login para a suíte inteira).
 */
test.describe.configure({ mode: "serial" })

test.describe("ST02 - Registrar demanda", () => {
  let page: Page
  let requester: TestUser

  /** Quantidade de demandas listadas em "Solicitações enviadas". */
  const sentCount = () => page.locator("article").filter({ hasText: "Situação:" }).count()

  /** Recarrega a página para ler o estado gravado no servidor. */
  async function reloadDemands() {
    await page.reload()
    await expect(page.getByRole("heading", { name: "Minhas demandas" })).toBeVisible()
    await expect(page.getByRole("heading", { name: "Solicitações enviadas" })).toBeVisible()
  }

  async function fillDemand(options: { description: string; capacity?: string; capacityOther?: string; urgency?: string }) {
    await page.getByLabel("Condição da solicitação").selectOption({ label: options.capacity ?? "Representante de grupo ou coletivo" })
    if (options.capacityOther !== undefined) {
      await page.getByLabel("Descreva sua condição").fill(options.capacityOther)
    }
    await page.getByLabel("Serviço solicitado").selectOption("Comercialização")
    await page.getByLabel("Urgência").selectOption({ label: options.urgency ?? "Média" })
    const description = page.getByLabel("Descrição da necessidade")
    await description.clear()
    // Digitação tecla a tecla: a validação de tamanho mínimo do navegador só
    // vale para valores digitados pelo usuário.
    await description.pressSequentially(options.description)
  }

  test.beforeAll(async ({ browser }) => {
    requester = await createUser("Registro")
    page = await browser.newPage()
    await loginAndOpen(page, requester, "/internal/demandas")
  })

  test.afterEach(async ({}, testInfo) => {
    // Evidência: captura de tela da sessão compartilhada ao final de cada caso.
    await testInfo.attach("tela-final", { body: await page.screenshot({ fullPage: true }), contentType: "image/png" })
  })

  test.afterAll(async () => {
    await page.close()
  })

  test("CT06 - Demanda válida gera código único e situação Pendente", { tag: "@HU04" }, async () => {
    const before = await sentCount()
    const text = "Apoio para participar de feiras de economia solidária em Niterói."
    await fillDemand({ description: text, urgency: "Alta" })
    await page.getByRole("button", { name: "Enviar demanda" }).click()

    // Esperado: confirmação com o código gerado (ITES- + 12 caracteres).
    await expect(page.getByRole("status")).toHaveText(new RegExp(`Demanda registrada: ${DEMAND_CODE.source}`))
    const code = ((await page.getByRole("status").innerText()).match(DEMAND_CODE) ?? [""])[0]

    // Esperado: a demanda aparece na lista com situação inicial Pendente,
    // e continua lá depois de recarregar (gravada no servidor).
    await reloadDemands()
    const card = page.locator("article").filter({ hasText: code })
    await expect(card).toContainText(text)
    await expect(card).toContainText("Situação: Pendente")
    expect(await sentCount()).toBe(before + 1)
  })

  test("CT07 - Descrição com 9 caracteres é bloqueada (limite externo)", { tag: "@HU04" }, async () => {
    const before = await sentCount()
    await fillDemand({ description: "Feira abc" }) // 9 caracteres
    await page.getByRole("button", { name: "Enviar demanda" }).click()

    // Esperado: o formulário não é enviado (campo inválido) e nada é criado.
    const tooShort = await page.getByLabel("Descrição da necessidade").evaluate((field: HTMLTextAreaElement) => field.validity.tooShort)
    expect(tooShort).toBe(true)
    await expect(page.getByRole("status")).toHaveCount(0) // nenhuma confirmação nem erro do servidor
    await reloadDemands()
    expect(await sentCount()).toBe(before)
  })

  test("CT08 - Descrição com exatamente 10 caracteres é aceita (limite interno)", { tag: "@HU04" }, async () => {
    const before = await sentCount()
    await fillDemand({ description: "Feira abcd" }) // 10 caracteres
    await page.getByRole("button", { name: "Enviar demanda" }).click()

    await expect(page.getByRole("status")).toHaveText(new RegExp(`Demanda registrada: ${DEMAND_CODE.source}`))
    await reloadDemands()
    expect(await sentCount()).toBe(before + 1)
    await expect(page.locator("article").filter({ hasText: "Feira abcd" }).first()).toContainText("Situação: Pendente")
  })

  test("CT09 - Descrição de 10 caracteres com espaços nas pontas é recusada", { tag: "@HU04" }, async () => {
    const before = await sentCount()
    // 2 espaços + 8 letras = 10 caracteres digitados, mas só 8 úteis.
    await fillDemand({ description: "  Feiraabc" })
    await page.getByRole("button", { name: "Enviar demanda" }).click()

    // Esperado: o servidor recusa e o usuário é avisado; nada é criado.
    await expect(page.getByRole("status")).toHaveText("Confira os dados e tente novamente.")
    await reloadDemands()
    expect(await sentCount()).toBe(before)
  })

  test("CT10 - Condição \"Outra\" sem descrever a condição é bloqueada", { tag: "@HU04" }, async () => {
    const before = await sentCount()
    await fillDemand({ description: "Preciso de orientação para formalizar o grupo.", capacity: "Outra", capacityOther: "" })
    await page.getByRole("button", { name: "Enviar demanda" }).click()

    // Esperado: o campo obrigatório impede o envio.
    const missing = await page.getByLabel("Descreva sua condição").evaluate((field: HTMLInputElement) => field.validity.valueMissing)
    expect(missing).toBe(true)
    await reloadDemands()
    expect(await sentCount()).toBe(before)
  })

  test("CT11 - Condição \"Outra\" com descrição da condição é aceita", { tag: "@HU04" }, async () => {
    const before = await sentCount()
    await fillDemand({
      description: "Preciso de orientação para formalizar o grupo de artesãs.",
      capacity: "Outra",
      capacityOther: "Moradora que organiza o grupo de artesãs",
    })
    await page.getByRole("button", { name: "Enviar demanda" }).click()

    await expect(page.getByRole("status")).toHaveText(new RegExp(`Demanda registrada: ${DEMAND_CODE.source}`))
    await reloadDemands()
    expect(await sentCount()).toBe(before + 1)
  })

  test("CT12 - Condição \"Outra\" preenchida só com espaços é recusada", { tag: "@HU04" }, async () => {
    const before = await sentCount()
    await fillDemand({
      description: "Preciso de apoio para divulgar os produtos do grupo.",
      capacity: "Outra",
      capacityOther: "     ",
    })
    await page.getByRole("button", { name: "Enviar demanda" }).click()

    await expect(page.getByRole("status")).toHaveText("Confira os dados e tente novamente.")
    await reloadDemands()
    expect(await sentCount()).toBe(before)
  })
})
