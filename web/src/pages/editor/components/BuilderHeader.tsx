import { AppHeader } from "@/layout/MainLayout"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/motion/select"
import { useRef, useState, type Dispatch, type SetStateAction } from "react"
import {
  Code2,
  ChevronDown,
  MoreHorizontal,
  Monitor,
  Smartphone,
  Eye,
  Trash2,
  Sun,
  Moon,
  ExternalLink,
  PanelRight,
  PanelRightClose,
  Undo,
  Redo,
  Link2,
  Save,
} from "lucide-react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { ButtonGroup, ButtonGroupSeparator } from "@/components/ui/button-group"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useTheme } from "@/components/theme-provider"
import { ProjectMenu } from "./ProjectMenu"
import type { Action, BuilderDocument, Page } from "../lib/document"
import { AnimatedBadge } from "@/components/motion/animated-badge"
import { useAuth } from "@/context/auth/auth.context"
import { useOrganization } from "@/context/organization/organization.context"
import { builderPreviewStorageKey } from "../lib/document"
import { useParams } from "react-router-dom"
import { PublicationControl } from "./PublicationControl"
import { DraftHistoryControl } from "./DraftHistoryControl"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { ProjectError } from "@/services/projects/project.service"
interface Props {
  document: BuilderDocument
  projectId?: string
  siteRole?: "ROOT" | null
  routePrefix?: string | null
  routePrefixConfigured?: boolean
  onConfigureRoutePrefix: (routePrefix: string | null) => Promise<unknown>
  page: Page
  dispatch: Dispatch<Action>
  preview: boolean
  setPreview: Dispatch<SetStateAction<boolean>>
  viewport: string
  setViewport: (value: string) => void
  sidebarCollapsed: boolean
  toggleSidebar: () => void
  outlineOpen: boolean
  setOutlineOpen: Dispatch<SetStateAction<boolean>>
  setNotice: (value: string) => void
  undo: () => void
  redo: () => void
  canUndo: boolean
  canRedo: boolean
  onExport: () => void
  onCopy: () => void | Promise<void>
  onDownload: () => void | Promise<void>
  onClear: () => void
  persisted: boolean
  projectRevision?: number
  saveStatus: "error" | "saving" | "draft" | "up-to-date"
  onSave: () => Promise<boolean>
  conflict: boolean
  onRestored: () => Promise<void>
}
export function BuilderHeader({
  document,
  projectId: configuredProjectId,
  siteRole,
  routePrefix,
  routePrefixConfigured = true,
  onConfigureRoutePrefix,
  page,
  dispatch,
  preview,
  setPreview,
  viewport,
  setViewport,
  sidebarCollapsed,
  toggleSidebar,
  outlineOpen,
  setOutlineOpen,
  setNotice,
  undo,
  redo,
  canUndo,
  canRedo,
  onExport,
  onCopy,
  onDownload,
  onClear,
  persisted,
  projectRevision,
  saveStatus,
  onSave,
  conflict,
  onRestored,
}: Props) {
  const { theme, setTheme } = useTheme()
  const { user, accessToken } = useAuth()
  const { selectedOrganization } = useOrganization()
  const { projectId: editorProjectId } = useParams()
  const projectId = configuredProjectId ?? editorProjectId
  const isDark =
    theme === "dark" ||
    (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches)
  const [editingName, setEditingName] = useState(false)
  const [draftName, setDraftName] = useState("")
  const [routeDialogRequested, setRouteDialogRequested] = useState(false)
  const [dismissedRoutePromptProject, setDismissedRoutePromptProject] = useState<string | null>(null)
  const [routeDraft, setRouteDraft] = useState("")
  const [routeBusy, setRouteBusy] = useState(false)
  const [routeError, setRouteError] = useState("")
  const routePromptOpen = persisted && siteRole !== "ROOT" && !routePrefixConfigured
    && saveStatus === "up-to-date" && !!projectId && dismissedRoutePromptProject !== projectId
  const routeDialogOpen = routeDialogRequested || routePromptOpen
  const ignoreNameBlur = useRef(false)
  const projectNameButton = useRef<HTMLButtonElement>(null)

  function openRouteDialog() {
    if (!persisted || siteRole === "ROOT") return
    setRouteDraft(routePrefix?.replace(/^\/+|\/+$/g, "") ?? "")
    setRouteError("")
    setRouteDialogRequested(true)
  }

  async function saveRoutePrefix(value: string | null) {
    if (routeBusy || !persisted) return
    setRouteBusy(true)
    setRouteError("")
    try {
      await onConfigureRoutePrefix(value)
      setRouteDialogRequested(false)
      setNotice(value ? "Caminho atualizado. Publique o projeto para torná-lo público." : "Projeto configurado sem prefixo público.")
    } catch (error) {
      setRouteError(
        error instanceof ProjectError && error.status === 409
          ? "Este caminho já está em uso ou o projeto mudou em outra sessão. Revise o prefixo ou reabra o projeto."
          : error instanceof ProjectError && error.status === 400
            ? "Este caminho é reservado ou inválido. Escolha outro segmento."
            : error instanceof Error && error.message.includes("rascunho")
              ? error.message
              : "Não foi possível salvar o caminho. Tente novamente."
      )
    } finally {
      setRouteBusy(false)
    }
  }

  function finishNameEdit() {
    if (ignoreNameBlur.current) {
      ignoreNameBlur.current = false
      return
    }
    const nextName = draftName.trim()
    if (nextName && nextName !== document.name)
      dispatch({ type: "project-name", name: nextName })
    setEditingName(false)
  }
  return (
    <>
      <AppHeader
        sidebarCollapsed={sidebarCollapsed}
        back={preview}
        compactOnMobile
        onToggleSidebar={() => (preview ? setPreview(false) : toggleSidebar())}
      >
        <div className="builder-toolbar-actions flex h-9 min-w-fit shrink items-center gap-1 rounded-md bg-background px-2 text-sm">
          {editingName ? (
            <Input
              autoFocus
              aria-label="Nome do projeto"
              className="h-7 w-16 rounded-sm px-1 text-sm sm:w-24 lg:w-32"
              value={draftName}
              maxLength={80}
              onChange={(event) => setDraftName(event.target.value)}
              onBlur={finishNameEdit}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault()
                  event.currentTarget.blur()
                } else if (event.key === "Escape") {
                  event.preventDefault()
                  ignoreNameBlur.current = true
                  setEditingName(false)
                  requestAnimationFrame(() =>
                    projectNameButton.current?.focus()
                  )
                }
              }}
            />
          ) : (
            <Button
              ref={projectNameButton}
              type="button"
              variant="ghost"
              size="sm"
              title="Renomear projeto"
              className="h-7 w-16 justify-start rounded-sm px-1 font-normal text-muted-foreground sm:w-24 lg:w-32"
              onClick={() => {
                setDraftName(document.name)
                setEditingName(true)
              }}
            >
              <span className="truncate">{document.name}</span>
            </Button>
          )}
          {siteRole === "ROOT" ? (
            <Badge variant="outline" className="shrink-0 border-primary/30 bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
              Raiz · /
            </Badge>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 max-w-28 min-w-0 justify-start gap-1 rounded-sm px-1 text-xs font-normal text-muted-foreground"
              aria-label={`Editar caminho público: ${routePrefix || (routePrefixConfigured ? "sem prefixo" : "não definido")}`}
              title="Editar caminho público"
              disabled={!persisted || saveStatus === "saving" || saveStatus === "draft"}
              onClick={openRouteDialog}
            >
              <Link2 className="size-3 shrink-0" />
              <span className="truncate">{routePrefix || (routePrefixConfigured ? "Sem prefixo" : "Definir caminho")}</span>
            </Button>
          )}
          <span className="text-muted-foreground">/</span>
          <Select
            value={page.id}
            onValueChange={(id) => dispatch({ type: "switch", id })}
            className="max-w-36 max-sm:max-w-20"
          >
            <SelectTrigger
              aria-label="Selecionar página"
              className="h-7 max-w-36 min-w-0 rounded-md! border-0! bg-transparent! px-1! shadow-none! max-sm:max-w-20"
            >
              <SelectValue className="truncate" />
            </SelectTrigger>
            <SelectContent className="builder-ui glass-frosted">
              {document.pages.map((page) => (
                <SelectItem key={page.id} value={page.id}>
                  {page.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        {persisted && <Button
          type="button"
          variant="default"
          size="sm"
          className="h-7 shrink-0 px-2"
          disabled={saveStatus === "saving" || saveStatus === "up-to-date" || conflict}
          aria-keyshortcuts="Control+S Meta+S"
          onClick={() => void onSave()}
        >
          <Save className="size-3.5" />
          <span className="hidden sm:inline">Salvar</span>
        </Button>}
        <AnimatedBadge
          size="sm"
          className="rounded-2xl"
          status={saveStatus === "error" ? "danger" : saveStatus === "saving" ? "loading" : saveStatus === "draft" ? "warning" : "success"}
          title={saveStatus === "error" ? "Falha ao salvar o projeto" : saveStatus === "draft" ? "Rascunho protegido neste navegador; use Salvar ou Ctrl/⌘+S para enviar ao servidor" : undefined}
        >
          {saveStatus === "error" ? "Erro ao salvar" : saveStatus === "saving" ? "Salvando…" : saveStatus === "draft" ? (persisted ? "Alterações locais" : "Rascunho local") : "Salvo"}
        </AnimatedBadge>
        </div>
        <div className="min-w-3 flex-1 max-sm:hidden" />
        <div className="builder-toolbar-actions flex shrink-0 items-center gap-1 rounded-lg p-1 max-sm:gap-0 max-sm:bg-transparent max-sm:p-0">
          <div className="hidden xl:block">
            <ViewportControls viewport={viewport} setViewport={setViewport} />
          </div>
          <ButtonGroup className="shrink-0">
            <Button
              variant="secondary"
              size="sm"
              className="builder-toolbar-action shrink-0 rounded-r-none px-2.5"
              aria-label={preview ? "Sair da prévia" : "Prévia"}
              aria-pressed={preview}
              onClick={() => setPreview((v) => !v)}
            >
              <Eye />
              <span className="hidden sm:inline">
                {preview ? "Sair da prévia" : "Prévia"}
              </span>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="secondary"
                    size="icon-sm"
                    className="builder-toolbar-action h-8 w-7 rounded-l-none border-l border-border/60"
                    aria-label="Mais opções de prévia"
                    title="Mais opções de prévia"
                  />
                }
              >
                <ChevronDown />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="builder-ui glass-frosted"
              >
                <DropdownMenuItem
                  onClick={() => {
                    if (!user || !selectedOrganization) return
                    const id = crypto.randomUUID()
                    localStorage.setItem(
                      builderPreviewStorageKey(user.id, selectedOrganization.id, id),
                      JSON.stringify({ document, routePrefix: routePrefix ?? null }),
                    )
                    window.open(
                      `/preview?document=${id}`,
                      "_blank",
                      "noopener,noreferrer",
                    )
                  }}
                >
                  <ExternalLink /> Abrir em nova aba
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </ButtonGroup>
          <ButtonGroup className="hidden shrink-0">
            <Button
              variant="secondary"
              size="sm"
              className="builder-toolbar-action px-2.5"
              aria-label="Exportar código"
              title="Exportar código"
              onClick={onExport}
            >
              <Code2 />
              <span className="hidden sm:inline">Exportar</span>
            </Button>
            <ButtonGroupSeparator className="bg-border" />
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="secondary"
                    size="icon-sm"
                    className="builder-toolbar-action"
                    aria-label="Mais opções de exportação"
                    title="Mais opções de exportação"
                  />
                }
              >
                <ChevronDown />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="builder-ui glass-frosted"
              >
                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={() => void onCopy()}>
                    Copiar código React
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => void onDownload()}>
                    Baixar TSX
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </ButtonGroup>
          <PublicationControl token={accessToken} projectId={projectId} projectRevision={projectRevision} persisted={persisted} saveStatus={saveStatus} onNotice={setNotice} />
          <DraftHistoryControl token={accessToken} projectId={projectId} projectRevision={projectRevision}
            persisted={persisted} saveStatus={saveStatus} onRestored={onRestored} />
          <ProjectMenu
            document={document}
            dispatch={dispatch}
            onNotice={setNotice}
            persisted={persisted}
          />
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Mais ações do editor"
                  title="Mais ações do editor"
                />
              }
            >
              <MoreHorizontal />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="builder-ui glass-frosted min-w-48"
            >
              <DropdownMenuGroup>
                <DropdownMenuLabel>Ações do editor</DropdownMenuLabel>
                <DropdownMenuItem disabled={!canUndo} onClick={undo}>
                  <Undo /> Desfazer
                </DropdownMenuItem>
                <DropdownMenuItem disabled={!canRedo} onClick={redo}>
                  <Redo /> Refazer
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem
                  onClick={() => setOutlineOpen((open) => !open)}
                  className="hidden xl:flex"
                >
                  {outlineOpen ? <PanelRightClose /> : <PanelRight />}
                  {outlineOpen
                    ? "Ocultar estrutura da página"
                    : "Mostrar estrutura da página"}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setTheme(isDark ? "light" : "dark")}
                >
                  {isDark ? <Sun /> : <Moon />}
                  Mudar para o tema {isDark ? "claro" : "escuro"}
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </AppHeader>
      <Dialog open={routeDialogOpen} onOpenChange={(open) => {
        if (routeBusy) return
        if (open) {
          setRouteDialogRequested(true)
          setRouteDraft(routePrefix?.replace(/^\/+|\/+$/g, "") ?? "")
          setRouteError("")
        } else {
          setRouteDialogRequested(false)
          if (projectId) setDismissedRoutePromptProject(projectId)
        }
      }}>
        <DialogContent className="builder-ui gap-5">
          <DialogHeader>
            <DialogTitle>Defina o caminho do projeto</DialogTitle>
            <DialogDescription>Escolha um prefixo para as páginas públicas ou mantenha o projeto sem prefixo.</DialogDescription>
          </DialogHeader>
          <form onSubmit={(event) => {
            event.preventDefault()
            const segment = routeDraft.trim().replace(/^\/+|\/+$/g, "")
            if (segment) void saveRoutePrefix(`/${segment}`)
          }} className="space-y-4">
            <Field>
              <FieldLabel htmlFor="project-route-prefix">Prefixo</FieldLabel>
              <Input
                id="project-route-prefix"
                autoFocus
                value={routeDraft}
                onChange={(event) => setRouteDraft(event.target.value)}
                placeholder="ex.: admin"
                maxLength={100}
                disabled={routeBusy}
                aria-describedby="project-route-prefix-help"
              />
              <FieldDescription id="project-route-prefix-help">Informe um segmento, como <code>/admin</code>. O caminho só fica público após a publicação.</FieldDescription>
            </Field>
            {routeError && <p role="alert" className="text-sm text-destructive">{routeError}</p>}
            <DialogFooter className="flex-row flex-wrap">
              <Button type="button" variant="ghost" disabled={routeBusy} onClick={() => void saveRoutePrefix(null)}>
                Sem prefixo
              </Button>
              <Button type="submit" disabled={routeBusy || !routeDraft.trim()}>
                {routeBusy ? "Salvando…" : "Salvar caminho"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <div className="builder-ui glass-subtle glass-toolbar flex h-10 shrink-0 items-center justify-between border-b bg-card px-3 xl:hidden">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="size-1.5 rounded-full bg-primary" />
          {preview ? "PRÉVIA" : "EDITOR DE PÁGINAS"}
          <span className="mx-1 text-border">|</span>
          {page.blocks.length} {page.blocks.length === 1 ? "seção" : "seções"}
        </div>
        <ViewportControls viewport={viewport} setViewport={setViewport} />
        <Button
          variant="ghost"
          size="sm"
          className={`text-xs text-muted-foreground ${!preview ? "xl:hidden" : ""}`}
          disabled={!page.blocks.length || preview}
          aria-label="Limpar página"
          onClick={onClear}
        >
          <Trash2 size={12} />
          <span className="hidden sm:inline">Limpar página</span>
        </Button>
      </div>
    </>
  )
}

function ViewportControls({
  viewport,
  setViewport,
}: {
  viewport: string
  setViewport: (value: string) => void
}) {
  return (
    <ToggleGroup
      aria-label="Largura de visualização do editor"
      value={[viewport]}
      onValueChange={(values) => {
        if (values[0]) setViewport(values[0])
      }}
      spacing={0}
      className="rounded-md bg-transparent p-0.5"
    >
      {[
        { id: "desktop", label: "desktop", icon: Monitor },
        { id: "mobile", label: "celular", icon: Smartphone },
      ].map(({ id, label, icon: Icon }) => (
        <ToggleGroupItem
          key={id}
          value={id}
          aria-label={`Visualização ${label}`}
          title={`Visualização ${label}`}
          className="size-7 min-w-0 rounded-sm! p-0 aria-pressed:bg-card aria-pressed:text-primary"
        >
          <Icon className="size-4" />
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
