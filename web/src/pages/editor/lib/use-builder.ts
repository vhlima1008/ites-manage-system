import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState } from "react"
import { useParams } from "react-router-dom"
import { useAuth } from "@/context/auth/auth.context"
import { adoptProjectTemplateRegions, getProject, updateProject, updateProjectRoutePrefix, ProjectError } from "@/services/projects/project.service"
import {
  initialDocument,
  parseDocument,
  reduceDocument,
  builderDraftStorageKey,
  projectDraftStorageKey,
  type Action,
  type BuilderDocument,
} from "./document"
import { useOrganization } from "@/context/organization/organization.context"
import type { Project } from "@/types/auth/project.types"
interface History {
  document: BuilderDocument
  past: BuilderDocument[]
  future: BuilderDocument[]
  editedBlock: string | null
}
type BuilderProject = Pick<Project, "id" | "revision" | "siteRole" | "routePrefix" | "routePrefixConfigured">

function builderProject(project: Project): BuilderProject {
  return {
    id: project.id,
    revision: project.revision,
    siteRole: project.siteRole,
    routePrefix: project.routePrefix,
    routePrefixConfigured: project.routePrefixConfigured,
  }
}

type HistoryAction =
  | { type: "apply"; action: Action }
  | { type: "undo" }
  | { type: "redo" }
  | { type: "external"; document: BuilderDocument }
function restore(storageKey: string | null): History {
  let document = initialDocument()
  try {
    const saved = storageKey ? localStorage.getItem(storageKey) : null
    if (saved) {
      const restored = parseDocument(saved)
      if (restored) document = restored
      else if (storageKey) localStorage.setItem(`${storageKey}-recovery`, saved)
    }
  } catch {
    /* Persistence failures are surfaced by the first guarded write. */
  }
  return { document, past: [], future: [], editedBlock: null }
}
function readProjectDraft(raw: string): { document: BuilderDocument; baseRevision: number | null } | null {
  try {
    const stored = JSON.parse(raw) as { version?: unknown; baseRevision?: unknown; document?: unknown }
    if (stored?.version === 1 && stored.document
      && (typeof stored.baseRevision === "number" || stored.baseRevision === null)) {
      const document = parseDocument(JSON.stringify(stored.document))
      return document ? { document, baseRevision: typeof stored.baseRevision === "number" ? stored.baseRevision : null } : null
    }
  } catch { /* Older project drafts stored the document directly. */ }
  const document = parseDocument(raw)
  return document ? { document, baseRevision: null } : null
}
function historyReducer(state: History, event: HistoryAction): History {
  // Undo/redo is an in-memory editing history; it is reset when a document is loaded.
  if (event.type === "external")
    return { document: event.document, past: [], future: [], editedBlock: null }
  if (event.type === "undo") {
    const previous = state.past.at(-1)
    return previous
      ? {
          document: previous,
          past: state.past.slice(0, -1),
          future: [state.document, ...state.future],
          editedBlock: null,
        }
      : state
  }
  if (event.type === "redo") {
    const next = state.future[0]
    return next
      ? {
          document: next,
          past: [...state.past, state.document].slice(-40),
          future: state.future.slice(1),
          editedBlock: null,
        }
      : state
  }
  const document = reduceDocument(state.document, event.action)
  if (document === state.document) return state
  const editedBlock = event.action.type === "update" ? event.action.id : null
  const coalesce = editedBlock !== null && editedBlock === state.editedBlock
  return {
    document,
    past: coalesce ? state.past : [...state.past, state.document].slice(-40),
    future: [],
    editedBlock,
  }
}
export function useBuilder() {
  const { projectId: routeId } = useParams()
  const { user, accessToken } = useAuth()
  const { selectedOrganization } = useOrganization()
  const localDraftKey = user && selectedOrganization
    ? builderDraftStorageKey(user.id, selectedOrganization.id)
    : null
  const [history, send] = useReducer(historyReducer, localDraftKey, restore)
  const [saveError, setSaveError] = useState("")
  const [localDraftError, setLocalDraftError] = useState("")
  const [saving, setSaving] = useState(false)
  const [project, setProject] = useState<BuilderProject | null>(null)
  const [loadedId, setLoadedId] = useState<string | null>(null)
  const [loading, setLoading] = useState(!!routeId)
  const [conflict, setConflict] = useState(false)
  const [recoveryAvailable, setRecoveryAvailable] = useState(false)
  const inFlight = useRef(false)
  const documentRef = useRef(history.document)
  const projectRef = useRef(project)
  useLayoutEffect(() => { documentRef.current = history.document }, [history.document])
  useEffect(() => { projectRef.current = project }, [project])
  const [savedDocument, setSavedDocument] = useState<BuilderDocument | null>(
    null
  )
  // This baseline represents the latest document confirmed by the server.
  const { document } = history
  const documentFingerprint = JSON.stringify(document)
  const savedFingerprint = savedDocument ? JSON.stringify(savedDocument) : null
  const hasUnsavedChanges = project !== null && savedFingerprint !== documentFingerprint
  const persistLocalDraft = useCallback((key: string, draft: BuilderDocument, baseRevision?: number | null) => {
    try {
      let storedRevision = baseRevision
      if (conflict && baseRevision !== undefined) {
        const existing = readProjectDraft(localStorage.getItem(key) ?? "")
        if (existing) storedRevision = existing.baseRevision
      }
      const serialized = storedRevision === undefined
        ? JSON.stringify(draft)
        : JSON.stringify({ version: 1, baseRevision: storedRevision, document: draft })
      localStorage.setItem(key, serialized)
      setLocalDraftError("")
      return true
    } catch {
      setLocalDraftError("Não foi possível manter o rascunho neste navegador.")
      return false
    }
  }, [conflict])
  const persistDraftForEditor = useCallback((draft: BuilderDocument) => {
    if (!user || (routeId && loadedId !== routeId)) return
    const currentProject = projectRef.current
    const key = currentProject ? projectDraftStorageKey(user.id, currentProject.id) : localDraftKey
    if (key) persistLocalDraft(key, draft, currentProject?.revision)
  }, [loadedId, localDraftKey, persistLocalDraft, routeId, user])
  const dispatch = useCallback((action: Action) => {
    const current = documentRef.current
    const next = reduceDocument(current, action)
    if (next !== current) persistDraftForEditor(next)
    send({ type: "apply", action })
  }, [persistDraftForEditor])
  const undo = useCallback(() => {
    const previous = history.past.at(-1)
    if (previous) persistDraftForEditor(previous)
    send({ type: "undo" })
  }, [history.past, persistDraftForEditor])
  const redo = useCallback(() => {
    const next = history.future[0]
    if (next) persistDraftForEditor(next)
    send({ type: "redo" })
  }, [history.future, persistDraftForEditor])
  const saveProject = useCallback(async () => {
    const currentProject = projectRef.current
    const currentDocument = documentRef.current
    if (!currentProject || !accessToken || !user || conflict || inFlight.current) return false
    const key = projectDraftStorageKey(user.id, currentProject.id)
    if (JSON.stringify(savedDocument) === JSON.stringify(currentDocument)) {
      try { localStorage.removeItem(key) } catch { /* The server copy remains available. */ }
      setSaveError("")
      setLocalDraftError("")
      return true
    }
    persistLocalDraft(key, currentDocument, currentProject.revision)
    inFlight.current = true
    setSaving(true)
    setSaveError("")
    try {
      const result = await updateProject(accessToken, currentProject.id, currentProject.revision, currentDocument)
      const updatedProject = builderProject(result)
      projectRef.current = updatedProject
      setProject(updatedProject)
      setSavedDocument(currentDocument)
      if (JSON.stringify(documentRef.current) === JSON.stringify(currentDocument)) {
        try { localStorage.removeItem(key) } catch { /* The server copy remains available. */ }
        try { localStorage.removeItem(`${key}:conflict-recovery`) } catch { /* Recovery storage may be unavailable. */ }
        setRecoveryAvailable(false)
        setLocalDraftError("")
      }
      return true
    } catch (error) {
      if (error instanceof ProjectError && error.status === 409) setConflict(true)
      setSaveError(error instanceof Error ? error.message : "Não foi possível salvar o projeto.")
      return false
    } finally {
      inFlight.current = false
      setSaving(false)
    }
  }, [accessToken, conflict, persistLocalDraft, savedDocument, user])
  const configureRoutePrefix = useCallback(async (routePrefix: string | null) => {
    const currentProject = projectRef.current
    if (!currentProject || !accessToken)
      throw new Error("Abra um projeto salvo para configurar o caminho.")
    if (inFlight.current) throw new Error("Aguarde o salvamento atual antes de alterar o caminho.")
    if (!savedDocument || JSON.stringify(savedDocument) !== JSON.stringify(documentRef.current))
      throw new Error("Aguarde o salvamento do rascunho antes de alterar o caminho.")
    if (conflict) throw new Error("Resolva o conflito de edição antes de alterar o caminho.")

    inFlight.current = true
    setSaving(true)
    try {
      const result = await updateProjectRoutePrefix(
        accessToken,
        currentProject.id,
        currentProject.revision,
        routePrefix,
      )
      const updatedProject = builderProject(result)
      projectRef.current = updatedProject
      setProject(updatedProject)
      return result
    } catch (error) {
      if (error instanceof ProjectError && error.status === 409) setConflict(true)
      throw error
    } finally {
      inFlight.current = false
      setSaving(false)
    }
  }, [accessToken, conflict, savedDocument])
  const adoptTemplateRegions = useCallback(async (
    templateId: string,
    versionId: string,
    regions: Array<"navbar" | "footer">,
  ) => {
    const currentProject = projectRef.current
    const currentDocument = documentRef.current
    if (!currentProject || !accessToken) throw new Error("Abra um projeto salvo para adotar estas áreas.")
    if (inFlight.current) throw new Error("Aguarde o salvamento atual antes de adotar as áreas.")
    try {
      let revision = currentProject.revision
      if (JSON.stringify(savedDocument) !== JSON.stringify(currentDocument)) {
        const saved = await saveProject()
        if (!saved) throw new Error(saveError || "Salve as alterações antes de adotar as áreas.")
        revision = projectRef.current?.revision ?? revision
      }
      if (inFlight.current) throw new Error("Aguarde o salvamento atual antes de adotar as áreas.")
      inFlight.current = true
      setSaving(true)
      setSaveError("")
      const result = await adoptProjectTemplateRegions(accessToken, currentProject.id,
        revision, templateId, versionId, regions)
      const adopted = parseDocument(JSON.stringify(result.document))
      if (!adopted) throw new Error("Não foi possível atualizar as áreas compartilhadas. Tente novamente.")
      const latest = documentRef.current
      const merged = latest === currentDocument ? adopted : {
        ...latest,
        navbar: adopted.navbar,
        footer: adopted.footer,
        regionOrigins: adopted.regionOrigins,
      }
      send({ type: "external", document: merged })
      const updatedProject = builderProject(result)
      projectRef.current = updatedProject
      setProject(updatedProject)
      setSavedDocument(adopted)
    } catch (error) {
      if (error instanceof ProjectError && error.status === 409) setConflict(true)
      setSaveError(error instanceof Error ? error.message : "Não foi possível adotar as áreas do modelo.")
      throw error
    } finally {
      inFlight.current = false
      setSaving(false)
    }
  }, [accessToken, saveError, saveProject, savedDocument])
  useEffect(() => {
    if (!routeId || !accessToken || !user || !selectedOrganization
      || (routeId === loadedId && projectRef.current?.id === routeId)) return
    let active = true
    setLoading(true)
    setLoadedId(null)
    projectRef.current = null
    setProject(null)
    getProject(accessToken, routeId).then((result) => {
      if (!active) return
      const parsed = parseDocument(JSON.stringify(result.document))
      if (!parsed) throw new Error("Documento do projeto inválido.")
      const key = projectDraftStorageKey(user.id, routeId)
      let draft: string | null = null
      try {
        draft = localStorage.getItem(key)
        setRecoveryAvailable(!!localStorage.getItem(`${key}:conflict-recovery`))
      } catch {
        setLocalDraftError("Não foi possível ler o rascunho local deste projeto.")
      }
      const localDraft = draft ? readProjectDraft(draft) : null
      const restored = localDraft?.document ?? null
      const isStale = !!restored && JSON.stringify(restored) !== JSON.stringify(parsed)
        && localDraft?.baseRevision !== result.revision
      setConflict(isStale)
      setSaveError(isStale ? "O rascunho local foi feito sobre outra versão do projeto. Escolha qual versão deseja manter antes de salvar." : "")
      if (restored && JSON.stringify(restored) === JSON.stringify(parsed)) {
        try { localStorage.removeItem(key) } catch { /* The server copy is identical. */ }
      }
      send({ type: "external", document: restored ?? parsed })
      setSavedDocument(parsed)
      const loadedProject = builderProject(result)
      projectRef.current = loadedProject
      setProject(loadedProject)
      setLoadedId(routeId)
      if (!isStale) setSaveError("")
      setLoading(false)
    }).catch((error) => {
      if (active) { setSaveError(error instanceof Error ? error.message : "Não foi possível abrir o projeto."); setLoading(false) }
    })
    return () => { active = false }
  }, [routeId, accessToken, user, selectedOrganization, loadedId])
  const loadServerVersion = useCallback(async () => {
    if (!project || !accessToken || !user || !selectedOrganization) return
    const result = await getProject(accessToken, project.id)
    const parsed = parseDocument(JSON.stringify(result.document))
    if (!parsed) throw new Error("Documento do projeto inválido.")
    const key = projectDraftStorageKey(user.id, project.id)
    try {
      const draft = localStorage.getItem(key)
      if (draft) {
        localStorage.setItem(`${key}:conflict-recovery`, draft)
        setRecoveryAvailable(true)
      }
      localStorage.removeItem(key)
    } catch { /* Browser storage may be unavailable; the open editor still holds the draft. */ }
    send({ type: "external", document: parsed })
    const loadedProject = builderProject(result)
    projectRef.current = loadedProject
    setProject(loadedProject)
    setSavedDocument(parsed)
    setConflict(false)
    setSaveError("")
  }, [project, accessToken, user, selectedOrganization])
  const restoreLocalRecovery = useCallback(() => {
    const currentProject = projectRef.current
    if (!currentProject || !user) return false
    const key = projectDraftStorageKey(user.id, currentProject.id)
    try {
      const raw = localStorage.getItem(`${key}:conflict-recovery`)
      const recovered = raw ? readProjectDraft(raw) : null
      if (!recovered) return false
      send({ type: "external", document: recovered.document })
      persistLocalDraft(key, recovered.document, currentProject.revision)
      setConflict(false)
      setSaveError("")
      setRecoveryAvailable(false)
      return true
    } catch {
      setSaveError("Não foi possível recuperar o rascunho salvo neste navegador.")
      return false
    }
  }, [persistLocalDraft, user])
  useEffect(() => {
    function receive(event: StorageEvent) {
      if (routeId || event.key !== localDraftKey || !event.newValue) return
      const document = parseDocument(event.newValue)
      if (document) send({ type: "external", document })
    }
    window.addEventListener("storage", receive)
    return () => window.removeEventListener("storage", receive)
  }, [routeId, localDraftKey])
  useEffect(() => {
    if (!saveError && !localDraftError && !hasUnsavedChanges) return
    function guard(event: BeforeUnloadEvent) {
      event.preventDefault()
    }
    window.addEventListener("beforeunload", guard)
    return () => window.removeEventListener("beforeunload", guard)
  }, [saveError, localDraftError, hasUnsavedChanges])
  useEffect(() => {
    function saveShortcut(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "s") return
      event.preventDefault()
      void saveProject()
    }
    window.addEventListener("keydown", saveShortcut)
    return () => window.removeEventListener("keydown", saveShortcut)
  }, [saveProject])
  return {
    document,
    project,
    accessToken,
    loading,
    loadFailed: !!routeId && !loading && loadedId !== routeId,
    conflict,
    loadServerVersion,
    saveProject,
    configureRoutePrefix,
    recoveryAvailable,
    restoreLocalRecovery,
    dispatch,
    adoptTemplateRegions,
    saveError: saveError || localDraftError,
    saveStatus: saveError || localDraftError ? "error" as const : saving ? "saving" as const : project && savedFingerprint === documentFingerprint ? "up-to-date" as const : "draft" as const,
    undo,
    redo,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
  }
}
