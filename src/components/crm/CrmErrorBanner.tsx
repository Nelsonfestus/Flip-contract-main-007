import { AlertCircle, X } from 'lucide-react'
import { useCrm } from '../../lib/crm/context'

export function CrmErrorBanner() {
  const { error, setError } = useCrm()
  if (!error) return null
  return (
    <div
      style={{
        background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)',
        borderRadius: 12, padding: '14px 18px', marginBottom: 24,
        display: 'flex', alignItems: 'center', gap: 10, backdropFilter: 'blur(8px)',
      }}
    >
      <AlertCircle size={16} color="#ef4444" />
      <span style={{ color: '#ef4444', fontSize: 13, flex: 1 }}>{error}</span>
      <button
        onClick={() => setError('')}
        style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: 4 }}
      >
        <X size={16} />
      </button>
    </div>
  )
}
