import { useState } from "react"
import { Outlet } from "react-router-dom"
import { MainLayout, AppHeader } from "./MainLayout"
import { AppSidebar } from "./PlatformSidebar"
import { PlatformBreadcrumb } from "./PlatformBreadcrumb"
import { useIsMobile } from "@/hooks/use-mobile"

/** Module view inside the same workspace used by projects and publications. */
export function InternalModuleLayout() {
  const mobile = useIsMobile()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem("builder-sidebar-collapsed") === "true")
  function toggleSidebar() {
    if (mobile) setMobileOpen(value => !value)
    else setCollapsed(value => { localStorage.setItem("builder-sidebar-collapsed", String(!value)); return !value })
  }
  return <MainLayout
    sidebar={<AppSidebar collapsed={collapsed} onClose={() => setMobileOpen(false)} />}
    mobileSidebar={<AppSidebar onClose={() => setMobileOpen(false)} />}
    header={<AppHeader onToggleSidebar={toggleSidebar} sidebarCollapsed={collapsed} showPlatformThemeToggle><PlatformBreadcrumb current="Acompanhamento de solicitações" /></AppHeader>}
    mobileOpen={mobileOpen} onMobileOpenChange={setMobileOpen}
    sidebarLabel="Navegação principal" contentClassName="overflow-y-auto">
    <Outlet />
  </MainLayout>
}
