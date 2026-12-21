import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useAuth } from "@/context/auth/auth.context"
import { WorkAreaPageHeader } from "@/layout/WorkAreaPageHeader"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, X, Plus, ClipboardList, SearchX } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/motion/select"
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription, EmptyContent } from "@/components/ui/empty"
import { PageLoader } from "@/pages/auxiliary/PageLoader"
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"

type Demand = { id: string; code: string; description: string; status: string; service: string; decision_justification?: string | null }
const statuses: Record<string, string> = { PENDING: "Pendente", ACCEPTED: "Aceita para atendimento", IN_PROGRESS: "Em andamento", COMPLETED: "Concluída", REJECTED: "Rejeitada", CANCELLED: "Cancelada" }

export default function DemandsPage() {
  const { accessToken } = useAuth()
  const [selected, setSelected] = useState<Demand | null>(null)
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
  const filtered = Boolean(query.trim() || status)
  return <main id="tracking-main" className="mx-auto w-full max-w-[1500px] px-5 py-8 sm:px-8 lg:px-10">
    <WorkAreaPageHeader title="Minhas solicitações" description="Acompanhe o andamento dos pedidos enviados à equipe ITES." action={<Button className="w-full sm:w-auto" nativeButton={false} render={<Link to="/solicitar-demanda" />}><Plus aria-hidden="true" /> Nova solicitação</Button>} />
    <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative min-w-0 flex-1"><Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" /><Input type="search" aria-label="Pesquisar solicitações nesta página" placeholder="Pesquisar nesta página…" className="border-border bg-muted/50 pr-10 pl-9" value={query} onChange={event => setQuery(event.target.value)} />{query && <Button variant="ghost" size="icon-sm" aria-label="Limpar pesquisa" className="absolute top-1/2 right-1 -translate-y-1/2" onClick={() => setQuery("")}><X aria-hidden="true" /></Button>}</div>
      <Select value={status || "all"} onValueChange={value => setStatus(value === "all" ? "" : String(value))} className="sm:w-56"><SelectTrigger aria-label="Filtrar por situação" className="h-9 border-border bg-muted/50"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Todas as situações</SelectItem>{Object.entries(statuses).map(([value,label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent></Select>
      <span role="status" className="shrink-0 text-sm text-muted-foreground tabular-nums">{visible.length} {visible.length === 1 ? "resultado" : "resultados"}</span>
    </div>
    <section id="tracking-title" aria-label="Solicitações enviadas" aria-busy={loading}>
      {loading ? <PageLoader layout="content" label="Carregando solicitações" className="mt-6 min-h-72" /> : error || !visible.length ? <Empty className="mt-8" role={error ? "alert" : undefined}><EmptyHeader><EmptyMedia variant="icon">{filtered ? <SearchX aria-hidden="true" /> : <ClipboardList aria-hidden="true" />}</EmptyMedia><EmptyTitle><h2>{error || (filtered ? "Nenhuma solicitação encontrada" : "Você ainda não tem solicitações nesta página")}</h2></EmptyTitle><EmptyDescription>{error ? "Verifique sua conexão e tente novamente." : filtered ? "Altere os filtros ou limpe a pesquisa para ver as solicitações." : "Envie uma solicitação para acompanhar o atendimento por aqui."}</EmptyDescription></EmptyHeader><EmptyContent>{error ? <Button onClick={() => setRetry(value => value + 1)}>Tentar novamente</Button> : filtered ? <Button variant="outline" onClick={() => { setQuery(""); setStatus("") }}>Limpar filtros</Button> : <Button nativeButton={false} render={<Link to="/solicitar-demanda" />}>Nova solicitação</Button>}</EmptyContent></Empty> : <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{visible.map(demand => <article key={demand.id} className="flex min-w-0 flex-col rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40"><div className="flex items-center justify-between gap-2"><ClipboardList className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" /><Badge variant="secondary">{statuses[demand.status] ?? demand.status}</Badge></div><h2 className="mt-4 break-words font-semibold">{demand.code}</h2><p className="mt-1 text-sm text-muted-foreground">{demand.service}</p><p className="mt-3 line-clamp-3 break-words text-sm text-muted-foreground">{demand.description}</p><Button variant="outline" className="mt-5 w-full" onClick={() => setSelected(demand)}>Ver detalhes<span className="sr-only"> de {demand.code}</span></Button></article>)}</div>}
    </section>
    {(page > 0 || hasNext) && <nav className="mt-6 flex items-center justify-between gap-3" aria-label="Páginas das solicitações"><Button variant="outline" disabled={loading || page === 0} onClick={() => setPage(value => value - 1)}>Anterior</Button><span className="text-sm text-muted-foreground">Página {page + 1}</span><Button variant="outline" disabled={loading || !hasNext} onClick={() => setPage(value => value + 1)}>Próxima</Button></nav>}
    <Dialog open={selected !== null} onOpenChange={open => { if (!open) setSelected(null) }}><DialogContent className="max-h-[85svh] overflow-y-auto sm:max-w-xl"><DialogTitle>{selected?.code}</DialogTitle><DialogDescription>{selected?.service} · {selected ? statuses[selected.status] ?? selected.status : ""}</DialogDescription><dl className="grid gap-5 text-sm"><div><dt className="font-semibold">Sua solicitação</dt><dd className="mt-2 whitespace-pre-wrap break-words leading-relaxed text-muted-foreground">{selected?.description}</dd></div><div><dt className="font-semibold">Resposta da equipe</dt><dd className="mt-2 whitespace-pre-wrap break-words text-muted-foreground">{selected?.decision_justification || "Nenhuma decisão registrada até o momento."}</dd></div></dl></DialogContent></Dialog>
  </main>
}
