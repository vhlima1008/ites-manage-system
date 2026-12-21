import { useState } from "react"
import type { BlockProps } from "@/utils/blocks/types"
import { BlockFrame } from "@/utils/blocks/shared/BlockFrame"

type SavedDemand = { capacity?: string; capacityOther?: string; service?: string; urgency?: string; description?: string }
const draftKey = "ites-public-demand-draft-v1"

function readDraft(): SavedDemand {
  try {
    const value = sessionStorage.getItem(draftKey)
    return value ? JSON.parse(value) as SavedDemand : {}
  } catch { return {} }
}

export function ItesDemandFormBlock({ props }: { props: BlockProps }) {
  const [draft] = useState(readDraft)
  const [capacity, setCapacity] = useState(draft.capacity ?? "GROUP")
  return <BlockFrame props={props} dataBlockId="ites-public-demand-form">
    <section className="builder-block bg-background px-5 py-12 text-foreground sm:px-8" aria-labelledby="ites-demand-form-title">
      <div className="mx-auto max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">{props.eyebrow}</p>
        <h1 id="ites-demand-form-title" className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{props.title}</h1>
        <p className="mt-3 text-muted-foreground">{props.description}</p>
        <form data-ites-demand-form="true" className="mt-8 grid gap-5 rounded-2xl border border-border bg-card p-5 sm:p-7">
          <label className="grid gap-2 text-sm font-medium">Condição da solicitação
            <select name="capacity" value={capacity} onChange={(event) => setCapacity(event.currentTarget.value)} required className="h-11 rounded-lg border border-input bg-background px-3 text-base">
              <option value="GROUP">Representante de grupo ou coletivo</option><option value="FORUM">Integrante de fórum</option><option value="PARTNER">Instituição parceira</option><option value="OTHER">Outra</option>
            </select>
          </label>
          {capacity === "OTHER" ? <label className="grid gap-2 text-sm font-medium">Descreva sua condição
            <input name="capacityOther" defaultValue={draft.capacityOther ?? ""} required maxLength={200} className="h-11 rounded-lg border border-input bg-background px-3 text-base" />
          </label> : null}
          <label className="grid gap-2 text-sm font-medium">Serviço solicitado
            <select name="service" defaultValue={draft.service ?? "Formação"} required className="h-11 rounded-lg border border-input bg-background px-3 text-base">
              <option>Formação</option><option>Comunicação</option><option>Apoio administrativo</option><option>Comercialização</option><option>Eventos</option><option>Parceria</option><option>Outro</option>
            </select>
          </label>
          <label className="grid gap-2 text-sm font-medium">Urgência
            <select name="urgency" defaultValue={draft.urgency ?? "MEDIUM"} required className="h-11 rounded-lg border border-input bg-background px-3 text-base">
              <option value="LOW">Baixa</option><option value="MEDIUM">Média</option><option value="HIGH">Alta</option>
            </select>
          </label>
          <label className="grid gap-2 text-sm font-medium">Descreva sua necessidade
            <textarea name="description" defaultValue={draft.description ?? ""} minLength={10} maxLength={5000} required rows={6} className="rounded-lg border border-input bg-background px-3 py-2 text-base" aria-describedby="ites-demand-help" />
          </label>
          <p id="ites-demand-help" className="text-sm text-muted-foreground">A solicitação será enviada depois que você entrar na plataforma. O texto ficará salvo nesta sessão.</p>
          <p data-demand-submit-status role="status" className="text-sm" aria-live="polite" />
          <button type="submit" className="min-h-11 rounded-lg bg-primary px-5 py-2 font-semibold text-primary-foreground hover:opacity-90">{props.button}</button>
        </form>
      </div>
    </section>
  </BlockFrame>
}
