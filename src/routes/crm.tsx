import { Outlet, createFileRoute } from '@tanstack/react-router'
import { Loader2 } from 'lucide-react'
import { useState } from 'react'
import { CrmAuthScreen } from '../components/crm/CrmAuthScreen'
import { CrmBreadcrumb } from '../components/crm/CrmBreadcrumb'
import { CrmErrorBanner } from '../components/crm/CrmErrorBanner'
import { CrmSidebar } from '../components/crm/CrmSidebar'
import { CrmStyles } from '../components/crm/CrmStyles'
import { CrmTopBar } from '../components/crm/CrmTopBar'
import { CrmProvider, useCrm } from '../lib/crm/context'

export const Route = createFileRoute('/crm')({
  component: CrmLayoutRoute,
  validateSearch: (search: Record<string, unknown>) => ({
    demo: search.demo === 'true' || search.demo === true,
    from: (search.from as string) || '/',
  }),
})

function CrmLayoutRoute() {
  return (
    <CrmProvider>
      <CrmLayout />
    </CrmProvider>
  )
}

function CrmLayout() {
  const { from } = Route.useSearch()
  const { authLoading, user, demoMode } = useCrm()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  if (authLoading) {
    return (
      <div style={{ minHeight: '100dvh', background: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Loader2 size={32} color="#ff7e5f" style={{ animation: 'spin 1s linear infinite' }} />
        <CrmStyles />
      </div>
    )
  }

  if (!user && !demoMode) {
    return (
      <>
        <CrmAuthScreen />
        <CrmStyles />
      </>
    )
  }

  return (
    <div style={{ minHeight: '100dvh', background: 'transparent' }}>
      <CrmTopBar backTo={from} />

      {mobileOpen && (
        <div
          className="crm-sidebar-overlay"
          onClick={() => setMobileOpen(false)}
          style={{ position: 'fixed', inset: 0, zIndex: 89, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
        />
      )}

      <div className="crm-layout" style={{ display: 'flex', minHeight: 'calc(100dvh - 64px)' }}>
        <CrmSidebar collapsed={collapsed} setCollapsed={setCollapsed} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

        <div className="crm-main-area" style={{ flex: 1, minWidth: 0 }}>
          <CrmBreadcrumb onToggleMobile={() => setMobileOpen(!mobileOpen)} />

          <main style={{ maxWidth: 1400, margin: '0 auto', padding: '28px 24px 60px' }}>
            <CrmErrorBanner />
            <Outlet />
          </main>
        </div>
      </div>

      <CrmStyles />
    </div>
  )
}
