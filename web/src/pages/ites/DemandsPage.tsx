import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useAuth } from "@/context/auth/auth.context"
import { WorkAreaPageHeader } from "@/layout/WorkAreaPageHeader"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import "./ites.css"

type Demand = { id: string; code: string; description: string; status: string; service: string; decision_justification?: string | null }
const statuses: Record<string, string> = { PENDING: "Pendente", ACCEPTED: "Aceita para atendimento", IN_PROGRESS: "Em andamento", COMPLETED: "Concluída", REJECTED: "Rejeitada", CANCELLED: "Cancelada" }

export default function DemandsPage() {
  const { accessToken } = useAuth()
  const [demands, setDemands] = useState<Demand[]>([])
  const [page, setPage] = useState(0)
  const [hasNext, setHasNext] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [retry, setRetry] = useState(0)
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState("")
  useEffect(() => {
    if (!accessToken) return
    const controller = new AbortController()
    setLoading(true); setError("")
    fetch(`/api/ites/demands?page=${page}`, { headers: { Authorization: `Bearer ${accessToken}` }, signal: controller.signal })
      .then(response => response.ok ? response.json() as Promise<Demand[]> : Promise.reject())
      .then(rows => { if (!controller.signal.aborted) { setDemands(rows); setHasNext(rows.length === 100) } })
      .catch(() => { if (!controller.signal.aborted) setError("Não foi possível carregar suas solicitações.") })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [accessToken, page, retry])
  const visible = demands.filter(demand => (!status || demand.status === status) && `${demand.code} ${demand.description} ${demand.service}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))
  return <main className="min-h-full bg-background p-5 text-foreground sm:p-8">
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <WorkAreaPageHeader title="Minhas solicitações" description="Consulte o andamento e as decisões da equipe sobre seus pedidos." action={<Button nativeButton={false} render={<Link to="/solicitar-demanda" />}>Nova solicitação</Button>} />
      <section className="rounded-xl border bg-card p-4 sm:p-6" aria-labelledby="tracking-title">
        <div className="mb-5"><h2 id="tracking-title" className="text-lg font-semibold">Solicitações enviadas</h2><p className="mt-1 text-sm text-muted-foreground">Somente suas solicitações são exibidas. Abra um item para consultar os detalhes.</p></div>
        <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_240px]">
          <label className="grid gap-2 text-sm font-medium">Buscar nesta página<Input value={query} onChange={event => setQuery(event.target.value)} placeholder="Código ITES, serviço ou descrição" /></label>
          <label className="grid gap-2 text-sm font-medium">Situação<select className="h-9 rounded-lg border border-input bg-background px-3 text-sm" value={status} onChange={event => setStatus(event.target.value)}><option value="">Todas as situações</option>{Object.entries(statuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        </div>
        {loading ? <p role="status" className="py-12 text-center text-muted-foreground">Carregando solicitações…</p> : error ? <div role="alert" className="rounded-lg border border-destructive/30 p-5"><p>{error}</p><Button className="mt-3" variant="outline" onClick={() => setRetry(value => value + 1)}>Tentar novamente</Button></div> : visible.length ? <div className="divide-y rounded-lg border">{visible.map(demand => <details key={demand.id} className="group p-4 open:bg-muted/30">
          <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-primary"><div><span className="font-semibold">{demand.code}</span><p className="mt-1 text-sm text-muted-foreground">{demand.service}</p></div><div className="flex items-center gap-3"><Badge variant="secondary">{statuses[demand.status] ?? demand.status}</Badge><span className="text-xs text-muted-foreground group-open:hidden">Ver detalhes</span></div></summary>
          <dl className="mt-5 grid gap-4 border-t pt-4 text-sm"><div><dt className="font-medium">Sua solicitação</dt><dd className="mt-1 whitespace-pre-wrap break-words leading-relaxed text-muted-foreground">{demand.description}</dd></div><div><dt className="font-medium">Resposta da equipe</dt><dd className="mt-1 whitespace-pre-wrap break-words text-muted-foreground">{demand.decision_justification || "Nenhuma decisão registrada até o momento."}</dd></div></dl>
        </details>)}</div> : <div className="rounded-lg border border-dashed px-6 py-12 text-center"><h3 className="font-medium">{demands.length ? "Nenhuma solicitação corresponde aos filtros" : "Nenhuma solicitação nesta página"}</h3><p className="mt-2 text-sm text-muted-foreground">{demands.length ? "Altere a busca ou a situação para ver outros resultados." : "Use Nova solicitação para enviar um pedido à equipe ITES."}</p></div>}
        {(page > 0 || hasNext) && <nav className="mt-5 flex items-center justify-between gap-3" aria-label="Páginas das solicitações"><Button variant="outline" disabled={loading || page === 0} onClick={() => setPage(value => value - 1)}>Anterior</Button><span className="text-sm text-muted-foreground">Página {page + 1}</span><Button variant="outline" disabled={loading || !hasNext} onClick={() => setPage(value => value + 1)}>Próxima</Button></nav>}
      </section>
    </div>
  </main>
}
