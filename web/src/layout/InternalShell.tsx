import type { ReactNode } from "react"
import { Link, Outlet, useLocation } from "react-router-dom"
import { useAuth } from "@/context/auth/auth.context"
import { webPaths } from "@/router/helpers/route-paths"

const navigation = [
  { label: "Portal público", to: "/" },
  { label: "Minhas demandas", to: "/internal/demandas" },
  { label: "Fila de atendimento", to: "/internal/administracao/demandas" },
  { label: "Indicadores e respostas", to: "/internal/administracao/indicadores" },
  { label: "Permissões", to: "/internal/administracao/permissoes" },
  { label: "Projetos e páginas", to: webPaths.projects },
]

/** Shared left navigation for the ITES operational workspace. */
export function InternalShell({ children }: { children?: ReactNode }) {
  const location = useLocation()
  const { user } = useAuth()
  return (
    <div className="ites-internal-shell">
      <aside className="ites-internal-sidebar" aria-label="Navegação interna">
        <Link className="ites-internal-brand" to="/">ITES <span>IFRJ Niterói</span></Link>
        <nav aria-label="Área de trabalho">
          {navigation.map((item) => {
            const active = item.to === "/"
              ? location.pathname === "/"
              : location.pathname === item.to || location.pathname.startsWith(`${item.to}/`)
            return <Link key={item.to} to={item.to} aria-current={active ? "page" : undefined} className={active ? "is-active" : undefined}>{item.label}</Link>
          })}
        </nav>
        <p className="ites-internal-account">{user ? `${user.firstName} ${user.lastName}` : "Conta autenticada"}</p>
      </aside>
      <div className="ites-internal-content">{children ?? <Outlet />}</div>
    </div>
  )
}
