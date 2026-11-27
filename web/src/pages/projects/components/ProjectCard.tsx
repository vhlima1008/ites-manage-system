import { Link } from "react-router-dom"
import {
  ArrowUpRight,
  FilePenLine,
  MoreVertical,
  Pencil,
  Trash2,
} from "lucide-react"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/motion/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { BlocksPreview } from "@/components/previews/BlocksPreview"
import {
  defaultProjectTheme,
  parseProjectTheme,
  themeVariables,
} from "@/pages/editor/lib/project-theme"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { ProjectSummary } from "@/types/auth/project.types"
import { AnimatedBadge } from "@/components/motion/animated-badge"

type Props = {
  project: ProjectSummary
  onRename: (project: ProjectSummary) => void
  onDelete: (project: ProjectSummary) => void
}

export function ProjectCard({ project, onRename, onDelete }: Props) {
  const projectTheme =
    parseProjectTheme(project.preview.theme) ?? defaultProjectTheme()

  return (
    <Card
      size="compact"
      className="min-w-0 gap-0 overflow-hidden border-border bg-card py-0 pb-4"
    >
      <CardContent className="relative px-0">
        <BlocksPreview
          blocks={project.preview.blocks}
          themeStyle={themeVariables(projectTheme)}
          className="h-36"
          emptyState={<FilePenLine className="size-10 stroke-[1.5]" />}
        />
        {project.publicationActive != null && (
          <AnimatedBadge
            size="sm"
            status={project.publicationActive ? "success" : "warning"}
            className="absolute top-3 left-3 bg-card/90"
          >
            {project.publicationActive ? "Publicado" : "Pausado"}
          </AnimatedBadge>
        )}
        <div className="absolute top-3 right-3">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="secondary"
                  size="icon-sm"
                  aria-label={`Ações para ${project.name}`}
                  className="size-8 border border-border bg-card/90"
                />
              }
            >
              <MoreVertical aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuGroup>
                <DropdownMenuItem onClick={() => onRename(project)}>
                  <Pencil aria-hidden="true" /> Renomear
                </DropdownMenuItem>
                {project.siteRole !== "ROOT" ? (
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => onDelete(project)}
                  >
                    <Trash2 aria-hidden="true" /> Excluir
                  </DropdownMenuItem>
                ) : null}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardContent>
      <CardHeader className="gap-2 px-4 pt-4 pb-3">
        <CardTitle as="h2" className="min-w-0 text-pretty break-words">
          {project.name}
        </CardTitle>
        <div className="flex min-h-5 flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          <span className="text-muted-foreground">
            {project.pageCount} {project.pageCount === 1 ? "página" : "páginas"}
          </span>
          {project.siteRole === "ROOT" ? (
            <Badge variant="outline" className="border-primary/30 bg-primary/10 font-medium text-primary">
              Página inicial · /
            </Badge>
          ) : null}
        </div>
      </CardHeader>
      <CardFooter className="px-4">
        <Link
          to={`/editor/${project.id}`}
          aria-label={`Abrir projeto ${project.name}`}
          className="relative z-10 inline-flex h-9 w-full items-center justify-center gap-2 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Abrir projeto
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </Link>
      </CardFooter>
    </Card>
  )
}
