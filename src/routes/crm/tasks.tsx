import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import {
  Calendar, CheckCircle2, ChevronDown, Circle, Clock, Edit3, ListTodo, Plus, Save,
  Search, Tag, Trash2, X,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useCrm } from '../../lib/crm/context'
import { PRIORITY_COLORS, PRIORITY_LABELS, TASK_STATUS_COLORS, TASK_STATUS_LABELS } from '../../lib/crm/constants'
import type { Task } from '../../lib/crm/types'

export const Route = createFileRoute('/crm/tasks')({
  component: TasksRoute,
})

function TasksRoute() {
  const { tasks, setTasks, tasksLoading, fetchTasks, user, demoMode, setError } = useCrm()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Task | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [formTitle, setFormTitle] = useState('')
  const [formDescription, setFormDescription] = useState('')
  const [formPriority, setFormPriority] = useState<Task['priority']>('medium')
  const [formStatus, setFormStatus] = useState<Task['status']>('todo')
  const [formDueDate, setFormDueDate] = useState('')
  const [formContactName, setFormContactName] = useState('')
  const [formTags, setFormTags] = useState('')

  useEffect(() => { fetchTasks() }, [fetchTasks])

  const filtered = useMemo(() => tasks.filter(t => {
    if (priorityFilter && t.priority !== priorityFilter) return false
    if (statusFilter && t.status !== statusFilter) return false
    if (searchQuery && !(
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.contactName?.toLowerCase().includes(searchQuery.toLowerCase())
    )) return false
    return true
  }), [tasks, searchQuery, priorityFilter, statusFilter])

  const stats = useMemo(() => ({
    total: tasks.length,
    todo: tasks.filter(t => t.status === 'todo').length,
    inProgress: tasks.filter(t => t.status === 'in_progress').length,
    done: tasks.filter(t => t.status === 'done').length,
    urgent: tasks.filter(t => t.priority === 'urgent' && t.status !== 'done').length,
  }), [tasks])

  function resetForm() {
    setFormTitle(''); setFormDescription(''); setFormPriority('medium'); setFormStatus('todo')
    setFormDueDate(''); setFormContactName(''); setFormTags(''); setEditing(null)
  }
  function openAdd() { resetForm(); setShowForm(true) }
  function openEdit(task: Task) {
    setFormTitle(task.title); setFormDescription(task.description || ''); setFormPriority(task.priority)
    setFormStatus(task.status); setFormDueDate(task.dueDate || ''); setFormContactName(task.contactName || '')
    setFormTags((task.tags || []).join(', ')); setEditing(task); setShowForm(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    const tagList = formTags.split(',').map(t => t.trim()).filter(Boolean)
    const payload = {
      title: formTitle, description: formDescription || undefined, priority: formPriority,
      status: formStatus, due_date: formDueDate || undefined, contact_name: formContactName || undefined,
      tags: tagList, user_id: user?.id,
      completed_at: formStatus === 'done' ? new Date().toISOString() : undefined,
    }
    if (demoMode) {
      const now = new Date().toISOString()
      if (editing) {
        setTasks(prev => prev.map(t => t.id === editing.id ? { ...t, title: formTitle, description: formDescription, priority: formPriority, status: formStatus, dueDate: formDueDate, contactName: formContactName, tags: tagList, updatedAt: now } : t))
      } else {
        setTasks(prev => [{ id: `demo-${Date.now()}`, title: formTitle, description: formDescription, priority: formPriority, status: formStatus, dueDate: formDueDate, contactName: formContactName, tags: tagList, createdAt: now, updatedAt: now } as Task, ...prev])
      }
      setShowForm(false); resetForm(); return
    }
    try {
      if (editing) {
        const { error } = await supabase.from('tasks').update({ ...payload, updated_at: new Date().toISOString() }).eq('id', editing.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('tasks').insert(payload)
        if (error) throw error
      }
      setShowForm(false); resetForm(); fetchTasks()
    } catch (err: any) { setError(err.message || 'Failed to save task') }
  }

  async function toggleStatus(task: Task) {
    const newStatus: Task['status'] = task.status === 'done' ? 'todo' : task.status === 'todo' ? 'in_progress' : 'done'
    if (demoMode) {
      setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: newStatus, updatedAt: new Date().toISOString() } : t))
      return
    }
    try {
      const { error } = await supabase.from('tasks').update({ status: newStatus, completed_at: newStatus === 'done' ? new Date().toISOString() : null, updated_at: new Date().toISOString() }).eq('id', task.id)
      if (error) throw error
      fetchTasks()
    } catch (err: any) { setError(err.message || 'Failed to update') }
  }

  async function handleDelete(task: Task) {
    if (!confirm(`Delete "${task.title}"?`)) return
    if (demoMode) { setTasks(prev => prev.filter(t => t.id !== task.id)); return }
    try {
      const { error } = await supabase.from('tasks').delete().eq('id', task.id)
      if (error) throw error
      setTasks(prev => prev.filter(t => t.id !== task.id))
    } catch (err: any) { setError(err.message || 'Delete failed') }
  }

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 34, color: '#f5f0eb', margin: 0, letterSpacing: '0.04em', lineHeight: 1.1 }}>Tasks</h2>
          <p style={{ fontSize: 13, color: '#6b6560', marginTop: 4 }}>{stats.todo + stats.inProgress} open · {stats.urgent} urgent</p>
        </div>
        <button onClick={openAdd} className="btn-orange" style={{ padding: '10px 20px', fontSize: 14 }}><Plus size={16} /> New Task</button>
      </div>

      <div className="crm-stats-grid" style={{ display: 'grid', gap: 14, marginBottom: 18 }}>
        <MiniStat label="To Do" value={stats.todo} color="#5ba3d9" />
        <MiniStat label="In Progress" value={stats.inProgress} color="#e8a44a" />
        <MiniStat label="Done" value={stats.done} color="#5cb885" />
        <MiniStat label="Urgent" value={stats.urgent} color="#ef4444" />
      </div>

      <div className="crm-filter-bar" style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <div style={{ flex: 1, position: 'relative', minWidth: 0 }}>
          <Search size={16} color="#6b6560" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
          <input className="input-dark" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search tasks..." style={{ paddingLeft: 38 }} />
        </div>
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <select className="input-dark" value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)} style={{ appearance: 'none', paddingRight: 32, minWidth: 140, cursor: 'pointer' }}>
            <option value="">All Priority</option>
            {Object.keys(PRIORITY_LABELS).map(p => <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>)}
          </select>
          <ChevronDown size={14} color="#6b6560" style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
        </div>
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <select className="input-dark" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ appearance: 'none', paddingRight: 32, minWidth: 140, cursor: 'pointer' }}>
            <option value="">All Status</option>
            {Object.keys(TASK_STATUS_LABELS).map(s => <option key={s} value={s}>{TASK_STATUS_LABELS[s]}</option>)}
          </select>
          <ChevronDown size={14} color="#6b6560" style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
        </div>
      </div>

      <div style={{ background: '#263040', border: '1px solid #3d4e65', borderRadius: 14, overflow: 'hidden' }}>
        {tasksLoading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#6b6560' }}>Loading tasks...</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#6b6560' }}>
            <ListTodo size={32} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
            <p>No tasks match your filters.</p>
          </div>
        ) : filtered.map(task => (
          <div key={task.id} className="crm-list-row" style={{ padding: '14px 20px', borderBottom: '1px solid #2e3a4d', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <button onClick={() => toggleStatus(task)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, marginTop: 2, color: TASK_STATUS_COLORS[task.status] }}>
              {task.status === 'done' ? <CheckCircle2 size={18} /> : task.status === 'in_progress' ? <Clock size={18} /> : <Circle size={18} />}
            </button>
            <div style={{ width: 4, alignSelf: 'stretch', borderRadius: 2, background: PRIORITY_COLORS[task.priority], flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start' }}>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 14, color: task.status === 'done' ? '#6b6560' : '#f5f0eb', fontWeight: 500, textDecoration: task.status === 'done' ? 'line-through' : 'none' }}>{task.title}</div>
                  {task.description && <div style={{ fontSize: 12, color: '#6b6560', marginTop: 4 }}>{task.description}</div>}
                  <div style={{ display: 'flex', gap: '4px 12px', flexWrap: 'wrap', marginTop: 8, fontSize: 11, color: '#6b6560' }}>
                    <span style={{ color: PRIORITY_COLORS[task.priority], fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{PRIORITY_LABELS[task.priority]}</span>
                    {task.dueDate && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Calendar size={10} />{new Date(task.dueDate).toLocaleDateString()}</span>}
                    {task.contactName && <span>· {task.contactName}</span>}
                    {task.tags && task.tags.length > 0 && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Tag size={10} />{task.tags.join(', ')}</span>}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 2 }}>
                  <button onClick={() => openEdit(task)} style={iconBtn}><Edit3 size={16} /></button>
                  <button onClick={() => handleDelete(task)} style={iconBtn}><Trash2 size={16} /></button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div onClick={() => setShowForm(false)} style={modalBackdrop}>
          <div onClick={e => e.stopPropagation()} className="crm-form-modal" style={modalBox}>
            <div style={modalHeader}>
              <h3 style={modalTitle}>{editing ? 'Edit Task' : 'New Task'}</h3>
              <button onClick={() => setShowForm(false)} style={closeBtn}><X size={20} /></button>
            </div>
            <form onSubmit={handleSave}>
              <Field label="Title *"><input className="input-dark" value={formTitle} onChange={e => setFormTitle(e.target.value)} required /></Field>
              <Field label="Description"><textarea className="input-dark" value={formDescription} onChange={e => setFormDescription(e.target.value)} rows={3} style={{ resize: 'vertical' }} /></Field>
              <div className="crm-form-row" style={{ display: 'grid', gap: 12, marginBottom: 14 }}>
                <Field label="Priority">
                  <select className="input-dark" value={formPriority} onChange={e => setFormPriority(e.target.value as Task['priority'])}>
                    {Object.keys(PRIORITY_LABELS).map(p => <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>)}
                  </select>
                </Field>
                <Field label="Status">
                  <select className="input-dark" value={formStatus} onChange={e => setFormStatus(e.target.value as Task['status'])}>
                    {Object.keys(TASK_STATUS_LABELS).map(s => <option key={s} value={s}>{TASK_STATUS_LABELS[s]}</option>)}
                  </select>
                </Field>
              </div>
              <div className="crm-form-row" style={{ display: 'grid', gap: 12, marginBottom: 14 }}>
                <Field label="Due Date"><input className="input-dark" type="date" value={formDueDate} onChange={e => setFormDueDate(e.target.value)} /></Field>
                <Field label="Contact"><input className="input-dark" value={formContactName} onChange={e => setFormContactName(e.target.value)} /></Field>
              </div>
              <Field label="Tags (comma separated)"><input className="input-dark" value={formTags} onChange={e => setFormTags(e.target.value)} /></Field>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowForm(false)} className="btn-ghost">Cancel</button>
                <button type="submit" className="btn-orange"><Save size={14} /> Save Task</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

const iconBtn: React.CSSProperties = { background: 'none', border: 'none', color: '#6b6560', cursor: 'pointer', padding: 6, borderRadius: 6 }
const modalBackdrop: React.CSSProperties = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }
const modalBox: React.CSSProperties = { background: '#263040', border: '1px solid #3d4e65', borderRadius: 16, padding: '28px 32px', width: '100%', maxWidth: 560, maxHeight: '90vh', overflowY: 'auto' }
const modalHeader: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }
const modalTitle: React.CSSProperties = { fontFamily: "'Bebas Neue', sans-serif", fontSize: 24, color: '#f5f0eb', margin: 0, letterSpacing: '0.04em' }
const closeBtn: React.CSSProperties = { background: 'none', border: 'none', color: '#6b6560', cursor: 'pointer', padding: 4 }

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: 'block', fontSize: 12, color: '#6b6560', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</label>
      {children}
    </div>
  )
}

function MiniStat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div style={{ background: '#263040', border: '1px solid #3d4e65', borderRadius: 14, padding: '16px 18px' }}>
      <div style={{ fontSize: 11, color: '#6b6560', textTransform: 'uppercase', letterSpacing: '0.12em', fontWeight: 600, marginBottom: 6 }}>{label}</div>
      <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 28, color, letterSpacing: '0.02em', lineHeight: 1 }}>{value}</div>
    </div>
  )
}
