import { Link } from "react-router-dom"
import { webPaths } from "@/router/helpers/route-paths"
import { AuthShell } from "./components/AuthShell"

export default function SignupPage() {
  return (
    <AuthShell
      eyebrow="Acesso à plataforma"
      title="Cadastro interno"
      description="A criação de contas é feita pela equipe administradora da ITES."
      footer={
        <>
          Já tem uma conta?{" "}
          <Link to={webPaths.login} className="font-semibold text-primary hover:underline">
            Entrar
          </Link>
        </>
      }
    >
      <p className="rounded-lg bg-primary/10 p-4 text-sm text-foreground">
        Se você precisa de uma conta, procure a equipe administradora. Convites de organização vinculam contas já existentes.
      </p>
    </AuthShell>
  )
}
