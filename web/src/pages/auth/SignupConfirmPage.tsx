import { Link } from "react-router-dom"
import { webPaths } from "@/router/helpers/route-paths"
import { AuthShell } from "./components/AuthShell"

export default function SignupConfirmPage() {
  return (
    <AuthShell
      eyebrow="Acesso à plataforma"
      title="Cadastro interno"
      description="Links de criação de conta não estão disponíveis. A equipe administradora provisiona as contas da plataforma."
      footer={
        <Link to={webPaths.login} className="font-semibold text-primary hover:underline">
          Entrar
        </Link>
      }
    >
      <p className="rounded-lg bg-primary/10 p-4 text-sm text-foreground">
        Convites de organização são aceitos por contas existentes; eles não criam nem provisionam contas.
      </p>
    </AuthShell>
  )
}
