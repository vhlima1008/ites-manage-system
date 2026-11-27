import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { PageContent } from "@/pages/editor/components/PageContent"
import { defaultProjectTheme, themeVariables } from "@/pages/editor/lib/project-theme"
import { definitions } from "@/utils/blocks"
import type { BuilderDocument } from "@/pages/editor/lib/document"

export default function PortalPage() {
  const [published, setPublished] = useState<BuilderDocument | null>(null)
  const [unavailable, setUnavailable] = useState(false)

  useEffect(() => {
    let active = true
    fetch("/api/ites/pages/inicio")
      .then(async (response) => {
        if (!response.ok) throw new Error("Publicação indisponível")
        return response.json() as Promise<{ document: string }>
      })
      .then((result) => {
        const raw = JSON.parse(result.document) as BuilderDocument
        const document = {
          ...raw,
          pages: raw.pages.map((page) => ({
            ...page,
            blocks: page.blocks.map((block) => ({
              ...block,
              props: { ...definitions.get(block.definitionId)?.defaults, ...block.props },
            })),
          })),
        }
        const pageId = typeof document.rootPageId === "string"
          ? document.rootPageId
          : document.activePageId
        if (!document.pages.some((page) => page.id === pageId))
          throw new Error("A publicação não contém a página inicial.")
        if (active) {
          setPublished(document)
          setUnavailable(false)
        }
      })
      .catch(() => { if (active) setUnavailable(true) })
    return () => { active = false }
  }, [])

  const rootPageId = typeof published?.rootPageId === "string"
    ? published.rootPageId
    : published?.activePageId
  const rootPage = published?.pages.find((page) => page.id === rootPageId)

  if (!rootPage || !published) {
    return (
      <main className="grid min-h-svh place-items-center bg-background px-6 text-foreground">
        <section className="max-w-md space-y-3 text-center" role="status">
          <h1 className="text-2xl font-semibold">
            {unavailable ? "Portal temporariamente indisponível" : "Carregando portal institucional…"}
          </h1>
          {unavailable && <p className="text-muted-foreground">A publicação institucional não está disponível no momento.</p>}
          {unavailable && <Link className="text-primary underline underline-offset-4" to="/entrar">Entrar na plataforma</Link>}
        </section>
      </main>
    )
  }

  return (
    <main className="builder-authored-content min-h-svh bg-background text-foreground" style={themeVariables(published.theme ?? defaultProjectTheme())}>
      <PageContent
        page={rootPage}
        navbar={published.navbar}
        footer={published.footer}
        document={published}
        projectId=""
      />
    </main>
  )
}
