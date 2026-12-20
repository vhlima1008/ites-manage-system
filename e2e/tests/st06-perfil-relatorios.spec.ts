import { expect, test } from "@playwright/test"
import { readFile } from "node:fs/promises"
import { apiToken, createDemand, createUser, grantRole } from "../helpers/api"
import { loginAndOpen } from "../helpers/ui"

test("CT26 - Solicitante edita e recarrega o perfil", { tag: "@HU03" }, async ({ page }) => {
  const user = await createUser("Perfil")
  await loginAndOpen(page, user, "/conta/configuracoes")
  await page.getByRole("button", { name: /^Conta Dados e exclusão/ }).click()
  const profile = page.getByRole("heading", { name: "Informações da conta" }).locator("..")
  await expect(profile.getByLabel("Nome", { exact: true })).toHaveValue(user.firstName)
  await profile.getByLabel("Nome", { exact: true }).fill("Nome atualizado")
  await profile.getByLabel("WhatsApp").fill("+55 21 99999-0000")
  const saved = page.waitForResponse(response =>
    response.url().endsWith("/api/auth/account/profile") && response.request().method() === "PUT",
  )
  await profile.getByRole("button", { name: "Salvar perfil" }).click()
  expect((await saved).status()).toBe(200)
  await page.reload()
  await page.getByRole("button", { name: /^Conta Dados e exclusão/ }).click()
  await expect(profile.getByLabel("Nome", { exact: true })).toHaveValue("Nome atualizado")
  await expect(profile.getByLabel("WhatsApp")).toHaveValue("+55 21 99999-0000")
})

test("CT27 - Administrador baixa um relatório individual em PDF", { tag: "@HU10" }, async ({ page }) => {
  const requester = await createUser("Relatorio")
  const demand = await createDemand(await apiToken(requester), "Solicitação para validar exportação do relatório")
  const admin = await createUser("AnalistaPdf")
  await grantRole(admin.id, "ADMINISTRATOR")
  await loginAndOpen(page, admin, "/administracao/indicadores")
  await page.getByLabel("Buscar").fill(demand.code)
  const row = page.getByRole("row").filter({ hasText: demand.code })
  await row.getByRole("button", { name: "Abrir" }).click()
  const dialog = page.getByRole("dialog", { name: "Relatório individual da demanda" })
  const download = page.waitForEvent("download")
  await dialog.getByRole("button", { name: "Baixar PDF" }).click()
  const file = await download
  expect(file.suggestedFilename()).toBe(`relatorio-${demand.code}.pdf`)
  expect((await readFile(await file.path())).subarray(0, 5).toString()).toBe("%PDF-")
})
