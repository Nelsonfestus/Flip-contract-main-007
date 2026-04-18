import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import {
  Bell, ClipboardList, Edit3, Mail, Paperclip, Phone,
  Plus, Save, Search, StickyNote, Trash2, Users, X,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useCrm } from '../../lib/crm/context'
import { timeAgo } from '../../lib/crm/utils'
import type { Activity, ActivityAttachment } from '../../lib/crm/types'

export const Route = createFileRoute('/crm/activities')({
  component: ActivitiesRoute,
})

const ICONS: Record<Activity['type'], React.ReactNode> = {
  email: <Mail size={14} />,
  call: <Phone size={14} />,
  meeting: <Users size={14} />,
  note: <StickyNote size={14} />,
}
const COLORS: Record<Activity['type'], string> = {
  email: '#5ba3d9', call: '#5cb885', meeting: '#a855f7', note: '#e8a44a',
}

function ActivitiesRoute() {
  const { activities, setActivities, activitiesLoading, fetchActivities, user, demoMode, setError } = useCrm()
  const [filter, setFilter] = useState<Activity['type'] | ''>('')
  const [searchQuery, setSearchQuery] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Activity | null>(null)

  const [formType, setFormType] = useState<Activity['type']>('note')
  const [formSubject, setFormSubject] = useState('')
  const [formDescription, setFormDescription] = useState('')
  const [formContactName, setFormContactName] = useState('')
  const [formContactEmail, setFormContactEmail] = useState('')
  const [formReminderDate, setFormReminderDate] = useState('')
  const [formReminderNote, setFormReminderNote] = useState('')
  const [formAttachments, setFormAttachments] = useState<ActivityAttachment[]>([])

  useEffect(() => { fetchActivities() }, [fetchActivities])

  const filtered = activities.filter(a => {
    if (filter && a.type !== filter) return false
    if (searchQuery && !(
      a.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.contactName?.toLowerCase().includes(searchQuery.toLowerCase())
    )) return false
    return true
  })

  function resetForm() {
    setFormType('note'); setFormSubject(''); setFormDescription(''); setFormContactName('')
    setFormContactEmail(''); setFormReminderDate(''); setFormReminderNote(''); setFormAttachments([])
    setEditing(null)
  }
  function openAdd() { resetForm(); setShowForm(true) }
  function openEdit(a: Activity) {
    setFormType(a.type); setFormSubject(a.subject); setFormDescription(a.description || '')
    setFormContactName(a.contactName || ''); setFormContactEmail(a.contactEmail || '')
    setFormReminderDate(a.reminder?.date || ''); setFormReminderNote(a.reminder?.note || '')
    setFormAttachments(a.attachments || []); setEditing(a); setShowForm(true)
  }

  function handleAttachments(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files) return
    const readers = Array.from(files).map(file => new Promise<ActivityAttachment>(resolve => {
      const reader = new FileReader()
      reader.onload = ev => resolve({
        id: `att-${Date.now()}-${Math.random()}`, name: file.name, type: file.type,
        size: file.size, dataUrl: (ev.target?.result as string) || '',
      })
      reader.readAsDataURL(file)
    }))
    Promise.all(readers).then(attachments => setFormAttachments(prev => [...prev, ...attachments]))
    e.target.value = ''
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    const reminder = formReminderDate ? { date: formReminderDate, note: formReminderNote, completed: false } : null
    const payload: any = {
      type: formType, subject: formSubject, description: formDescription || undefined,
      contact_name: formContactName || undefined, contact_email: formContactEmail || undefined,
      attachments: formAttachments, reminder, user_id: user?.id,
    }
    if (demoMode) {
      const now = new Date().toISOString()
      if (editing) {
        setActivities(prev => prev.map(a => a.id === editing.id ? {
          ...a, type: formType, subject: formSubject, description: formDescription,
          contactName: formContactName, contactEmail: formContactEmail,
          reminder, attachments: formAttachments, updatedAt: now,
        } : a))
      } else {
        setActivities(prev => [{
          id: `demo-${Date.now()}`, type: formType, subject: formSubject, description: formDescription,
          contactName: formContactName, contactEmail: formContactEmail, reminder, attachments: formAttachments,
          createdAt: now, updatedAt: now,
        }, ...prev])
      }
      setShowForm(false); resetForm(); return
    }
    try {
      if (editing) {
        const { error } = await supabase.from('activities').update({ ...payload, updated_at: new Date().toISOString() }).eq('id', editing.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('activities').insert(payload)
        if (error) throw error
      }
      setShowForm(false); resetForm(); fetchActivities()
    } catch (err: any) { setError(err.message || 'Failed to save activity') }
  }

  async function handleDelete(a: Activity) {
    if (!confirm(`Delete "${a.subject}"?`)) return
    if (demoMode) { setActivities(prev => prev.filter(x => x.id !== a.id)); return }
    try {
      const { error } = await supabase.from('activities').delete().eq('id', a.id)
      if (error) throw error
      setActivities(prev => prev.filter(x => x.id !== a.id))
    } catch (err: any) { setError(err.message || 'Delete failed') }
  }

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 34, color: '#f5f0eb', margin: 0, letterSpacing: '0.04em', lineHeight: 1.1 }}>Activities</h2>
          <p style={{ fontSize: 13, color: '#6b6560', marginTop: 4 }}>Log every call, email, meeting, and note</p>
        </div>
        <button onClick={openAdd} className="btn-orange" style={{ padding: '10px 20px', fontSize: 14 }}><Plus size={16} /> Log Activity</button>
      </div>

      <div className="crm-status-chips" style={{ display: 'flex', gap: 8, marginBottom: 16, overflowX: 'auto', paddingBottom: 4 }}>
        {(['', 'call', 'email', 'meeting', 'note'] as const).map(t => (
          <button key={t || 'all'} onClick={() => setFilter(t as any)} style={{
            padding: '6px 12px', borderRadius: 8, border: '1px solid',
            borderColor: filter === t ? (t ? COLORS[t as Activity['type']] : '#ff7e5f') : '#3d4e65',
            background: filter === t ? (t ? `${COLORS[t as Activity['type']]}15` : 'rgba(255,126,95,0.1)') : 'transparent',
            color: filter === t ? (t ? COLORS[t as Activity['type']] : '#ff7e5f') : '#6b6560',
            cursor: 'pointer', fontSize: 12, fontFamily: "'DM Sans', sans-serif", fontWeight: 500,
            whiteSpace: 'nowrap', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 6,
          }}>
            {t && ICONS[t as Activity['type']]}
            {t ? t.charAt(0).toUpperCase() + t.slice(1) : 'All'}
          </button>
        ))}
      </div>

      <div style={{ position: 'relative', marginBottom: 16 }}>
        <Search size={16} color="#6b6560" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
        <input className="input-dark" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search activities..." style={{ paddingLeft: 38 }} />
      </div>

      <div style={{ background: '#263040', border: '1px solid #3d4e65', borderRadius: 14, overflow: 'hidden' }}>
        {activitiesLoading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#6b6560' }}>Loading...</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#6b6560' }}>
            <ClipboardList size={32} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
            <p>No activities match your filters.</p>
          </div>
        ) : filtered.map(a => (
          <div key={a.id} className="crm-list-row" style={{ padding: '14px 20px', borderBottom: '1px solid #2e3a4d', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: `${COLORS[a.type]}20`, color: COLORS[a.type], display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              {ICONS[a.type]}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 14, color: '#f5f0eb', fontWeight: 500 }}>{a.subject}</div>
                  {a.description && <div style={{ fontSize: 12, color: '#6b6560', marginTop: 4 }}>{a.description}</div>}
                  <div style={{ display: 'flex', gap: '4px 12px', flexWrap: 'wrap', marginTop: 8, fontSize: 11, color: '#6b6560' }}>
                    <span style={{ color: COLORS[a.type], fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{a.type}</span>
                    <span>{timeAgo(a.createdAt)}</span>
                    {a.contactName && <span>· {a.contactName}</span>}
                    {a.attachments && a.attachments.length > 0 && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Paperclip size={10} />{a.attachments.length}</span>}
                    {a.reminder && <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: a.reminder.completed ? '#5cb885' : '#ffb347' }}><Bell size={10} />{new Date(a.reminder.date).toLocaleDateString()}</span>}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 2 }}>
                  <button onClick={() => openEdit(a)} style={iconBtn}><Edit3 size={16} /></button>
                  <button onClick={() => handleDelete(a)} style={iconBtn}><Trash2 size={16} /></button>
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
              <h3 style={modalTitle}>{editing ? 'Edit Activity' : 'Log Activity'}</h3>
              <button onClick={() => setShowForm(false)} style={closeBtn}><X size={20} /></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="crm-form-row" style={{ display: 'grid', gap: 12, marginBottom: 14 }}>
                <Field label="Type">
                  <select className="input-dark" value={formType} onChange={e => setFormType(e.target.value as Activity['type'])}>
                    <option value="note">Note</option><option value="call">Call</option>
                    <option value="email">Email</option><option value="meeting">Meeting</option>
                  </select>
                </Field>
                <Field label="Subject *"><input className="input-dark" value={formSubject} onChange={e => setFormSubject(e.target.value)} required /></Field>
              </div>
              <Field label="Description"><textarea className="input-dark" value={formDescription} onChange={e => setFormDescription(e.target.value)} rows={3} style={{ resize: 'vertical' }} /></Field>
              <div className="crm-form-row" style={{ display: 'grid', gap: 12, marginBottom: 14 }}>
                <Field label="Contact Name"><input className="input-dark" value={formContactName} onChange={e => setFormContactName(e.target.value)} /></Field>
                <Field label="Contact Email"><input className="input-dark" type="email" value={formContactEmail} onChange={e => setFormContactEmail(e.target.value)} /></Field>
              </div>
              <div className="crm-form-row" style={{ display: 'grid', gap: 12, marginBottom: 14 }}>
                <Field label="Reminder Date"><input className="input-dark" type="datetime-local" value={formReminderDate} onChange={e => setFormReminderDate(e.target.value)} /></Field>
                <Field label="Reminder Note"><input className="input-dark" value={formReminderNote} onChange={e => setFormReminderNote(e.target.value)} /></Field>
              </div>
              <Field label="Attachments">
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px', borderRadius: 8, border: '1px dashed #3d4e65', color: '#6b6560', cursor: 'pointer', fontSize: 13 }}>
                  <Paperclip size={14} /> Add files
                  <input type="file" multiple onChange={handleAttachments} style={{ display: 'none' }} />
                </label>
                {formAttachments.length > 0 && (
                  <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {formAttachments.map(att => (
                      <div key={att.id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#b0aaa5' }}>
                        <Paperclip size={12} /> <span style={{ flex: 1 }}>{att.name}</span>
                        <button type="button" onClick={() => setFormAttachments(prev => prev.filter(a => a.id !== att.id))} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}>
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </Field>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowForm(false)} className="btn-ghost">Cancel</button>
                <button type="submit" className="btn-orange"><Save size={14} /> Save</button>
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
