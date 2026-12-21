import { InteractiveTutorial } from "@/layout/InteractiveTutorial"
import { lazy, Suspense } from "react"
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useParams,
} from "react-router-dom"
import type { ReactNode } from "react"
import { ThemeProvider } from "@/components/theme-provider"
import { AuthProvider } from "@/context/auth/auth.context"

import Private from "./routes/Private"
import Public from "./routes/Public"
import { webPaths } from "./helpers/route-paths"
import { PageLoader } from "@/pages/auxiliary/PageLoader"
import { InternalModuleLayout } from "@/layout/InternalModuleLayout"
import { InternalShell } from "@/layout/InternalShell"

// ─── Páginas públicas ────────────────────────────────────────────────────────

const TutorialPage = lazy(() => import("@/pages/ites/TutorialPage"))
const PublicRootSitePage = lazy(() => import("@/pages/publications/PublicRootSitePage"))
const GrantsPage = lazy(() => import("@/pages/ites/GrantsPage"))
const AdminDemandsPage = lazy(() => import("@/pages/ites/AdminDemandsPage"))
const DemandAnalyticsPage = lazy(() => import("@/pages/ites/DemandAnalyticsPage"))
const DemandsPage = lazy(() => import("@/pages/ites/DemandsPage"))
const LoginPage = lazy(() => import("@/pages/auth/LoginPage"))
const SignupPage = lazy(() => import("@/pages/auth/SignupPage"))
const SignupConfirmPage = lazy(
  () => import("@/pages/auth/SignupConfirmPage"),
)
const ForgotPasswordPage = lazy(
  () => import("@/pages/auth/ForgotPasswordPage"),
)
const ResetPasswordPage = lazy(
  () => import("@/pages/auth/ResetPasswordPage"),
)
const EmailConfirmPage = lazy(
  () => import("@/pages/auth/EmailConfirmPage"),
)

// ─── Páginas privadas ────────────────────────────────────────────────────────

const AccountSecurityPage = lazy(
  () => import("@/pages/auth/AccountSecurityPage"),
)
const ProjectsPage = lazy(
  () => import("@/pages/projects/ProjectsPage"),
)
const ThemeLabPage = lazy(() => import("@/pages/themes/ThemeLabPage"))
const BuilderPage = lazy(
  () => import("@/pages/editor/BuilderPage"),
)
const PreviewPage = lazy(
  () => import("@/pages/editor/PreviewPage"),
)
const PublicationsPage = lazy(() => import("@/pages/publications/PublicationsPage"))
const PublicationDetailsPage = lazy(() => import("@/pages/publications/PublicationDetailsPage"))
const PublicationReviewInboxPage = lazy(() => import("@/pages/publications/PublicationReviewInboxPage"))
const PublicSitePage = lazy(() => import("@/pages/publications/PublicSitePage"))
const OrganizationMembersPage = lazy(() => import("@/pages/organizations/OrganizationMembersPage"))
const OrganizationAuditPage = lazy(() => import("@/pages/organizations/OrganizationAuditPage"))
const AcceptOrganizationInvitationPage = lazy(() => import("@/pages/organizations/AcceptOrganizationInvitationPage"))

/**
 * Define as rotas públicas, privadas e os redirecionamentos da aplicação.
 *
 * As páginas são carregadas sob demanda, com mensagens específicas
 * para o editor e a visualização prévia.
 */
function RouteProviders({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  if (pathname.startsWith("/p/")) return <AuthProvider>{children}</AuthProvider>
  return <ThemeProvider><AuthProvider>{children}</AuthProvider></ThemeProvider>
}

function LegacyEditorRedirect() {
  const { projectId = "" } = useParams()
  return <Navigate to={`${webPaths.editor}/${encodeURIComponent(projectId)}`} replace />
}

function LegacyPublicationRedirect() {
  const { projectId = "" } = useParams()
  return <Navigate to={`${webPaths.publications}/${encodeURIComponent(projectId)}`} replace />
}

function AppRoutes() {
  const defaultFallback = <PageLoader />
  const editorFallback = <PageLoader />
  const previewFallback = <PageLoader />

  return (
      <Suspense fallback={defaultFallback}>
        <Routes>
          <Route path="/p/:key/*" element={<PublicSitePage />} />
          <Route path="/" element={<PublicRootSitePage portalFallback />} />
          <Route path="/demandas" element={<Navigate to="/solicitar-demanda" replace />} />
          <Route path="/demandas/nova" element={<Navigate to="/solicitar-demanda" replace />} />
          <Route path="/tutorial" element={<TutorialPage />} />
          <Route path="/institucional/:slug" element={<PublicRootSitePage />} />
          <Route path={webPaths.acceptOrganizationInvitation} element={<AcceptOrganizationInvitationPage />} />
          {/* ── Rotas públicas ────────────────────────────────────────── */}

          <Route element={<Public />}>
            <Route path={webPaths.auth} element={<LoginPage />} />
            <Route path={webPaths.login} element={<LoginPage />} />
            <Route path={webPaths.signup} element={<SignupPage />} />
            <Route
              path={webPaths.signupConfirm}
              element={<SignupConfirmPage />}
            />
            <Route
              path={webPaths.forgotPassword}
              element={<ForgotPasswordPage />}
            />
            <Route
              path={webPaths.resetPassword}
              element={<ResetPasswordPage />}
            />
            <Route
              path={webPaths.emailConfirm}
              element={<EmailConfirmPage />}
            />
          </Route>

          {/* ── Rotas privadas ────────────────────────────────────────── */}

          <Route element={<Private />}>
            <Route path="/internal" element={<Navigate to={webPaths.projects} replace />} />
            <Route element={<InternalModuleLayout />}>
              <Route path="/internal/demandas" element={<DemandsPage />} />
            </Route>
            <Route element={<InternalShell />}>
              <Route path="/internal/administracao/demandas" element={<AdminDemandsPage />} />
              <Route path="/internal/administracao/indicadores" element={<DemandAnalyticsPage />} />
              <Route path="/internal/administracao/permissoes" element={<GrantsPage />} />
            </Route>
            <Route path="/conta/configuracoes" element={<Navigate to={webPaths.accountSettings} replace />} />
            <Route path="/editor" element={<Navigate to={webPaths.projects} replace />} />
            <Route path="/administracao/editor" element={<Navigate to={webPaths.projects} replace />} />
            <Route path="/administracao/demandas" element={<Navigate to="/internal/administracao/demandas" replace />} />
            <Route path="/administracao/indicadores" element={<Navigate to="/internal/administracao/indicadores" replace />} />
            <Route path="/administracao/permissoes" element={<Navigate to="/internal/administracao/permissoes" replace />} />
            <Route
              path={webPaths.accountSettings}
              element={<AccountSecurityPage />}
            />
            <Route
              path="/conta/seguranca"
              element={<Navigate to={webPaths.accountSettings} replace />}
            />
            <Route
              path={webPaths.projects}
              element={<ProjectsPage />}
            />
            <Route path={webPaths.themes} element={<ThemeLabPage />} />
            <Route path={webPaths.publications} element={<PublicationsPage />} />
            <Route path={webPaths.publicationReviewInbox} element={<PublicationReviewInboxPage />} />
            <Route path={webPaths.publicationDetails} element={<PublicationDetailsPage />} />
            <Route path={webPaths.organizationMembers} element={<OrganizationMembersPage />} />
            <Route path={webPaths.organizationAudit} element={<OrganizationAuditPage />} />
            <Route
              path={webPaths.editor}
              element={
                <Suspense fallback={editorFallback}>
                  <BuilderPage />
                </Suspense>
              }
            />
            <Route
              path={`${webPaths.editor}/:projectId`}
              element={<Suspense fallback={editorFallback}><BuilderPage /></Suspense>}
            />
            <Route
              path="/editor/:projectId"
              element={<LegacyEditorRedirect />}
            />
            <Route
              path={webPaths.preview}
              element={
                <Suspense fallback={previewFallback}>
                  <PreviewPage />
                </Suspense>
              }
            />
            <Route
              path={`${webPaths.preview}/*`}
              element={
                <Suspense fallback={previewFallback}>
                  <PreviewPage />
                </Suspense>
              }
            />
            {/* Compatibilidade com links internos anteriores ao espaço /internal. */}
            <Route path="/projects" element={<Navigate to={webPaths.projects} replace />} />
            <Route path="/themes" element={<Navigate to={webPaths.themes} replace />} />
            <Route path="/publications" element={<Navigate to={webPaths.publications} replace />} />
            <Route path="/publications/:projectId" element={<LegacyPublicationRedirect />} />
            <Route path="/publication/reviews" element={<Navigate to={webPaths.publicationReviewInbox} replace />} />
            <Route path="/organizations/members" element={<Navigate to={webPaths.organizationMembers} replace />} />
            <Route path="/organizations/audit" element={<Navigate to={webPaths.organizationAudit} replace />} />
            <Route path="/preview" element={<Navigate to={webPaths.preview} replace />} />
            <Route path="/preview/*" element={<Navigate to={webPaths.preview} replace />} />
          </Route>

          {/* ── Rotas auxiliares ──────────────────────────────────────── */}


          <Route path="*" element={<PublicRootSitePage />} />
        </Routes>
      </Suspense>
  )
}

export default function Router() {
  return <BrowserRouter><RouteProviders><InteractiveTutorial /><AppRoutes /></RouteProviders></BrowserRouter>
}
