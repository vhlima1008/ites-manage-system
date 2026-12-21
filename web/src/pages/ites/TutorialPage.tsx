import { useEffect } from "react"
import { Link, useLocation } from "react-router-dom"
import "./ites.css"

export default function TutorialPage() {
  const { hash } = useLocation()
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash])

  return <main className="ites-page">
    <header className="ites-header">
      <Link to="/">ITES · IFRJ Niterói</Link>
      <nav><Link to="/entrar">Entrar</Link><Link to="/internal/demandas">Minhas demandas</Link></nav>
    </header>
    <div className="ites-queue">
      <h1>Tutorial da plataforma</h1>
      <p>Escolha a atividade que você quer realizar.</p>
      <nav className="ites-toolbar" aria-label="Tópicos do tutorial">
        <a href="#acesso">Acessar a conta</a>
        <a href="#solicitante">Enviar e acompanhar</a>
        <a href="#equipe">Analisar demandas</a>
        <a href="#relatorios">Consultar relatórios</a>
        <a href="#portal">Editar o portal</a>
      </nav>
      <section className="ites-card" id="acesso">
        <h2>Acessar a conta</h2>
        <ol>
          <li>Abra <Link to="/entrar">Entrar</Link> e use o e-mail e a senha da sua conta ITES.</li>
          <li>Se você ainda não tem uma conta, solicite acesso à equipe ITES. Quando o cadastro por e-mail estiver habilitado, você também pode <Link to="/cadastro">criar a conta pelo portal</Link>.</li>
          <li>Para atualizar seu nome ou WhatsApp, abra <Link to="/conta/configuracoes">Configurações da conta</Link> e selecione <strong>Conta</strong>.</li>
        </ol>
      </section>
      <section className="ites-card" id="solicitante">
        <h2>Enviar e acompanhar uma demanda</h2>
        <ol>
          <li>Abra <Link to="/internal/demandas">Minhas demandas</Link>. Se você representa uma organização, selecione uma organização associada ou cadastre uma.</li>
          <li>Informe sua condição, o serviço solicitado e a urgência. Descreva a necessidade com pelo menos dez caracteres e clique em <strong>Enviar demanda</strong>.</li>
          <li>Guarde o código <strong>ITES-</strong>. Em <strong>Solicitações enviadas</strong>, confira a situação e a justificativa da decisão.</li>
        </ol>
      </section>
      <section className="ites-card" id="equipe">
        <h2>Analisar demandas</h2>
        <p>Disponível para contas com permissão de gestão de demandas.</p>
        <ol>
          <li>Abra <Link to="/internal/administracao/demandas">Gestão de demandas</Link>. Use os filtros de situação e urgência ou busque por código, serviço, descrição, solicitante ou organização.</li>
          <li>Clique em <strong>Analisar</strong> para consultar o histórico. Use <strong>Assumir demanda</strong> quando ela estiver livre e o filtro <strong>Minhas análises</strong> para voltar a ela. Se sua conta administra atribuições, selecione e salve um responsável. As alterações de classificação registram quem fez a mudança e quando.</li>
          <li>Se tiver permissão para decidir, informe a justificativa e selecione a próxima situação disponível. Para concluir, preencha também <strong>Informação de conclusão</strong>.</li>
        </ol>
      </section>
      <section className="ites-card" id="relatorios">
        <h2>Consultar indicadores e relatórios</h2>
        <p>Se sua conta tem acesso, abra <Link to="/internal/administracao/indicadores">Indicadores</Link> e filtre o período ou a situação. Use <strong>Abrir</strong> na linha de uma demanda para consultar o relatório individual. Com a permissão de exportação, você também pode baixar um CSV da seleção.</p>
      </section>
      <section className="ites-card" id="portal">
        <h2>Editar e publicar páginas</h2>
        <p>Com uma conta autorizada, abra o <Link to="/internal/projects">Editor</Link> e selecione um projeto. Salve suas alterações como rascunho e confira a prévia. Use a área de publicação quando a página estiver pronta para os visitantes.</p>
      </section>
    </div>
  </main>
}
