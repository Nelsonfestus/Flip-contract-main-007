import { Link, useRouter } from '@tanstack/react-router'
import { ChevronLeft, LogOut, Shield } from 'lucide-react'
import GlobalSearch from '../GlobalSearch'
import { useCrm } from '../../lib/crm/context'

interface CrmTopBarProps {
  backTo: string
}

export function CrmTopBar({ backTo }: CrmTopBarProps) {
  const router = useRouter()
  const { user, demoMode, exitDemo, logout } = useCrm()

  return (
    <nav
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: 'rgba(18,22,28,0.95)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(47,58,74,0.5)',
      }}
    >
      <div
        style={{
          maxWidth: 1400,
          margin: '0 auto',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 64,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button
            type="button"
            onClick={() => {
              if (window.history.length > 1) router.history.back()
              else router.navigate({ to: (backTo !== '/' ? backTo : '/properties') as any })
            }}
            style={{
              color: '#f5f0eb',
              background: 'transparent',
              border: '1px solid #3d4e65',
              borderRadius: 8,
              padding: '6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s',
            }}
          >
            <ChevronLeft size={20} />
          </button>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #ff7e5f, #e86830)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: 14,
              color: '#000',
              fontWeight: 700,
              boxShadow: '0 2px 8px rgba(255,126,95,0.25)',
            }}
          >
            CRM
          </div>
          <div>
            <span
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: 20,
                letterSpacing: '0.06em',
                color: '#f5f0eb',
                display: 'block',
                lineHeight: 1.1,
              }}
            >
              Deal Command Center
            </span>
            <span style={{ fontSize: 11, color: '#4a4440', letterSpacing: '0.02em' }}>Wholesale CRM</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <GlobalSearch />
          {demoMode ? (
            <span className="badge badge-green" style={{ fontSize: 11, display: 'flex', alignItems: 'center', gap: 4 }}>
              <Shield size={10} /> PRO ACCESS
            </span>
          ) : (
            <span style={{ color: '#6b6560', fontSize: 12 }} className="crm-user-email">
              {user?.email}
            </span>
          )}
          <Link
            to={backTo as '/'}
            onClick={() => {
              if (demoMode) exitDemo()
              else logout()
            }}
            className="crm-back-to-hub-btn"
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid #3d4e65',
              borderRadius: 10,
              padding: '8px 14px',
              cursor: 'pointer',
              color: '#9a918a',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontFamily: "'DM Sans', sans-serif",
              fontSize: 13,
              transition: 'all 0.2s',
              textDecoration: 'none',
            }}
          >
            <LogOut size={14} />
            <span className="crm-logout-text">{demoMode ? 'Back to Hub' : 'Logout'}</span>
          </Link>
        </div>
      </div>
    </nav>
  )
}
