import { useCallback, useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/context/auth/auth.context"
import { authApi } from "@/services/auth/auth.service"
import type { DemandNotificationPreference } from "@/types/auth/auth.types"

export function DemandNotificationSettings() {
  const { accessToken } = useAuth()
  const [preference, setPreference] = useState<DemandNotificationPreference | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState("")
  const [error, setError] = useState("")

  const loadPreference = useCallback(async () => {
    if (!accessToken) return
    setPreference(await authApi.demandNotificationPreference(accessToken))
  }, [accessToken])

  useEffect(() => {
    let active = true
    if (!accessToken) return

    authApi
      .demandNotificationPreference(accessToken)
      .then((value) => {
        if (active) setPreference(value)
      })
      .catch(() => {
        if (active) setError("Não foi possível carregar as notificações da conta.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [accessToken])

  async function requestConfirmation() {
    if (!accessToken) return
    setBusy(true)
    setNotice("")
    setError("")
    try {
      await authApi.requestDemandNotificationConfirmation(accessToken)
      const latest = await authApi.demandNotificationPreference(accessToken)
      setPreference(latest)
      setNotice(
        !latest.deliveryAvailable
          ? "O envio de e-mail está indisponível no momento. Nenhuma nova confirmação foi solicitada."
          : latest.confirmationPending
            ? `A confirmação foi solicitada para ${latest.email}. Verifique sua caixa de entrada e spam; se não receber a mensagem, tente enviar outro link.`
            : "Não foi possível enviar o link agora. Tente novamente mais tarde.",
      )
    } catch {
      setError("Não foi possível solicitar a confirmação do endereço. Tente novamente.")
    } finally {
      setBusy(false)
    }
  }

  async function disableNotifications() {
    if (!accessToken) return
    setBusy(true)
    setNotice("")
    setError("")
    try {
      await authApi.disableDemandNotifications(accessToken)
      await loadPreference()
      setNotice("Os avisos por e-mail foram desativados.")
    } catch {
      setError("Não foi possível desativar os avisos. Tente novamente.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <section
      aria-labelledby="demand-notifications-heading"
      className="rounded-xl border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h3 id="demand-notifications-heading" className="font-semibold">
            Avisos sobre suas demandas
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Receba um aviso quando uma decisão inicial estiver disponível na sua área de solicitações. A confirmação do e-mail também ativa esta opção.
          </p>
          {preference ? (
            <p className="mt-3 break-all text-sm text-foreground">{preference.email}</p>
          ) : null}
        </div>

        {!preference ? null : preference.enabled ? (
          <Button
            type="button"
            variant="outline"
            disabled={busy || loading}
            onClick={disableNotifications}
          >
            Desativar avisos
          </Button>
        ) : (
          <Button
            type="button"
            disabled={busy || loading || !preference?.deliveryAvailable}
            onClick={requestConfirmation}
          >
            {preference?.confirmationPending
              ? "Enviar outro link"
              : "Enviar confirmação para ativar"}
          </Button>
        )}
      </div>

      <div className="mt-4 min-h-5 text-sm" aria-live="polite">
        {loading ? (
          <p className="text-muted-foreground">Carregando preferência…</p>
        ) : !preference ? null : preference.enabled ? (
          <p className="text-foreground">
            Avisos ativados para este endereço.
            {!preference.deliveryAvailable
              ? " O serviço de e-mail está indisponível no momento."
              : ""}
          </p>
        ) : !preference.deliveryAvailable ? (
          <p className="text-muted-foreground">
            O serviço de e-mail está indisponível; não é possível enviar uma confirmação agora.
          </p>
        ) : preference.confirmationPending ? (
          <p className="text-muted-foreground">
            Confirmação pendente. Verifique sua caixa de entrada e spam para ativar os avisos.
          </p>
        ) : preference.addressConfirmed ? (
          <p className="text-muted-foreground">
            Este endereço foi confirmado antes. Confirme o link atual para ativar os avisos.
          </p>
        ) : (
          <p className="text-muted-foreground">
            Confirme que este endereço pertence a você para ativar a preferência.
          </p>
        )}
        {notice ? <p className="mt-2 text-foreground" role="status">{notice}</p> : null}
        {error ? <p className="mt-2 text-destructive" role="alert">{error}</p> : null}
      </div>
    </section>
  )
}
