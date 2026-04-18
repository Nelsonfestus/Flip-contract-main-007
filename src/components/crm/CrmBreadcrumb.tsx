import { useRouterState } from '@tanstack/react-router'
import { ChevronRight, Menu } from 'lucide-react'
import { CRM_NAV } from './CrmSidebar'

interface CrmBreadcrumbProps {
  onToggleMobile: () => void
}

export function CrmBreadcrumb({ onToggleMobile }: CrmBreadcrumbProps) {
  const routerState = useRouterState()
  const currentPath = routerState.location.pathname
  const label = CRM_NAV.flatMap(g => g.items).find(i => currentPath.startsWith(i.path))?.label ?? 'Dashboard'

  return (
    <div
      className="crm-breadcrumb-bar"
      style={{
        background: 'rgba(38,48,64,0.4)',
        borderBottom: '1px solid rgba(61,78,101,0.3)',
        padding: '10px 24px',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
      }}
    >
      <button
        className="crm-mobile-menu-btn"
        onClick={onToggleMobile}
        style={{
          background: 'none', border: '1px solid #3d4e65', borderRadius: 8,
          cursor: 'pointer', color: '#6b6560', padding: '6px 8px',
          display: 'none', alignItems: 'center', justifyContent: 'center',
        }}
      >
        <Menu size={18} />
      </button>
      <span style={{ fontSize: 12, color: '#4a4440' }}>CRM</span>
      <ChevronRight size={12} color="#3d4e65" />
      <span style={{ fontSize: 12, color: '#9a918a', fontWeight: 500 }}>{label}</span>
    </div>
  )
}
