import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { PageContent } from "@/pages/editor/components/PageContent"
import { defaultProjectTheme, themeVariables } from "@/pages/editor/lib/project-theme"
import { definitions } from "@/utils/blocks"
import type { BuilderDocument } from "@/pages/editor/lib/document"

export default function InstitutionalPage() {
  const { slug } = useParams()
  const [document, setDocument] = useState<BuilderDocument | null>(null)
  const [unavailable, setUnavailable] = useState(false)

  useEffect(() => {
    if (!slug) return
    let active = true
    fetch(`/api/ites/pages/${encodeURIComponent(slug)}`)
      .then(async (response) => {
        if (!response.ok) throw new Error("Página não publicada")
        return response.json() as Promise<{ document: string }>
      })
      .then((result) => {
        const raw = JSON.parse(result.document) as BuilderDocument
        const parsed = {
          ...raw,
          pages: raw.pages.map((page) => ({
            ...page,
            blocks: page.blocks.map((block) => ({
              ...block,
              props: { ...definitions.get(block.definitionId)?.defaults, ...block.props },
            })),
          })),
        }
        const pageId = typeof parsed.rootPageId === "string"
          ? parsed.rootPageId
          : parsed.activePageId
        if (!parsed.pages.some((page) => page.id === pageId))
          throw new Error("A publicação não contém uma página válida.")
        if (active) {
          setDocument(parsed)
          setUnavailable(false)
        }
      })
      .catch(() => { if (active) setUnavailable(true) })
    return () => { active = false }
  }, [slug])

  const pageId = typeof document?.rootPageId === "string"
    ? document.rootPageId
    : document?.activePageId
  const page = document?.pages.find((candidate) => candidate.id === pageId)

  if (unavailable) {
    return (
      <main className="grid min-h-svh place-items-center bg-background px-6 text-foreground">
        <section className="max-w-md space-y-3 text-center" role="status">
          <h1 className="text-2xl font-semibold">Página não encontrada</h1>
          <p className="text-muted-foreground">Este endereço não está disponível.</p>
          <Link className="text-primary underline underline-offset-4" to="/">Voltar ao portal</Link>
        </section>
      </main>
    )
  }
  if (!document || !page) return <main className="grid min-h-svh place-items-center bg-background text-foreground">Carregando página…</main>

  return (
    <main className="builder-authored-content min-h-svh bg-background text-foreground" style={themeVariables(document.theme ?? defaultProjectTheme())}>
      <PageContent
        page={page}
        navbar={document.navbar}
        footer={document.footer}
        document={document}
        projectId=""
      />
    </main>
  )
}
