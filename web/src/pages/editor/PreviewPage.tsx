import { useEffect, useMemo, useState } from "react"
import { useLocation, useSearchParams } from "react-router-dom"
import { PageContent } from "./components/PageContent"
import { SmoothScroll } from "@/components/motion/smooth-scroll"
import { defaultProjectTheme, themeVariables } from "./lib/project-theme"
import {
  builderDraftStorageKey,
  builderPreviewStorageKey,
  initialDocument,
  parseDocument,
} from "./lib/document"
import type { BuilderDocument, Page } from "./lib/document"
import { useAuth } from "@/context/auth/auth.context"
import { useOrganization } from "@/context/organization/organization.context"

type PreviewSnapshot = { document: BuilderDocument; routePrefix: string | null }

function parsePreviewSnapshot(raw: string): PreviewSnapshot | null {
  try {
    const value: unknown = JSON.parse(raw)
    if (value && typeof value === "object" && "document" in value) {
      const snapshot = value as { document?: unknown; routePrefix?: unknown }
      const document = parseDocument(JSON.stringify(snapshot.document))
      if (!document) return null
      return {
        document,
        routePrefix: typeof snapshot.routePrefix === "string" ? snapshot.routePrefix : null,
      }
    }
  } catch {
    return null
  }
  const document = parseDocument(raw)
  return document ? { document, routePrefix: null } : null
}

function pagePaths(page: Page, document: BuilderDocument, rootPageId: string) {
  const ancestry: Page[] = []
  const visited = new Set<string>()
  let current: Page | undefined = page
  while (current && !visited.has(current.id)) {
    visited.add(current.id)
    ancestry.unshift(current)
    current = current.parentPageId
      ? document.pages.find((candidate) => candidate.id === current?.parentPageId)
      : undefined
  }
  const fullPath = ancestry.map((candidate) => candidate.slug).join("/")
  const rootIndex = ancestry.findIndex((candidate) => candidate.id === rootPageId)
  const relativePath = page.id === rootPageId
    ? ""
    : rootIndex >= 0
      ? ancestry.slice(rootIndex + 1).map((candidate) => candidate.slug).join("/")
      : fullPath
  return { fullPath, relativePath }
}

export default function PreviewPage() {
  const [params] = useSearchParams()
  const location = useLocation()
  const { user } = useAuth()
  const { selectedOrganization } = useOrganization()
  const userId = user?.id
  const organizationId = selectedOrganization?.id
  const snapshot = useMemo<PreviewSnapshot>(() => {
    if (!userId || !organizationId) return { document: initialDocument(), routePrefix: null }
    const id = params.get("document")
    try {
      const storedSnapshot = id && /^[\w-]+$/.test(id)
        ? parsePreviewSnapshot(localStorage.getItem(builderPreviewStorageKey(userId, organizationId, id)) ?? "")
        : null
      if (storedSnapshot) return storedSnapshot
      const draft = parseDocument(localStorage.getItem(builderDraftStorageKey(userId, organizationId)) ?? "")
      return { document: draft ?? initialDocument(), routePrefix: null }
    } catch {
      return { document: initialDocument(), routePrefix: null }
    }
  }, [params, userId, organizationId])
  const { document, routePrefix } = snapshot
  const [previewModeState, setPreviewModeState] = useState(() => ({
    document,
    mode: document.theme?.mode ?? "light",
  }))
  const previewMode = previewModeState.document === document
    ? previewModeState.mode
    : document.theme?.mode ?? "light"
  useEffect(() => {
    const toggle = () => setPreviewModeState((current) => {
      const currentMode = current.document === document
        ? current.mode
        : document.theme?.mode ?? "light"
      return {
        document,
        mode: currentMode === "dark" ? "light" : "dark",
      }
    })
    window.addEventListener("builder:toggle-theme", toggle)
    return () => window.removeEventListener("builder:toggle-theme", toggle)
  }, [document])
  const previewTheme = useMemo(() => ({ ...(document.theme ?? defaultProjectTheme()), mode: previewMode }), [document.theme, previewMode])
  const requestedPath = decodeURIComponent(location.pathname)
    .replace(/^\/preview\/?/, "")
    .replace(/\/$/, "")
  const prefixSegments = routePrefix?.replace(/^\/+|\/+$/g, "").split("/").filter(Boolean) ?? []
  const requestedSegments = requestedPath.split("/").filter(Boolean)
  const prefixMatches = prefixSegments.length > 0
    && prefixSegments.every((segment, index) => requestedSegments[index] === segment)
  const contentPath = prefixMatches
    ? requestedSegments.slice(prefixSegments.length).join("/")
    : requestedPath
  const rootPage = document.pages.find((candidate) => candidate.id === document.rootPageId)
    ?? document.pages.find((candidate) => !candidate.parentPageId)
    ?? document.pages[0]
  const rootPageId = rootPage?.id ?? ""
  const page = document.pages.find((candidate) => {
    const { fullPath, relativePath } = pagePaths(candidate, document, rootPageId)
    return relativePath === contentPath || fullPath === contentPath
  }) ?? rootPage ?? document.pages.find((candidate) => candidate.id === document.activePageId)!
  return (
    <div className="min-h-svh w-full bg-background">
      <SmoothScroll>
        <main
          data-testid="standalone-preview"
          className={`builder-authored-content min-h-svh w-full bg-background ${previewMode === "dark" ? "dark" : ""}`}
          style={themeVariables(previewTheme)}
        >
          <PageContent page={page} navbar={document.navbar} footer={document.footer} document={document} projectId="preview" routeSearch={location.search} routePrefix={routePrefix} />
        </main>
      </SmoothScroll>
    </div>
  )
}
