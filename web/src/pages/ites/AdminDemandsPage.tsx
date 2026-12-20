import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useAuth } from "@/context/auth/auth.context"
import "./ites.css"

type Demand = { id: string; code: string; description: string; status: string; urgency: string; first_name: string; last_name: string; organization_name: string | null; review_notes: string | null }
const statuses = ["", "Pendente", "Aceita para atendimento", "Em atendimento", "Concluída", "Recusada", "Cancelada"]
export default function AdminDemandsPage() {
  const { accessToken } = useAuth()
  const [status, setStatus] = useState("")
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(0)
  const [hasNext, setHasNext] = useState(false)
  const [revision, setRevision] = useState(0)
  const [queueError, setQueueError] = useState("")
  const [demands, setDemands] = useState<Demand[]>([])
  const [message, setMessage] = useState("")
  const [reason, setReason] = useState("")
  const [completion, setCompletion] = useState("")
  const [notes, setNotes] = useState("")
  const [selected, setSelected] = useState<string | null>(null)
  useEffect(() => {
    if (!accessToken) return
    const controller = new AbortController()
    const query = new URLSearchParams()
    if (status) query.set("status", status)
    if (search) query.set("search", search)
    if (page > 0) query.set("page", String(page))
    const suffix = query.size ? `?${query}` : ""
    fetch(`/api/ites/demands/review${suffix}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: controller.signal,
    })
      .then(async response => {
        if (!response.ok) throw new Error(response.status === 403
          ? "Você não tem permissão para consultar demandas."
          : "Não foi possível carregar a fila de demandas.")
        const rows = await response.json() as Demand[]
        if (controller.signal.aborted) return
        setDemands(rows)
        setHasNext(rows.length === 100)
        setQueueError("")
      })
      .catch((error: Error) => {
        if (controller.signal.aborted) return
        setDemands([])
        setHasNext(false)
        setQueueError(error.message)
      })
    return () => controller.abort()
  }, [accessToken, status, search, page, revision])
  async function classify(demandId: string) {
    const response = await fetch(`/api/ites/demands/${demandId}/classification`, { method: "PATCH", headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" }, body: JSON.stringify({ notes }) })
    setMessage(response.ok ? "Classificação salva." : "Não foi possível classificar a demanda.")
    if (response.ok) setRevision(current => current + 1)
  }
  async function decide(demandId: string, nextStatus: string) {
    const response = await fetch(`/api/ites/demands/${demandId}/decision`, { method: "POST", headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" }, body: JSON.stringify({ status: nextStatus, justification: reason, completionNote: completion || null }) })
    if (!response.ok) { setMessage("Decisão recusada. Confira permissão, situação e justificativa."); return }
    setReason(""); setCompletion(""); setSelected(null); setMessage("Decisão registrada."); setRevision(current => current + 1)
  }
  return <main className="ites-page"><header className="ites-header"><Link to="/">ITES · IFRJ Niterói</Link><nav><Link to="/demandas">Minhas demandas</Link><Link to="/administracao/indicadores">Indicadores e respostas</Link><Link to="/projects">Editor</Link></nav></header><h1>Gestão de demandas</h1>
    <label>Filtrar por situação <select value={status} onChange={event => { setStatus(event.target.value); setPage(0); setSelected(null) }}>{statuses.map(value => <option key={value} value={value}>{value || "Todas"}</option>)}</select></label>
    <label>Buscar demandas<input type="search" value={search} onChange={event => { setSearch(event.target.value); setPage(0); setSelected(null) }} /></label>
    {queueError && <p role="status">{queueError}</p>}
    {message && <p role="status">{message}</p>}
    {demands.map(demand => <article className="ites-card" key={demand.id}><h2>{demand.code}</h2><p>{demand.description}</p><p>Solicitante: {demand.first_name} {demand.last_name}</p><p>Organização: {demand.organization_name || "Não informada"}</p><p>Urgência: {demand.urgency} · Situação: {demand.status}</p>{demand.review_notes && <p>Classificação: {demand.review_notes}</p>}<button onClick={() => setSelected(demand.id)}>Analisar</button>
      {selected === demand.id && <div className="ites-form"><label>Classificação<input value={notes} onChange={event => setNotes(event.target.value)} /></label><button onClick={() => void classify(demand.id)}>Salvar classificação</button><label>Justificativa<textarea required value={reason} onChange={event => setReason(event.target.value)} /></label><label>Informação de conclusão<input value={completion} onChange={event => setCompletion(event.target.value)} /></label><div className="ites-toolbar">{(demand.status === "Pendente" ? ["Aceita para atendimento", "Recusada", "Cancelada"] : demand.status === "Aceita para atendimento" ? ["Em atendimento", "Cancelada"] : demand.status === "Em atendimento" ? ["Concluída", "Cancelada"] : []).map(next => <button key={next} onClick={() => void decide(demand.id,next)}>{next}</button>)}</div></div>}</article>)}
    {(page > 0 || hasNext) && <nav aria-label="Páginas da fila">
      <button disabled={page === 0} onClick={() => { setPage(current => current - 1); setSelected(null) }}>Anterior</button>
      <span>Página {page + 1}</span>
      <button disabled={!hasNext} onClick={() => { setPage(current => current + 1); setSelected(null) }}>Próxima</button>
    </nav>}
  </main>
}
