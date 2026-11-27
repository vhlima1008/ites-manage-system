import { useRef, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { AuthShell } from "./components/AuthShell"
import { PageLoader } from "@/pages/auxiliary/PageLoader"
import { authApi } from "@/services/auth/auth.service"
import { webPaths } from "@/router/helpers/route-paths"

type ConfirmationStatus = "ready" | "checking" | "confirmed" | "invalid"

export default function DemandNotificationConfirmPage() {
  const [params] = useSearchParams()
  const token = params.get("token") ?? ""
  const [confirmation, setConfirmation] = useState<{
    token: string
    status: ConfirmationStatus
  }>(() => ({ token, status: token ? "ready" : "invalid" }))
  const status = confirmation.token === token
    ? confirmation.status
    : token
      ? "ready"
      : "invalid"
  const submitting = useRef<string | null>(null)

  async function confirmNotifications() {
    if (!token || submitting.current === token) return
    submitting.current = token
    setConfirmation({ token, status: "checking" })
    try {
      await authApi.confirmDemandNotifications(token)
      setConfirmation({ token, status: "confirmed" })
    } catch {
      setConfirmation({ token, status: "invalid" })
    }
  }

  return (
    <AuthShell
      eyebrow="Avisos de demandas"
      title={
        status === "confirmed"
          ? "Endereço confirmado"
          : status === "invalid"
            ? "Não foi possível confirmar"
            : status === "checking"
              ? "Confirmando endereço"
              : "Confirme os avisos"
      }
      description={
        status === "confirmed"
          ? "Os avisos sobre decisões iniciais estão ativados para este endereço. Você pode desativá-los nas configurações da conta."
          : status === "invalid"
            ? "O link expirou ou já foi utilizado. Solicite uma nova confirmação nas configurações da conta."
            : status === "checking"
              ? "Estamos validando o link enviado para seu endereço."
              : "Ao confirmar, você ativa avisos por e-mail sobre decisões iniciais das suas demandas."
      }
    >
      {status === "checking" ? (
        <PageLoader layout="content" label="Confirmando endereço" />
      ) : status === "ready" ? (
        <div className="text-center">
          <Button type="button" onClick={confirmNotifications}>
            Confirmar avisos
          </Button>
        </div>
      ) : (
        <div className="text-center">
          <Button render={<Link to={webPaths.accountSettings} />}>
            Configurações da conta
          </Button>
        </div>
      )}
    </AuthShell>
  )
}
