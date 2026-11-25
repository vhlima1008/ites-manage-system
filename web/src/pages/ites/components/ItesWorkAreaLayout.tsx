import { useState, type ReactNode } from "react"
import { AppHeader, MainLayout } from "@/layout/MainLayout"
import { AppSidebar } from "@/layout/PlatformSidebar"
import { PlatformBreadcrumb } from "@/layout/PlatformBreadcrumb"
import { WorkAreaPageHeader } from "@/layout/WorkAreaPageHeader"

type Props = {
  title: string
  description: string
  children: ReactNode
}

/** Mantém as áreas de operação da ITES dentro da navegação compartilhada. */
export function ItesWorkAreaLayout({ title, description, children }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => localStorage.getItem("builder-sidebar-collapsed") === "true",
  )

  function toggleSidebar() {
    if (window.matchMedia("(max-width: 767px)").matches) {
      setMobileOpen((value) => !value)
      return
    }
    setSidebarCollapsed((value) => {
      localStorage.setItem("builder-sidebar-collapsed", String(!value))
      return !value
    })
  }

  return (
    <MainLayout
      sidebar={<AppSidebar collapsed={sidebarCollapsed} onClose={() => setMobileOpen(false)} />}
      mobileSidebar={<AppSidebar onClose={() => setMobileOpen(false)} />}
      header={(
        <AppHeader
          onToggleSidebar={toggleSidebar}
          sidebarCollapsed={sidebarCollapsed}
          showPlatformThemeToggle
          className="px-3!"
        >
          <PlatformBreadcrumb current={title} />
        </AppHeader>
      )}
      mobileOpen={mobileOpen}
      onMobileOpenChange={setMobileOpen}
      sidebarLabel="Navegação principal"
      contentClassName="overflow-y-auto"
    >
      <main className="mx-auto flex w-full max-w-[1400px] flex-col gap-6 px-5 py-8 sm:px-8 lg:px-10">
        <WorkAreaPageHeader title={title} description={description} />
        <div className="ites-admin-content space-y-5">{children}</div>
      </main>
    </MainLayout>
  )
}
