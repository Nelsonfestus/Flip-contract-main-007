import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { BarChart3, DollarSign, Download, Printer, TrendingUp } from 'lucide-react'
import { useCrm } from '../../lib/crm/context'
import { formatMoney } from '../../lib/crm/utils'
import { PIPELINE_STAGES, STAGE_COLORS } from '../../lib/crm/constants'

export const Route = createFileRoute('/crm/reports')({
  component: ReportsRoute,
})

type Period = '7d' | '30d' | '90d' | 'all'

function ReportsRoute() {
  const { items, fetchItems, pipelineData, fetchPipeline, activities, fetchActivities, tasks, fetchTasks } = useCrm()
  const [period, setPeriod] = useState<Period>('30d')

  useEffect(() => {
    fetchItems(); fetchPipeline(); fetchActivities(); fetchTasks()
  }, [fetchItems, fetchPipeline, fetchActivities, fetchTasks])

  const since = useMemo(() => {
    if (period === 'all') return new Date(0)
    const days = period === '7d' ? 7 : period === '30d' ? 30 : 90
    return new Date(Date.now() - days * 24 * 60 * 60 * 1000)
  }, [period])

  const scoped = useMemo(() => {
    const scopedItems = items.filter(i => new Date(i.createdAt) >= since)
    const scopedActivities = activities.filter(a => new Date(a.createdAt) >= since)
    const scopedTasks = tasks.filter(t => new Date(t.createdAt) >= since)
    const allDeals = Object.values(pipelineData).flat()
    const scopedDeals = allDeals.filter(d => new Date(d.createdAt) >= since)
    const pipelineValue = allDeals.reduce((s, d) => s + (Number(d.amount) || 0), 0)
    const closedValue = (pipelineData['Closed'] || []).reduce((s, d) => s + (Number(d.amount) || 0), 0)
    const offers = scopedItems.filter(i => i.type === 'offer')
    const acceptedOffers = offers.filter(o => o.status === 'Accepted').length
    const activityByType = scopedActivities.reduce<Record<string, number>>((acc, a) => {
      acc[a.type] = (acc[a.type] || 0) + 1
      return acc
    }, {})
    return {
      leadsCreated: scopedItems.filter(i => i.type === 'lead').length,
      offersMade: offers.length,
      acceptedOffers,
      conversionRate: offers.length ? Math.round((acceptedOffers / offers.length) * 100) : 0,
      dealsCreated: scopedDeals.length,
      tasksCompleted: scopedTasks.filter(t => t.status === 'done').length,
      pipelineValue,
      closedValue,
      activities: scopedActivities.length,
      activityByType,
    }
  }, [items, pipelineData, activities, tasks, since])

  function exportReport() {
    let csv = 'Metric,Value\n'
    csv += `Period,${period}\n`
    csv += `Leads Created,${scoped.leadsCreated}\n`
    csv += `Offers Made,${scoped.offersMade}\n`
    csv += `Offers Accepted,${scoped.acceptedOffers}\n`
    csv += `Conversion Rate,${scoped.conversionRate}%\n`
    csv += `Deals Created,${scoped.dealsCreated}\n`
    csv += `Tasks Completed,${scoped.tasksCompleted}\n`
    csv += `Pipeline Value,${scoped.pipelineValue}\n`
    csv += `Closed Value,${scoped.closedValue}\n`
    csv += `Activities Logged,${scoped.activities}\n`
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `crm-report-${period}-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 34, color: '#f5f0eb', margin: 0, letterSpacing: '0.04em', lineHeight: 1.1 }}>Reports</h2>
          <p style={{ fontSize: 13, color: '#6b6560', marginTop: 4 }}>Pull the numbers that matter</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={exportReport} className="btn-ghost" style={{ padding: '8px 14px', fontSize: 13 }}><Download size={14} /> Export CSV</button>
          <button onClick={() => window.print()} className="btn-ghost" style={{ padding: '8px 14px', fontSize: 13 }}><Printer size={14} /> Print</button>
        </div>
      </div>

      <div className="crm-status-chips" style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {(['7d', '30d', '90d', 'all'] as Period[]).map(p => (
          <button key={p} onClick={() => setPeriod(p)} style={{
            padding: '8px 16px', borderRadius: 8, border: '1px solid',
            borderColor: period === p ? '#ff7e5f' : '#3d4e65',
            background: period === p ? 'rgba(255,126,95,0.1)' : 'transparent',
            color: period === p ? '#ff7e5f' : '#6b6560',
            cursor: 'pointer', fontSize: 12, fontWeight: 600,
          }}>
            {p === 'all' ? 'All Time' : `Last ${p.replace('d', ' days')}`}
          </button>
        ))}
      </div>

      <div className="crm-stats-grid" style={{ display: 'grid', gap: 14, marginBottom: 18 }}>
        <Stat label="Leads Created" value={scoped.leadsCreated} color="#5ba3d9" />
        <Stat label="Offers Made" value={scoped.offersMade} color="#a855f7" />
        <Stat label="Conversion" value={`${scoped.conversionRate}%`} color="#5cb885" />
        <Stat label="Deals Added" value={scoped.dealsCreated} color="#ff7e5f" />
      </div>

      <div className="crm-secondary-stats" style={{ display: 'grid', gap: 14, marginBottom: 24 }}>
        <Stat label="Pipeline Value" value={formatMoney(scoped.pipelineValue)} color="#ffb347" icon={<DollarSign size={16} />} />
        <Stat label="Closed Value" value={formatMoney(scoped.closedValue)} color="#22c55e" icon={<TrendingUp size={16} />} />
        <Stat label="Tasks Done" value={scoped.tasksCompleted} color="#e8a44a" />
        <Stat label="Activities" value={scoped.activities} color="#a855f7" />
      </div>

      <section style={card}>
        <h3 style={sectionHeader}><BarChart3 size={16} /> Pipeline Funnel</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {PIPELINE_STAGES.map(stage => {
            const count = (pipelineData[stage] || []).length
            const max = Math.max(...PIPELINE_STAGES.map(s => (pipelineData[s] || []).length), 1)
            const width = (count / max) * 100
            return (
              <div key={stage} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 120, fontSize: 12, color: '#b0aaa5', flexShrink: 0 }}>{stage}</div>
                <div style={{ flex: 1, background: 'rgba(47,58,74,0.4)', borderRadius: 6, height: 24, overflow: 'hidden' }}>
                  <div style={{ width: `${width}%`, height: '100%', background: STAGE_COLORS[stage], transition: 'width 0.3s' }} />
                </div>
                <div style={{ fontSize: 13, color: '#f5f0eb', fontWeight: 600, width: 36, textAlign: 'right', flexShrink: 0 }}>{count}</div>
              </div>
            )
          })}
        </div>
      </section>

      <section style={{ ...card, marginTop: 18 }}>
        <h3 style={sectionHeader}><BarChart3 size={16} /> Activity Breakdown</h3>
        {Object.keys(scoped.activityByType).length === 0 ? (
          <p style={{ color: '#6b6560', fontSize: 13 }}>No activities in this period.</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 10 }}>
            {Object.entries(scoped.activityByType).map(([type, count]) => (
              <div key={type} style={{ padding: 12, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(47,58,74,0.4)', borderRadius: 10 }}>
                <div style={{ fontSize: 11, color: '#6b6560', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>{type}</div>
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 26, color: '#f5f0eb', marginTop: 4 }}>{count}</div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

const card: React.CSSProperties = { background: '#263040', border: '1px solid #3d4e65', borderRadius: 14, padding: 20 }
const sectionHeader: React.CSSProperties = {
  fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: '#f5f0eb',
  textTransform: 'uppercase', letterSpacing: '0.12em', display: 'flex',
  alignItems: 'center', gap: 8, marginTop: 0, marginBottom: 14,
}

function Stat({ label, value, color, icon }: { label: string; value: string | number; color: string; icon?: React.ReactNode }) {
  return (
    <div style={{ background: '#263040', border: '1px solid #3d4e65', borderRadius: 14, padding: '16px 18px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, color, marginBottom: 8 }}>
        {icon}
        <span style={{ fontSize: 11, color: '#6b6560', textTransform: 'uppercase', letterSpacing: '0.12em', fontWeight: 600 }}>{label}</span>
      </div>
      <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 28, color: '#f5f0eb', letterSpacing: '0.02em', lineHeight: 1 }}>{value}</div>
    </div>
  )
}
