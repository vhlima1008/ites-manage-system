import { useEffect, useId, useRef, useState } from "react"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { FormField } from "@/utils/blocks/types"

export const defaultFormFields: Record<string, FormField[]> = {
  "form-classic": [{ id: "name", label: "Seu nome", type: "text", required: true }, { id: "email", label: "E-mail", type: "email", required: true }],
  "contact-classic": [{ id: "name", label: "Seu nome", type: "text", required: true }, { id: "email", label: "E-mail", type: "email", required: true }, { id: "message", label: "Mensagem", type: "textarea", required: true }],
  "contact-panel": [{ id: "email", label: "E-mail", type: "email", required: true }, { id: "message", label: "Mensagem", type: "textarea", required: true }],
  "waitlist-classic": [{ id: "email", label: "E-mail", type: "email", required: true }],
  "demo-request": [{ id: "firstName", label: "Nome", type: "text", required: true }, { id: "lastName", label: "Sobrenome", type: "text", required: true }, { id: "email", label: "E-mail profissional", type: "email", required: true }, { id: "role", label: "Cargo", type: "text", required: false }, { id: "project", label: "O que você quer desenvolver?", type: "textarea", required: false }],
}

export const demandIntakeFieldIds = new Set([
  "name", "email", "capacity", "capacityOther", "service", "description", "urgency",
])

export const demandIntakeFormFields: FormField[] = [
  { id: "name", label: "Seu nome", type: "text", required: true },
  { id: "email", label: "E-mail para contato", type: "email", required: true },
  { id: "capacity", label: "Condição da solicitação", type: "select", required: true, options: [
    { id: "GROUP", label: "Representante de grupo ou coletivo" },
    { id: "FORUM", label: "Integrante de fórum" },
    { id: "PARTNER", label: "Instituição parceira" },
    { id: "OTHER", label: "Outra" },
  ] },
  { id: "capacityOther", label: "Descreva sua condição se marcou Outra", type: "text", required: false },
  { id: "service", label: "Serviço solicitado", type: "text", required: true },
  { id: "description", label: "Descrição da necessidade", type: "textarea", required: true },
  { id: "urgency", label: "Urgência", type: "select", required: true, options: [
    { id: "LOW", label: "Baixa" },
    { id: "MEDIUM", label: "Média" },
    { id: "HIGH", label: "Alta" },
  ] },
]

export function FormFields({ fields }: { fields: FormField[] }) {
  const prefix = useId()
  const groupRef = useRef<HTMLDivElement>(null)
  const [values, setValues] = useState<Record<string, string>>({})
  const setValue = (id: string, value: string) => setValues((current) => ({ ...current, [id]: value }))
  useEffect(() => {
    const form = groupRef.current?.closest("form")
    if (!form) return
    const reset = () => setValues({})
    form.addEventListener("reset", reset)
    return () => form.removeEventListener("reset", reset)
  }, [])
  return <FieldGroup ref={groupRef}>{fields.map((field) => <Field key={field.id}>
    <FieldLabel htmlFor={`${prefix}-${field.id}`}>{field.label}</FieldLabel>
    {field.type === "textarea" ? <Textarea id={`${prefix}-${field.id}`} name={field.id} required={field.required || field.id === "capacityOther" && values.capacity === "OTHER"} maxLength={4000} rows={4} onChange={(event) => setValue(field.id, event.target.value)} /> : field.type === "select" ?
      <Select name={field.id} onValueChange={(value) => { if (typeof value === "string") setValue(field.id, value) }} required={field.required}><SelectTrigger id={`${prefix}-${field.id}`} className="w-full"><SelectValue placeholder="Selecione" /></SelectTrigger><SelectContent>{field.options?.map((option) => <SelectItem key={option.id} value={option.id}>{option.label}</SelectItem>)}</SelectContent></Select> :
      <Input id={`${prefix}-${field.id}`} name={field.id} type={field.type} required={field.required || field.id === "capacityOther" && values.capacity === "OTHER"} maxLength={field.type === "email" ? 254 : field.id === "service" ? 100 : 4000} step={field.type === "number" ? "any" : undefined} onChange={(event) => setValue(field.id, event.target.value)} />}
  </Field>)}</FieldGroup>
}
