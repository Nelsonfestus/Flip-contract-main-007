import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useMemo } from 'react'
import {
  Activity as ActivityIcon, BarChart3, Bell, ClipboardList, ContactIcon, DollarSign,
  FileText, Gauge, Kanban, ListTodo, Plus, Send, TrendingUp, Users,
} from 'lucide-react'
import { useCrm } from '../../lib/crm/context'
import { formatMoney, timeAgo } from '../../lib/crm/utils'
import { PRIORITY_COLORS, TASK_STATUS_COLORS, TASK_STATUS_LABELS } from '../../lib/crm/constants'

export const Route = createFileRoute('/crm/dashboard')({
  component: DashboardRoute,
})

function DashboardRoute() {
  const {
    items, fetchItems, pipelineData, fetchPipeline,
    activities, fetchActivities, tasks, fetchTasks, contacts, fetchContacts,
  } = useCrm()

  useEffect(() => {
    fetchItems()
    fetchPipeline()
    fetchActivities()
    fetchTasks()
    fetchContacts()
  }, [fetchItems, fetchPipeline, fetchActivities, fetchTasks, fetchContacts])

  const stats = useMemo(() => {
    const leads = items.filter(i => i.type === 'lead')
    const offers = items.filter(i => i.type === 'offer')
    const sent = items.filter(i => i.type === 'sent')
    const deals = Object.values(pipelineData).flat()
    const pipelineValue = deals.reduce((sum, d) => sum + (Number(d.amount) || 0), 0)
    const closedDeals = (pipelineData['Closed'] || []).length
    const hotTasks = tasks.filter(t => t.status !== 'done' && (t.priority === 'urgent' || t.priority === 'high')).length
    const upcomingReminders = activities.filter(a =>
      a.reminder && !a.reminder.completed && new Date(a.reminder.date) >= new Date()
    ).length
    return {
      leads: leads.length,
      offers: offers.length,
      sent: sent.length,
      deals: deals.length,
      pipelineValue,
      closedDeals,
      hotTasks,
      upcomingReminders,
      contacts: contacts.length,
      activities: activities.length,
    }
  }, [items, pipelineData, tasks, activities, contacts])

  const recentActivities = activities.slice(0, 5)
  const upcomingTasks = tasks
    .filter(t => t.status !== 'done')
    .sort((a, b) => {
      const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 }
      return priorityOrder[a.priority] - priorityOrder[b.priority]
    })
    .slice(0, 5)

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 34, color: '#f5f0eb', margin: 0, letterSpacing: '0.04em', lineHeight: 1.1 }}>Dashboard</h2>
        <p style={{ fontSize: 13, color: '#6b6560', marginTop: 4 }}>Your wholesale operation at a glance</p>
      </div>

      <div className="crm-stats-grid" style={{ display: 'grid', gap: 14, marginBottom: 14 }}>
        <StatCard label="Active Leads" value={stats.leads} icon={<Users size={18} />} color="#5ba3d9" to="/crm/leads" />
        <StatCard label="Offers" value={stats.offers} icon={<FileText size={18} />} color="#a855f7" to="/crm/offers" />
        <StatCard label="Pipeline Deals" value={stats.deals} icon={<Kanban size={18} />} color="#ff7e5f" to="/crm/pipeline" />
        <StatCard label="Pipeline Value" value={formatMoney(stats.pipelineValue)} icon={<DollarSign size={18} />} color="#5cb885" to="/crm/pipeline" />
      </div>

      <div className="crm-secondary-stats" style={{ display: 'grid', gap: 14, marginBottom: 24 }}>
        <StatCard label="Contacts" value={stats.contacts} icon={<ContactIcon size={16} />} color="#e8a44a" small to="/crm/contacts" />
        <StatCard label="Hot Tasks" value={stats.hotTasks} icon={<ListTodo size={16} />} color="#ef4444" small to="/crm/tasks" />
        <StatCard label="Reminders" value={stats.upcomingReminders} icon={<Bell size={16} />} color="#ffb347" small to="/crm/activities" />
        <StatCard label="Closed Deals" value={stats.closedDeals} icon={<TrendingUp size={16} />} color="#22c55e" small to="/crm/reports" />
      </div>

      <div className="crm-dashboard-cols" style={{ display: 'grid', gap: 18 }}>
        <section style={cardStyle}>
          <h3 style={sectionHeader}><ActivityIcon size={16} /> Recent Activities</h3>
          {recentActivities.length === 0 ? (
            <p style={emptyText}>No activities yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {recentActivities.map(a => (
                <div key={a.id} style={rowStyle}>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ color: '#f5f0eb', fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.subject}</div>
                    <div style={{ color: '#6b6560', fontSize: 11, marginTop: 2, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{a.type} · {timeAgo(a.createdAt)}</div>
                  </div>
                </div>
              ))}
              <Link to="/crm/activities" style={{ fontSize: 12, color: '#ff7e5f', textDecoration: 'none', textAlign: 'right', fontWeight: 500 }}>View all →</Link>
            </div>
          )}
        </section>

        <section style={cardStyle}>
          <h3 style={sectionHeader}><ListTodo size={16} /> Upcoming Tasks</h3>
          {upcomingTasks.length === 0 ? (
            <p style={emptyText}>No pending tasks.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {upcomingTasks.map(t => (
                <div key={t.id} style={rowStyle}>
                  <div style={{ width: 4, height: 32, borderRadius: 2, background: PRIORITY_COLORS[t.priority], flexShrink: 0 }} />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ color: '#f5f0eb', fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.title}</div>
                    <div style={{ color: '#6b6560', fontSize: 11, marginTop: 2 }}>
                      <span style={{ color: TASK_STATUS_COLORS[t.status] }}>{TASK_STATUS_LABELS[t.status]}</span>
                      {t.dueDate && ` · Due ${new Date(t.dueDate).toLocaleDateString()}`}
                    </div>
                  </div>
                </div>
              ))}
              <Link to="/crm/tasks" style={{ fontSize: 12, color: '#ff7e5f', textDecoration: 'none', textAlign: 'right', fontWeight: 500 }}>View all →</Link>
            </div>
          )}
        </section>
      </div>

      <section style={{ ...cardStyle, marginTop: 18 }}>
        <h3 style={sectionHeader}><Plus size={16} /> Quick Actions</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 10 }}>
          <QuickLink to="/crm/leads" icon={<Users size={16} />} label="Add Lead" />
          <QuickLink to="/crm/offers" icon={<FileText size={16} />} label="Log Offer" />
          <QuickLink to="/crm/sent" icon={<Send size={16} />} label="Track Outreach" />
          <QuickLink to="/crm/pipeline" icon={<Kanban size={16} />} label="Deal Pipeline" />
          <QuickLink to="/crm/tasks" icon={<ListTodo size={16} />} label="New Task" />
          <QuickLink to="/crm/activities" icon={<ClipboardList size={16} />} label="Log Activity" />
          <QuickLink to="/crm/contacts" icon={<ContactIcon size={16} />} label="Add Contact" />
          <QuickLink to="/crm/deal-score" icon={<Gauge size={16} />} label="Score a Deal" />
          <QuickLink to="/crm/reports" icon={<BarChart3 size={16} />} label="Reports" />
        </div>
      </section>
    </div>
  )
}

const cardStyle: React.CSSProperties = {
  background: '#263040', border: '1px solid #3d4e65', borderRadius: 14, padding: 20,
}
const sectionHeader: React.CSSProperties = {
  fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: '#f5f0eb',
  textTransform: 'uppercase', letterSpacing: '0.12em', display: 'flex',
  alignItems: 'center', gap: 8, marginTop: 0, marginBottom: 14,
}
const rowStyle: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: 10, padding: 10, borderRadius: 8,
  background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(47,58,74,0.3)',
}
const emptyText: React.CSSProperties = { color: '#6b6560', fontSize: 13, margin: 0 }

function StatCard({ label, value, icon, color, to, small }: { label: string; value: string | number; icon: React.ReactNode; color: string; to: string; small?: boolean }) {
  return (
    <Link
      to={to as any}
      className="crm-dashboard-stat"
      style={{
        background: '#263040', border: '1px solid #3d4e65', borderRadius: 14,
        padding: small ? '14px 16px' : '18px 20px', textDecoration: 'none',
        display: 'flex', flexDirection: 'column', gap: 8,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color }}>
        {icon}
        <span style={{ fontSize: 11, color: '#6b6560', textTransform: 'uppercase', letterSpacing: '0.12em', fontWeight: 600 }}>{label}</span>
      </div>
      <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: small ? 24 : 30, color: '#f5f0eb', letterSpacing: '0.02em', lineHeight: 1 }}>
        {value}
      </div>
    </Link>
  )
}

function QuickLink({ to, icon, label }: { to: string; icon: React.ReactNode; label: string }) {
  return (
    <Link
      to={to as any}
      className="crm-quick-action"
      style={{
        display: 'flex', alignItems: 'center', gap: 8,
        background: 'transparent', border: '1px solid #3d4e65', borderRadius: 10,
        padding: '10px 12px', color: '#b0aaa5', fontSize: 13, textDecoration: 'none',
        transition: 'all 0.2s',
      }}
    >
      <span style={{ color: '#ff7e5f', display: 'flex' }}>{icon}</span>
      {label}
    </Link>
  )
}
