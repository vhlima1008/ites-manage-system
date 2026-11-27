import { useCallback, useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/context/auth/auth.context"
import { ItesWorkAreaLayout } from "./components/ItesWorkAreaLayout"
import "./ites.css"

type Demand = {
  id: string
  code: string
  service: string
  description: string
  status: string
  urgency: string
  capacity: string
  capacity_other: string | null
  requester_name: string
  requester_email: string | null
  public_answers: string | null
  organization_name: string | null
  review_notes: string | null
}

type IntakeAnswer = { label: string; value: string }

function intakeAnswers(serialized: string | null): IntakeAnswer[] {
  if (!serialized) return []
  try {
    const parsed: unknown = JSON.parse(serialized)
    return Array.isArray(parsed) ? parsed.filter((answer): answer is IntakeAnswer =>
      answer !== null && typeof answer === "object"
      && "label" in answer && typeof answer.label === "string"
      && "value" in answer && typeof answer.value === "string") : []
  } catch {
    return []
  }
}

const capacities: Record<string, string> = {
  GROUP: "Representante de grupo ou coletivo",
  FORUM: "Integrante de fórum",
  PARTNER: "Instituição parceira",
  OTHER: "Outra",
}

const statuses = ["", "Pendente", "Aceita para atendimento", "Em atendimento", "Concluída", "Recusada", "Cancelada"]

type DemandLoadResult = {
  rows: Demand[]
  message: string
  isError: boolean
}

export default function AdminDemandsPage() {
  const { accessToken } = useAuth()
  const [status, setStatus] = useState("")
  const [demands, setDemands] = useState<Demand[]>([])
  const [message, setMessage] = useState("")
  const [messageIsError, setMessageIsError] = useState(false)
  const [reason, setReason] = useState("")
  const [completion, setCompletion] = useState("")
  const [notes, setNotes] = useState("")
  const [selected, setSelected] = useState<string | null>(null)
  const [loadedStatus, setLoadedStatus] = useState<string | null>(null)
  const requestSequence = useRef(0)
  const loading = loadedStatus !== status
  const visibleDemands = loadedStatus === status ? demands : []

  const fetchDemands = useCallback(async (filterStatus: string): Promise<DemandLoadResult> => {
    const query = filterStatus ? `?status=${encodeURIComponent(filterStatus)}` : ""
    try {
      const response = await fetch(`/api/ites/demands/review${query}`, {
        headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
      })
      if (!response.ok) {
        return {
          rows: [],
          message: response.status === 403
            ? "Sua conta não tem permissão para consultar demandas nesta organização."
            : "Não foi possível carregar as demandas. Tente novamente em alguns instantes.",
          isError: true,
        }
      }
      return { rows: await response.json() as Demand[], message: "", isError: false }
    } catch {
      return {
        rows: [],
        message: "Não foi possível conectar à plataforma para carregar as demandas.",
        isError: true,
      }
    }
  }, [accessToken])

  const applyDemandResult = useCallback((result: DemandLoadResult, filterStatus: string) => {
    setDemands(result.rows)
    setMessage(result.message)
    setMessageIsError(result.isError)
    setLoadedStatus(filterStatus)
  }, [])

  useEffect(() => {
    const sequence = ++requestSequence.current
    void fetchDemands(status).then((result) => {
      if (sequence === requestSequence.current) applyDemandResult(result, status)
    })
    return () => {
      if (sequence === requestSequence.current) requestSequence.current += 1
    }
  }, [applyDemandResult, fetchDemands, status])

  async function reloadDemands() {
    const sequence = ++requestSequence.current
    const result = await fetchDemands(status)
    if (sequence === requestSequence.current) applyDemandResult(result, status)
  }

  async function classify(demandId: string) {
    const response = await fetch(`/api/ites/demands/${demandId}/classification`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ notes }),
    })
    setMessage(response.ok
      ? "Classificação salva."
      : response.status === 403 ? "Sua conta não tem permissão para classificar demandas."
        : "Não foi possível classificar a demanda.")
    setMessageIsError(!response.ok)
    if (response.ok) {
      setLoadedStatus(null)
      await reloadDemands()
    }
  }

  async function decide(demandId: string, nextStatus: string) {
    const response = await fetch(`/api/ites/demands/${demandId}/decision`, {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus, justification: reason, completionNote: completion || null }),
    })
    if (!response.ok) {
      setMessage(response.status === 403
        ? "Sua conta não tem permissão para decidir esta demanda."
        : "Não foi possível registrar a decisão. Confira a situação e os campos obrigatórios.")
      setMessageIsError(true)
      return
    }
    setReason("")
    setCompletion("")
    setSelected(null)
    setMessage("Decisão registrada.")
    setMessageIsError(false)
    setLoadedStatus(null)
    await reloadDemands()
  }

  return (
    <ItesWorkAreaLayout
      title="Gestão de demandas"
      description="Consulte as solicitações recebidas, registre classificações e acompanhe as decisões da equipe."
    >
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between" aria-label="Filtros de demandas">
        <label className="grid gap-1.5 text-sm font-medium" htmlFor="demand-status-filter">
          Filtrar por situação
          <select id="demand-status-filter" value={status} onChange={(event) => setStatus(event.target.value)}>
            {statuses.map((value) => <option key={value} value={value}>{value || "Todas as situações"}</option>)}
          </select>
        </label>
        <span role="status" className="text-sm text-muted-foreground">
          {loading ? "Carregando demandas…" : `${visibleDemands.length} ${visibleDemands.length === 1 ? "demanda" : "demandas"}`}
        </span>
      </section>

      {message ? <p role={messageIsError ? "alert" : "status"} className={messageIsError ? "rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive" : "text-sm text-muted-foreground"}>{message}</p> : null}

      {!loading && !messageIsError && visibleDemands.length === 0 ? (
        <section className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
          Nenhuma demanda corresponde à situação selecionada.
        </section>
      ) : null}

      {visibleDemands.map((demand) => {
        const answers = intakeAnswers(demand.public_answers)
        return (
        <article className="ites-card" key={demand.id}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold">{demand.code}</h2>
                <span className="rounded-full border px-2.5 py-1 text-xs font-medium">{demand.status}</span>
              </div>
              <p className="mt-2 whitespace-pre-wrap">{demand.description}</p>
              <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                <div><dt className="text-muted-foreground">Solicitante</dt><dd>{demand.requester_name}</dd></div>
                {demand.requester_email ? <div><dt className="text-muted-foreground">E-mail</dt><dd><a className="underline underline-offset-4" href={`mailto:${demand.requester_email}`}>{demand.requester_email}</a></dd></div> : null}
                <div><dt className="text-muted-foreground">Organização</dt><dd>{demand.organization_name || "Não informada"}</dd></div>
                <div><dt className="text-muted-foreground">Condição</dt><dd>{capacities[demand.capacity] ?? demand.capacity}{demand.capacity === "OTHER" && demand.capacity_other ? ` — ${demand.capacity_other}` : ""}</dd></div>
                <div><dt className="text-muted-foreground">Urgência</dt><dd>{({ LOW: "Baixa", MEDIUM: "Média", HIGH: "Alta" } as Record<string, string>)[demand.urgency] ?? demand.urgency}</dd></div>
                <div><dt className="text-muted-foreground">Serviço solicitado</dt><dd>{demand.service}</dd></div>
              </dl>
              {answers.length ? <dl className="mt-4 grid gap-2 border-t pt-4 text-sm">{answers.map((answer, index) => <div key={`${answer.label}-${index}`}><dt className="text-muted-foreground">{answer.label}</dt><dd className="whitespace-pre-wrap">{answer.value}</dd></div>)}</dl> : null}
              {demand.review_notes ? <p className="mt-3 text-sm"><strong>Classificação:</strong> {demand.review_notes}</p> : null}
            </div>
            <Button variant="outline" className="shrink-0" onClick={() => setSelected(selected === demand.id ? null : demand.id)}>
              {selected === demand.id ? "Fechar análise" : "Analisar demanda"}
            </Button>
          </div>

          {selected === demand.id ? (
            <div className="ites-form mt-6 border-t pt-5">
              <label>Classificação interna<textarea maxLength={2000} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Registre o contexto e os critérios usados na análise." /></label>
              <Button variant="outline" className="w-fit" onClick={() => void classify(demand.id)} disabled={!notes.trim()}>
                Salvar classificação
              </Button>
              <label>Justificativa da decisão<textarea required maxLength={2000} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="A justificativa será registrada no histórico da demanda." /></label>
              {demand.status === "Em atendimento" ? <label>Informação de conclusão<input value={completion} onChange={(event) => setCompletion(event.target.value)} placeholder="Descreva o resultado do atendimento." /></label> : null}
              <div className="ites-toolbar">
                {(demand.status === "Pendente" ? ["Aceita para atendimento", "Recusada", "Cancelada"]
                  : demand.status === "Aceita para atendimento" ? ["Em atendimento", "Cancelada"]
                    : demand.status === "Em atendimento" ? ["Concluída", "Cancelada"] : []).map((nextStatus) => (
                  <Button key={nextStatus} variant={nextStatus === "Recusada" || nextStatus === "Cancelada" ? "outline" : "default"}
                    disabled={!reason.trim() || (nextStatus === "Concluída" && !completion.trim())}
                    onClick={() => void decide(demand.id, nextStatus)}>
                    {nextStatus}
                  </Button>
                ))}
              </div>
            </div>
          ) : null}
        </article>
        )
      })}
    </ItesWorkAreaLayout>
  )
}
