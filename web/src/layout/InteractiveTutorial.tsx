import { useEffect, useRef, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { CircleHelp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/context/auth/auth.context"

const steps = [
  { title: "Conheça a plataforma", text: "O portal apresenta a ITES ao público. A área interna reúne suas solicitações e, conforme suas permissões, ferramentas de atendimento e publicação.", path: "/", action: "Visitar o portal" },
  { title: "Enviar uma demanda", text: "Informe sua condição, serviço, urgência e uma descrição com pelo menos dez caracteres. Ao enviar, a plataforma registra uma solicitação identificada pelo código ITES-.", path: "/solicitar-demanda", action: "Abrir o formulário" },
  { title: "Acompanhar solicitações", text: "Em Minhas demandas, consulte suas solicitações, a situação atual e as justificativas da equipe. Guarde o código para localizar o atendimento.", path: "/internal/demandas", action: "Ver minhas demandas" },
  { title: "Organizar o atendimento", text: "A equipe autorizada usa a fila para pesquisar, filtrar, assumir e analisar demandas. As decisões exigem justificativa; as mudanças ficam registradas no histórico.", path: "/internal/administracao/demandas", action: "Conhecer a fila" },
  { title: "Indicadores e relatórios", text: "Com a permissão correspondente, filtre os indicadores, consulte relatórios individuais e exporte os resultados disponíveis.", path: "/internal/administracao/indicadores", action: "Abrir indicadores" },
  { title: "Projetos e páginas", text: "Selecione um projeto para editar suas páginas, blocos, navegação e tema. Salve o rascunho e confira a prévia antes de publicar.", path: "/internal/projects", action: "Abrir projetos" },
  { title: "Publicar conteúdo", text: "A publicação disponibiliza uma versão aos visitantes. Revise o conteúdo e os formulários antes de ativá-la. Rascunhos e versões publicadas são separados.", path: "/internal/publications", action: "Ver publicações" },
  { title: "Organizações e equipe", text: "As organizações agrupam projetos e participantes. A gestão de membros permite administrar os acessos da equipe conforme suas permissões.", path: "/internal/organizations/members", action: "Ver membros" },
  { title: "Papéis e permissões", text: "Administradores definem quais ações cada pessoa pode executar. Se uma área negar acesso, solicite a permissão à administração.", path: "/internal/administracao/permissoes", action: "Ver permissões" },
  { title: "Sua conta", text: "Mantenha seus dados atualizados e consulte as opções de segurança da conta. Você pode reabrir este tutorial pelo botão no canto superior direito a qualquer momento.", path: "/internal/conta/configuracoes", action: "Abrir minha conta" },
]

const targets = [
  'nav[aria-label="Navegação principal"]',
  'form[data-ites-demand-form="true"]',
  '#tracking-title',
  'input[type="search"]',
  '[aria-label="Filtros do relatório"]',
  'main h1',
  'main h1',
  'main h1',
  '.ites-page h1',
  'main h1',
]
export function InteractiveTutorial() {
  const { user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)
  const [found, setFound] = useState(false)
  const [waiting, setWaiting] = useState(false)
  const [rect, setRect] = useState<DOMRect | null>(null)
  const nextButton = useRef<HTMLButtonElement>(null)
  const step = steps[index]
  function go(i: number) { setIndex(i); setFound(false); setRect(null); setWaiting(true); navigate(steps[i].path) }
  useEffect(() => {
    if (!open) return
    let target: HTMLElement | null = null
    let elapsed = 0
    const update = () => { if (target) setRect(target.getBoundingClientRect()) }
    const timer = window.setInterval(() => {
      elapsed += 100
      if (location.pathname !== step.path) return
      const candidate = document.querySelector<HTMLElement>(targets[index])
      if (candidate && candidate.getBoundingClientRect().height > 0) {
        if (target !== candidate) {
          target = candidate
          target.scrollIntoView({ block: "center", behavior: "instant" })
        }
        setFound(true); setWaiting(false); update()
      } else if (elapsed >= 8000) { setWaiting(false); setFound(false); setRect(null) }
    }, 100)
    nextButton.current?.focus()
    const escape = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false) }
    window.addEventListener("keydown", escape)
    window.addEventListener("scroll", update, true)
    window.addEventListener("resize", update)
    return () => { clearInterval(timer); window.removeEventListener("keydown", escape); window.removeEventListener("scroll", update, true); window.removeEventListener("resize", update) }
  }, [open, index, location.pathname, step.path])
  if (!user) return null
  return <>
    {location.pathname.startsWith("/internal") && <div className="flex min-h-12 justify-end border-b bg-background px-4 py-2 text-foreground">
      <Button variant="outline" onClick={() => { setOpen(true); go(0) }}><CircleHelp aria-hidden="true" /> Tutorial</Button>
    </div>}
    {open && <>
      {found && rect && <div aria-hidden="true" className="pointer-events-none fixed z-[90] rounded-lg border-2 border-sky-400" style={{ top: rect.top - 5, left: rect.left - 5, width: rect.width + 10, height: rect.height + 10, boxShadow: "0 0 0 9999px #0009" }} />}
      <section role="region" aria-label="Visita guiada" className="fixed bottom-4 right-4 z-[100] max-h-[45svh] w-[min(380px,calc(100vw-32px))] overflow-y-auto rounded-xl border bg-background p-5 text-foreground shadow-2xl">
        <div className="flex items-center justify-between gap-3"><span className="text-xs text-muted-foreground">Etapa {index + 1} de {steps.length}</span><Button variant="ghost" onClick={() => setOpen(false)}>Encerrar</Button></div>
        <div aria-live="polite"><h2 className="text-lg font-semibold">{step.title}</h2><p className="mt-2 text-sm leading-relaxed">{step.text}</p>
        <p className="mt-3 text-sm text-muted-foreground">{waiting ? "Localizando o elemento nesta página…" : found ? "O contorno azul indica onde encontrar este recurso. Você pode interagir com a página." : "Este elemento não está disponível para sua conta ou ainda não carregou. Você pode seguir para a próxima etapa."}</p></div>
        <div className="mt-4 flex justify-between"><Button variant="outline" disabled={index === 0} onClick={() => go(index - 1)}>Anterior</Button><Button ref={nextButton} onClick={() => index === steps.length - 1 ? setOpen(false) : go(index + 1)}>{index === steps.length - 1 ? "Concluir" : "Próximo"}</Button></div>
      </section>
    </>}
  </>
}
