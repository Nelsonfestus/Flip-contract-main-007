import { Link, useRouterState } from '@tanstack/react-router'
import {
  Activity,
  BarChart3,
  ChevronRight,
  ClipboardList,
  ContactIcon,
  FileText,
  Flag,
  Gauge,
  Kanban,
  LayoutDashboard,
  ListTodo,
  PanelLeftClose,
  Send,
  Target,
  Upload,
  Users,
  Zap,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useCrm } from '../../lib/crm/context'

interface NavItem {
  path: string
  label: string
  icon: LucideIcon
  badgeKey?: 'pipeline' | 'activities' | 'tasks' | 'contacts' | 'leads' | 'offers' | 'sent'
}

interface NavGroup {
  group: string
  items: NavItem[]
}

export const CRM_NAV: NavGroup[] = [
  { group: 'Overview', items: [{ path: '/crm/dashboard', label: 'Dashboard', icon: LayoutDashboard }] },
  { group: 'Records', items: [
    { path: '/crm/leads', label: 'Leads', icon: Users, badgeKey: 'leads' },
    { path: '/crm/offers', label: 'Offers', icon: FileText, badgeKey: 'offers' },
    { path: '/crm/sent', label: 'Outreach', icon: Send, badgeKey: 'sent' },
    { path: '/crm/contacts', label: 'Contacts', icon: ContactIcon, badgeKey: 'contacts' },
  ]},
  { group: 'Pipeline', items: [
    { path: '/crm/pipeline', label: 'Deal Pipeline', icon: Kanban, badgeKey: 'pipeline' },
    { path: '/crm/lead-pipeline', label: 'Lead Pipeline', icon: Target },
    { path: '/crm/lead-importer', label: 'Lead Importer', icon: Upload },
    { path: '/crm/deal-tracker', label: 'Deal Tracker', icon: Flag },
    { path: '/crm/deal-maker', label: 'Deal Maker', icon: Zap },
  ]},
  { group: 'Workflow', items: [
    { path: '/crm/tasks', label: 'Tasks', icon: ListTodo, badgeKey: 'tasks' },
    { path: '/crm/activities', label: 'Activities', icon: ClipboardList, badgeKey: 'activities' },
    { path: '/crm/activity-feed', label: 'Activity Feed', icon: Activity },
  ]},
  { group: 'Analytics', items: [
    { path: '/crm/deal-score', label: 'Deal Score', icon: Gauge },
    { path: '/crm/reports', label: 'Reports', icon: BarChart3 },
  ]},
]

interface CrmSidebarProps {
  collapsed: boolean
  setCollapsed: (v: boolean) => void
  mobileOpen: boolean
  setMobileOpen: (v: boolean) => void
}

export function CrmSidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }: CrmSidebarProps) {
  const { items, pipelineData, activities, tasks, contacts } = useCrm()
  const routerState = useRouterState()
  const currentPath = routerState.location.pathname

  function getBadge(key?: NavItem['badgeKey']): number {
    switch (key) {
      case 'pipeline': return Object.values(pipelineData).flat().length
      case 'activities': return activities.length
      case 'tasks': return tasks.filter(t => t.status !== 'done').length
      case 'contacts': return contacts.length
      case 'leads': return items.filter(i => i.type === 'lead').length
      case 'offers': return items.filter(i => i.type === 'offer').length
      case 'sent': return items.filter(i => i.type === 'sent').length
      default: return 0
    }
  }

  return (
    <aside
      className={`crm-sidebar ${collapsed ? 'crm-sidebar-collapsed' : ''} ${mobileOpen ? 'crm-sidebar-mobile-open' : ''}`}
      style={{
        width: collapsed ? 68 : 240,
        background: 'rgba(24,30,40,0.98)',
        borderRight: '1px solid rgba(47,58,74,0.5)',
        position: 'sticky',
        top: 64,
        height: 'calc(100dvh - 64px)',
        overflowY: 'auto',
        overflowX: 'hidden',
        transition: 'width 0.25s cubic-bezier(0.4,0,0.2,1)',
        flexShrink: 0,
        zIndex: 90,
        scrollbarWidth: 'thin',
        scrollbarColor: '#3d4e65 transparent',
      }}
    >
      <div
        className="crm-sidebar-collapse-row"
        style={{
          padding: collapsed && !mobileOpen ? '12px 8px' : '12px 16px',
          borderBottom: '1px solid rgba(47,58,74,0.3)',
          display: 'flex', alignItems: 'center',
          justifyContent: collapsed && !mobileOpen ? 'center' : 'flex-end',
        }}
      >
        <button
          onClick={() => { setCollapsed(!collapsed); setMobileOpen(false) }}
          className="crm-sidebar-toggle"
          style={{
            background: 'none', border: '1px solid rgba(47,58,74,0.4)', borderRadius: 8,
            cursor: 'pointer', color: '#6b6560', padding: '6px 8px',
            display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s',
          }}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={16} /> : <PanelLeftClose size={16} />}
        </button>
      </div>

      <nav style={{ padding: collapsed && !mobileOpen ? '8px 6px' : '8px 12px' }}>
        {CRM_NAV.map(section => (
          <div key={section.group} style={{ marginBottom: 8 }}>
            {(!collapsed || mobileOpen) && (
              <div
                style={{
                  fontSize: 10, color: '#4a4440', textTransform: 'uppercase',
                  letterSpacing: '0.12em', fontWeight: 700, padding: '10px 10px 6px',
                  fontFamily: "'DM Sans', sans-serif",
                }}
              >
                {section.group}
              </div>
            )}
            {collapsed && !mobileOpen && <div style={{ height: 1, background: 'rgba(47,58,74,0.3)', margin: '6px 4px' }} />}
            {section.items.map(item => {
              const isActive = currentPath === item.path || (item.path === '/crm/dashboard' && currentPath === '/crm')
              const isIconOnly = collapsed && !mobileOpen
              const badgeCount = getBadge(item.badgeKey)
              const Icon = item.icon
              return (
                <Link
                  key={item.path}
                  to={item.path as any}
                  onClick={() => setMobileOpen(false)}
                  className={`crm-sidebar-item ${isActive ? 'crm-sidebar-item-active' : ''}`}
                  title={isIconOnly ? item.label : undefined}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10, width: '100%',
                    padding: isIconOnly ? '10px 0' : '9px 10px',
                    justifyContent: isIconOnly ? 'center' : 'flex-start',
                    border: 'none', borderRadius: 8, cursor: 'pointer',
                    background: isActive ? 'rgba(255,126,95,0.1)' : 'transparent',
                    color: isActive ? '#ff7e5f' : '#8a8380',
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: 13,
                    fontWeight: isActive ? 600 : 400,
                    transition: 'all 0.15s',
                    position: 'relative',
                    textDecoration: 'none',
                    borderLeft: isActive ? '3px solid #ff7e5f' : '3px solid transparent',
                  }}
                >
                  <Icon size={isIconOnly ? 20 : 16} style={{ flexShrink: 0 }} />
                  {!isIconOnly && (
                    <>
                      <span style={{ flex: 1, textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.label}
                      </span>
                      {badgeCount > 0 && (
                        <span
                          style={{
                            background: isActive ? 'rgba(255,126,95,0.2)' : 'rgba(255,255,255,0.06)',
                            color: isActive ? '#ff7e5f' : '#6b6560',
                            padding: '1px 7px', borderRadius: 10, fontSize: 10, fontWeight: 700,
                            minWidth: 18, textAlign: 'center',
                          }}
                        >
                          {badgeCount}
                        </span>
                      )}
                    </>
                  )}
                  {isIconOnly && badgeCount > 0 && (
                    <span
                      style={{
                        position: 'absolute', top: 4, right: 8,
                        width: 7, height: 7, borderRadius: '50%',
                        background: isActive ? '#ff7e5f' : '#6b6560',
                      }}
                    />
                  )}
                </Link>
              )
            })}
          </div>
        ))}
      </nav>
    </aside>
  )
}
