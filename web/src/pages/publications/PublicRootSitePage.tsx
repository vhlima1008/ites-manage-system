import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import PublicSitePage from "./PublicSitePage"
import PortalPage from "@/pages/ites/PortalPage"

export default function PublicRootSitePage({ portalFallback = false }: { portalFallback?: boolean }) {
  const [key, setKey] = useState<string | null>(null)
  const [resolved, setResolved] = useState(false)
  useEffect(() => {
    let current = true
    fetch("/api/public/site/key")
      .then((response) => response.ok ? response.json() as Promise<{ publicKey: string }> : null)
      .then((result) => { if (current) { setKey(result?.publicKey ?? null); setResolved(true) } })
      .catch(() => { if (current) setResolved(true) })
    return () => { current = false }
  }, [])
  if (key) return <PublicSitePage rootKey={key} />
  if (!resolved) return <main className="grid min-h-svh place-items-center">Carregando página…</main>
  if (portalFallback) return <PortalPage />
  return <main className="grid min-h-svh place-items-center p-6 text-center"><div><h1 className="text-2xl font-semibold">Página não encontrada.</h1><p className="mt-2">O endereço não corresponde a uma página publicada.</p><Link className="mt-4 inline-block underline" to="/">Voltar ao portal institucional</Link></div></main>
}
