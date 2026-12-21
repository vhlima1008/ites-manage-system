import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { CircleHelp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog"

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

export function InteractiveTutorial() {
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)
  const navigate = useNavigate()
  const step = steps[index]
  return <>
    <div className="flex min-h-12 justify-end border-b bg-background px-4 py-2 text-foreground">
      <Button variant="outline" onClick={() => setOpen(true)} aria-label="Abrir tutorial interativo"><CircleHelp aria-hidden="true" /> Tutorial</Button>
    </div>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[85svh] overflow-y-auto sm:max-w-xl">
        <p className="text-xs font-medium text-muted-foreground" aria-live="polite">Tutorial · Etapa {index + 1} de {steps.length}</p>
        <DialogTitle>{step.title}</DialogTitle>
        <DialogDescription>{step.text}</DialogDescription>
        <label className="grid gap-2 text-sm">Escolher assunto
          <select className="rounded-lg border bg-background p-2 text-foreground" value={index} onChange={event => setIndex(Number(event.target.value))}>
            {steps.map((item, i) => <option key={item.path} value={i}>{i + 1}. {item.title}</option>)}
          </select>
        </label>
        <Button variant="outline" onClick={() => { setOpen(false); navigate(step.path) }}>{step.action}</Button>
        <div className="flex justify-between gap-3">
          <Button variant="ghost" disabled={index === 0} onClick={() => setIndex(index - 1)}>Anterior</Button>
          <Button onClick={() => index === steps.length - 1 ? setOpen(false) : setIndex(index + 1)}>{index === steps.length - 1 ? "Concluir" : "Próximo"}</Button>
        </div>
      </DialogContent>
    </Dialog>
  </>
}
