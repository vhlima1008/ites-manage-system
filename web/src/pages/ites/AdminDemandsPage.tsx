import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useAuth } from "@/context/auth/auth.context"
import "./ites.css"

type Demand = {
  id: string
  code: string
  service: string
  description: string
  status: string
  urgency: string
  first_name: string
  last_name: string
  organization_name: string | null
  review_notes: string | null
  completion_note: string | null
  assignee_id: string | null
  assignee_name: string | null
}
type HistoryItem = {
  id: string
  first_name: string
  last_name: string
  old_status: string
  new_status: string
  justification: string
  occurred_at: string
}

type Reviewer = { id: string; first_name: string; last_name: string }
type ClassificationEvent = Pick<HistoryItem, "id" | "first_name" | "last_name" | "occurred_at"> & {
  previous_notes: string | null
  notes: string
}

const transitions: Record<string, string[]> = {
  Pendente: ["Aceita para atendimento", "Recusada", "Cancelada"],
  "Aceita para atendimento": ["Em atendimento", "Cancelada"],
  "Em atendimento": ["Concluída", "Cancelada"],
}
const statuses = [...Object.keys(transitions), "Concluída", "Recusada", "Cancelada"]
const urgencies: Record<string, string> = { LOW: "Baixa", MEDIUM: "Média", HIGH: "Alta" }

function DemandReview({ demand, token, userId, permissions, refresh, notify }: {
  demand: Demand
  token: string
  userId: string | undefined
  permissions: string[]
  refresh: (close: boolean) => void
  notify: (message: string) => void
}) {
  const [notes, setNotes] = useState(demand.review_notes ?? "")
  const [reason, setReason] = useState("")
  const [completion, setCompletion] = useState("")
  const [busy, setBusy] = useState(false)
  const [history, setHistory] = useState<HistoryItem[] | null>(null)
  const [classificationHistory, setClassificationHistory] = useState<ClassificationEvent[] | null>(null)
  const [reviewers, setReviewers] = useState<Reviewer[] | null>(null)
  const [reviewersError, setReviewersError] = useState(false)
  const [assignee, setAssignee] = useState(demand.assignee_id ?? "")
  const canAssign = permissions.includes("demands.assign")
  const [historyError, setHistoryError] = useState(false)
  const [historyRetry, setHistoryRetry] = useState(0)
  const nextStatuses = transitions[demand.status] ?? []

  useEffect(() => {
    const controller = new AbortController()
    const options = { headers: { Authorization: `Bearer ${token}` }, signal: controller.signal }
    const base = `/api/ites/demands/${demand.id}`
    Promise.all([fetch(`${base}/history`, options), fetch(`${base}/classification/history`, options)])
      .then(async ([decisions, classifications]) => {
        if (!decisions.ok || !classifications.ok) throw new Error()
        const items = await decisions.json() as HistoryItem[]
        const changes = await classifications.json() as ClassificationEvent[]
        if (!controller.signal.aborted) {
          setHistory(items)
          setClassificationHistory(changes)
          setHistoryError(false)
        }
      }).catch(() => {
        if (!controller.signal.aborted) setHistoryError(true)
      })
    return () => controller.abort()
  }, [demand.id, token, historyRetry])

  useEffect(() => {
    if (!canAssign) return
    const controller = new AbortController()
    fetch("/api/ites/demands/review/assignees", {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    }).then(async response => {
      if (!response.ok) throw new Error()
      const options = await response.json() as Reviewer[]
      if (!controller.signal.aborted) {
        setReviewers(options)
        setReviewersError(false)
      }
    }).catch(() => {
      if (!controller.signal.aborted) setReviewersError(true)
    })
    return () => controller.abort()
  }, [canAssign, token])

  async function assign(assigneeId: string | null) {
    setBusy(true)
    notify("")
    try {
      const response = await fetch(`/api/ites/demands/${demand.id}/assignment`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ assigneeId, expectedAssigneeId: demand.assignee_id }),
      })
      if (response.ok) {
        notify(assigneeId ? "Responsável atualizado." : "Demanda liberada.")
        refresh(true)
      } else if (response.status === 409) {
        notify("A atribuição ou a situação mudou. Confira a fila atualizada.")
        refresh(true)
      } else {
        notify("Não foi possível alterar o responsável. Confira a permissão e a disponibilidade da equipe.")
      }
    } catch {
      notify("Não foi possível confirmar a atribuição. Atualize a fila antes de tentar novamente.")
    } finally {
      setBusy(false)
    }
  }

  async function save(action: "classification" | "decision", nextStatus?: string) {
    const isDecision = action === "decision"
    if (isDecision && (!reason.trim() || (nextStatus === "Concluída" && !completion.trim()))) {
      notify("Decisão recusada. Confira permissão, situação e justificativa.")
      return
    }
    if (!isDecision && !notes.trim()) {
      notify("Informe a classificação antes de salvar.")
      return
    }
    setBusy(true)
    notify("")
    try {
      const response = await fetch(`/api/ites/demands/${demand.id}/${action}`, {
        method: isDecision ? "POST" : "PATCH",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(isDecision ? {
          status: nextStatus, expectedStatus: demand.status, justification: reason,
          completionNote: nextStatus === "Concluída" ? completion : null,
        } : { notes }),
      })
      if (response.status === 409) {
        notify("A situação da demanda mudou. Abra a análise novamente.")
        refresh(true)
      } else if (response.ok) {
        notify(isDecision ? "Decisão registrada." : "Classificação salva.")
        if (!isDecision) setHistoryRetry(count => count + 1)
        refresh(isDecision)
      } else if (response.status === 403) {
        notify("Você não tem permissão para realizar esta ação.")
      } else {
        notify(isDecision ? "Decisão recusada. Confira permissão, situação e justificativa."
          : "Não foi possível classificar a demanda.")
      }
    } catch {
      notify("Não foi possível confirmar a operação. Atualize a fila antes de tentar novamente.")
    } finally {
      setBusy(false)
    }
  }

  return <div className="ites-form">
    {permissions.includes("demands.review") && nextStatuses.length > 0 && <div>
      {canAssign ? <>
        <label>Responsável pela análise
          <select value={assignee} disabled={!reviewers || busy} onChange={event => setAssignee(event.target.value)}>
            <option value="">Sem responsável</option>
            {demand.assignee_id && !reviewers?.some(item => item.id === demand.assignee_id) &&
              <option value={demand.assignee_id}>{demand.assignee_name}</option>}
            {reviewers?.map(item => <option key={item.id} value={item.id}>{item.first_name} {item.last_name}</option>)}
          </select>
        </label>
        {reviewersError && <p>Não foi possível carregar os responsáveis. Feche e reabra a análise para tentar novamente.</p>}
        <button disabled={!reviewers || busy || assignee === (demand.assignee_id ?? "")}
          onClick={() => void assign(assignee || null)}>Salvar responsável</button>
      </> : userId && (!demand.assignee_id || demand.assignee_id === userId) &&
        <button disabled={busy} onClick={() => void assign(demand.assignee_id ? null : userId)}>
          {demand.assignee_id ? "Liberar demanda" : "Assumir demanda"}
        </button>}
    </div>}
    {permissions.includes("demands.review") && <div>
      <label>Classificação<input maxLength={2000} value={notes} onChange={event => setNotes(event.target.value)} /></label>
      <button disabled={busy} onClick={() => void save("classification")}>Salvar classificação</button>
    </div>}
    {permissions.includes("demands.decide") && nextStatuses.length > 0 && <div>
      <label>Justificativa<textarea required value={reason} onChange={event => setReason(event.target.value)} /></label>
      {nextStatuses.includes("Concluída") && <label>Informação de conclusão
        <input value={completion} onChange={event => setCompletion(event.target.value)} />
      </label>}
      <div className="ites-toolbar">{nextStatuses.map(status =>
        <button key={status} disabled={busy} onClick={() => void save("decision", status)}>{status}</button>,
      )}</div>
    </div>}
    <div>
      <h3>Histórico de decisões</h3>
      {demand.completion_note && <p>Conclusão: {demand.completion_note}</p>}
      {historyError ? <p>Não foi possível carregar o histórico. <button onClick={() => {
        setHistoryError(false)
        setHistoryRetry(count => count + 1)
      }}>Tentar novamente</button></p>
        : history === null ? <p>Carregando histórico…</p>
        : history.length === 0 ? <p>Nenhuma decisão registrada.</p>
        : <ol>{history.map(item => <li key={item.id}>
          <p><strong>{item.old_status} → {item.new_status}</strong></p>
          <p>{item.justification}</p>
          <small>{item.first_name} {item.last_name} · <time dateTime={item.occurred_at}>
            {new Date(item.occurred_at).toLocaleString("pt-BR")}
          </time></small>
        </li>)}</ol>}
    </div>
    {!historyError && classificationHistory && <div>
      <h3>Histórico de classificação</h3>
      {classificationHistory.length === 0 ? <p>Nenhuma alteração de classificação registrada.</p>
        : <ol>{classificationHistory.map(item => <li key={item.id}>
          {item.previous_notes && <p>Antes: {item.previous_notes}</p>}
          <p>Depois: {item.notes}</p>
          <small>{item.first_name} {item.last_name} · <time dateTime={item.occurred_at}>
            {new Date(item.occurred_at).toLocaleString("pt-BR")}
          </time></small>
        </li>)}</ol>}
    </div>}
  </div>
}

export default function AdminDemandsPage() {
  const { accessToken, user } = useAuth()
  const [status, setStatus] = useState("")
  const [assignment, setAssignment] = useState("all")
  const [sort, setSort] = useState("newest")
  const [urgency, setUrgency] = useState("")
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(0)
  const [hasNext, setHasNext] = useState(false)
  const [revision, setRevision] = useState(0)
  const [queueError, setQueueError] = useState("")
  const [demands, setDemands] = useState<Demand[]>([])
  const [message, setMessage] = useState("")
  const [selected, setSelected] = useState<string | null>(null)
  const [requestInProgress, setRequestInProgress] = useState(true)
  const [permissions, setPermissions] = useState<{ token: string; grants: string[] } | null>(null)
  const grants = permissions?.token === accessToken ? permissions?.grants ?? [] : []

  useEffect(() => {
    if (!accessToken) return
    const controller = new AbortController()
    const headers = { Authorization: `Bearer ${accessToken}` }
    fetch("/api/ites/me/permissions", { headers, signal: controller.signal })
      .then(async response => {
        if (!response.ok) return
        const grants = await response.json() as string[]
        if (!controller.signal.aborted) setPermissions({ token: accessToken, grants })
      })
      .catch(() => {})
    return () => controller.abort()
  }, [accessToken])

  useEffect(() => {
    if (!accessToken) return
    const controller = new AbortController()
    const query = new URLSearchParams()
    if (status) query.set("status", status)
    if (urgency) query.set("urgency", urgency)
    if (search) query.set("search", search)
    if (assignment !== "all") query.set("assignment", assignment)
    if (sort !== "newest") query.set("sort", sort)
    if (page > 0) query.set("page", String(page))
    const suffix = query.size ? `?${query}` : ""
    async function load() {
      setRequestInProgress(true)
      setQueueError("")
      try {
        const response = await fetch(`/api/ites/demands/review${suffix}`, {
          headers: { Authorization: `Bearer ${accessToken}` },
          signal: controller.signal,
        })
        if (!response.ok) throw new Error(response.status === 403
          ? "Você não tem permissão para consultar demandas."
          : "Não foi possível carregar a fila de demandas.")
        const rows = await response.json() as Demand[]
        if (controller.signal.aborted) return
        if (rows.length === 0 && page > 0) {
          setPage(page - 1)
          return
        }
        setDemands(rows)
        setHasNext(response.headers.get("X-Has-Next-Page") === "true")
        setRequestInProgress(false)
      } catch (error) {
        if (controller.signal.aborted) return
        setDemands([])
        setHasNext(false)
        setQueueError(error instanceof Error ? error.message : "Não foi possível carregar a fila de demandas.")
        setRequestInProgress(false)
      }
    }
    void load()
    return () => controller.abort()
  }, [accessToken, status, urgency, search, assignment, sort, page, revision])

  function resetSelection() {
    setPage(0)
    setSelected(null)
    setMessage("")
  }

  return <main className="ites-page">
    <header className="ites-header"><Link to="/">ITES · IFRJ Niterói</Link><nav>
      <Link to="/internal/demandas">Minhas demandas</Link>
      {grants.includes("analytics.view") && <Link to="/internal/administracao/indicadores">Indicadores e respostas</Link>}
      {grants.includes("builder.access") && <Link to="/internal/projects">Editor</Link>}
      <Link to="/tutorial#equipe">Tutorial</Link>
    </nav></header>
    <section className="ites-queue">
      <h1>Gestão de demandas</h1>
      <div className="ites-form ites-queue-filters">
        <label>Filtrar por situação
          <select value={status} onChange={event => { setStatus(event.target.value); resetSelection() }}>
            <option value="">Todas</option>
            {statuses.map(value => <option key={value}>{value}</option>)}
          </select>
        </label>
        <label>Filtrar por urgência
          <select value={urgency} onChange={event => { setUrgency(event.target.value); resetSelection() }}>
            <option value="">Todas</option>
            {Object.entries(urgencies).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label>Filtrar por responsável
          <select value={assignment} onChange={event => { setAssignment(event.target.value); resetSelection() }}>
            <option value="all">Todas</option>
            <option value="mine">Minhas análises</option>
            <option value="unassigned">Sem responsável</option>
          </select>
        </label>
        <label>Ordenar demandas
          <select value={sort} onChange={event => { setSort(event.target.value); resetSelection() }}>
            <option value="newest">Mais recentes</option>
            <option value="oldest">Mais antigas</option>
            <option value="urgency">Maior urgência</option>
          </select>
        </label>
        <label>Buscar demandas
          <input type="search" maxLength={200} placeholder="Código, serviço ou solicitante" value={search}
            onChange={event => { setSearch(event.target.value); resetSelection() }} />
        </label>
      </div>
      {queueError ? <p role="status">{queueError}</p> : message && <p role="status">{message}</p>}
      {queueError && <button onClick={() => setRevision(current => current + 1)}>Recarregar fila</button>}
      {requestInProgress && <p>Carregando demandas…</p>}
      {!requestInProgress && !queueError && demands.length === 0 && <p>Nenhuma demanda encontrada.</p>}
      {demands.map(demand => <article className="ites-card" key={demand.id} hidden={requestInProgress && !selected}>
        <h2>{demand.code}</h2>
        <p>{demand.description}</p>
        <p>Serviço: {demand.service} · Urgência: {urgencies[demand.urgency] ?? demand.urgency}</p>
        <p>Solicitante: {demand.first_name} {demand.last_name}</p>
        <p>Organização: {demand.organization_name || "Não informada"}</p>
        <p>Situação: {demand.status}</p>
        <p>Responsável: {demand.assignee_name ?? "Sem responsável"}</p>
        {demand.review_notes && <p>Classificação: {demand.review_notes}</p>}
        <button aria-expanded={selected === demand.id} onClick={() => {
          setSelected(selected === demand.id ? null : demand.id)
          setMessage("")
        }}>{selected === demand.id ? "Fechar análise" : "Analisar"}</button>
        {selected === demand.id && accessToken && <DemandReview
          demand={demand} token={accessToken} userId={user?.id} permissions={grants} notify={setMessage} refresh={close => {
            if (close) setSelected(current => current === demand.id ? null : current)
            setRevision(current => current + 1)
          }} />}
      </article>)}
      {(page > 0 || hasNext) && <nav className="ites-toolbar" aria-label="Páginas da fila">
        <button disabled={page === 0 || requestInProgress} onClick={() => { setPage(page - 1); setSelected(null) }}>Anterior</button>
        <span>Página {page + 1}</span>
        <button disabled={!hasNext || requestInProgress} onClick={() => { setPage(page + 1); setSelected(null) }}>Próxima</button>
      </nav>}
    </section>
  </main>
}
