import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import {
  Building2, ChevronDown, ContactIcon, Edit3, Mail, MapPin, Phone, Plus, Save, Search, Trash2, X,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useCrm } from '../../lib/crm/context'
import { ROLE_COLORS, ROLE_LABELS, TAG_COLORS } from '../../lib/crm/constants'
import type { Contact } from '../../lib/crm/types'

export const Route = createFileRoute('/crm/contacts')({
  component: ContactsRoute,
})

function ContactsRoute() {
  const { contacts, setContacts, contactsLoading, fetchContacts, user, demoMode, setError } = useCrm()
  const [roleFilter, setRoleFilter] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Contact | null>(null)

  const [formName, setFormName] = useState('')
  const [formEmail, setFormEmail] = useState('')
  const [formPhone, setFormPhone] = useState('')
  const [formCompany, setFormCompany] = useState('')
  const [formAddress, setFormAddress] = useState('')
  const [formRole, setFormRole] = useState<Contact['role']>('seller')
  const [formTags, setFormTags] = useState('')
  const [formNotes, setFormNotes] = useState('')
  const [formSource, setFormSource] = useState('')

  useEffect(() => { fetchContacts() }, [fetchContacts])

  const filtered = useMemo(() => contacts.filter(c => {
    if (roleFilter && c.role !== roleFilter) return false
    if (searchQuery && !(
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone?.includes(searchQuery) ||
      c.company?.toLowerCase().includes(searchQuery.toLowerCase())
    )) return false
    return true
  }), [contacts, roleFilter, searchQuery])

  function resetForm() {
    setFormName(''); setFormEmail(''); setFormPhone(''); setFormCompany(''); setFormAddress('')
    setFormRole('seller'); setFormTags(''); setFormNotes(''); setFormSource(''); setEditing(null)
  }
  function openAdd() { resetForm(); setShowForm(true) }
  function openEdit(c: Contact) {
    setFormName(c.name); setFormEmail(c.email || ''); setFormPhone(c.phone || '')
    setFormCompany(c.company || ''); setFormAddress(c.address || ''); setFormRole(c.role)
    setFormTags((c.tags || []).join(', ')); setFormNotes(c.notes || ''); setFormSource(c.source || '')
    setEditing(c); setShowForm(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    const tagList = formTags.split(',').map(t => t.trim()).filter(Boolean)
    const payload = {
      name: formName, email: formEmail || undefined, phone: formPhone || undefined,
      company: formCompany || undefined, address: formAddress || undefined, role: formRole,
      tags: tagList, notes: formNotes || undefined, source: formSource || undefined, user_id: user?.id,
    }
    if (demoMode) {
      const now = new Date().toISOString()
      if (editing) {
        setContacts(prev => prev.map(c => c.id === editing.id ? { ...c, ...payload, tags: tagList, updatedAt: now } as Contact : c))
      } else {
        setContacts(prev => [{ ...payload, id: `demo-${Date.now()}`, tags: tagList, createdAt: now, updatedAt: now } as Contact, ...prev])
      }
      setShowForm(false); resetForm(); return
    }
    try {
      if (editing) {
        const { error } = await supabase.from('contacts').update({ ...payload, updated_at: new Date().toISOString() }).eq('id', editing.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('contacts').insert(payload)
        if (error) throw error
      }
      setShowForm(false); resetForm(); fetchContacts()
    } catch (err: any) { setError(err.message || 'Failed to save contact') }
  }

  async function handleDelete(c: Contact) {
    if (!confirm(`Delete "${c.name}"?`)) return
    if (demoMode) { setContacts(prev => prev.filter(x => x.id !== c.id)); return }
    try {
      const { error } = await supabase.from('contacts').delete().eq('id', c.id)
      if (error) throw error
      setContacts(prev => prev.filter(x => x.id !== c.id))
    } catch (err: any) { setError(err.message || 'Delete failed') }
  }

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 34, color: '#f5f0eb', margin: 0, letterSpacing: '0.04em', lineHeight: 1.1 }}>Contacts</h2>
          <p style={{ fontSize: 13, color: '#6b6560', marginTop: 4 }}>{contacts.length} people in your network</p>
        </div>
        <button onClick={openAdd} className="btn-orange" style={{ padding: '10px 20px', fontSize: 14 }}><Plus size={16} /> Add Contact</button>
      </div>

      <div className="crm-status-chips" style={{ display: 'flex', gap: 8, marginBottom: 16, overflowX: 'auto', paddingBottom: 4 }}>
        <button onClick={() => setRoleFilter('')} style={chip(!roleFilter, '#ff7e5f')}>All ({contacts.length})</button>
        {Object.keys(ROLE_LABELS).map(r => {
          const count = contacts.filter(c => c.role === r).length
          if (count === 0) return null
          const active = roleFilter === r
          return (
            <button key={r} onClick={() => setRoleFilter(active ? '' : r)} style={chip(active, ROLE_COLORS[r])}>
              {ROLE_LABELS[r]} <span style={{ opacity: 0.7, fontWeight: 700 }}>{count}</span>
            </button>
          )
        })}
      </div>

      <div className="crm-filter-bar" style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <div style={{ flex: 1, position: 'relative', minWidth: 0 }}>
          <Search size={16} color="#6b6560" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
          <input className="input-dark" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search contacts..." style={{ paddingLeft: 38 }} />
        </div>
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <select className="input-dark" value={roleFilter} onChange={e => setRoleFilter(e.target.value)} style={{ appearance: 'none', paddingRight: 32, minWidth: 150, cursor: 'pointer' }}>
            <option value="">All Roles</option>
            {Object.entries(ROLE_LABELS).map(([r, label]) => <option key={r} value={r}>{label}</option>)}
          </select>
          <ChevronDown size={14} color="#6b6560" style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
        </div>
      </div>

      {contactsLoading ? (
        <div style={{ padding: 40, textAlign: 'center', color: '#6b6560' }}>Loading contacts...</div>
      ) : filtered.length === 0 ? (
        <div style={{ padding: 40, textAlign: 'center', color: '#6b6560', background: '#263040', border: '1px solid #3d4e65', borderRadius: 14 }}>
          <ContactIcon size={32} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
          <p>No contacts match your filters.</p>
        </div>
      ) : (
        <div className="crm-contacts-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
          {filtered.map(c => (
            <div key={c.id} style={{ background: '#263040', border: '1px solid #3d4e65', borderRadius: 14, padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'flex-start' }}>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 15, color: '#f5f0eb', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.name}</div>
                  <div style={{ fontSize: 11, color: ROLE_COLORS[c.role], fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: 3 }}>{ROLE_LABELS[c.role]}</div>
                </div>
                <div style={{ display: 'flex', gap: 2 }}>
                  <button onClick={() => openEdit(c)} style={iconBtn}><Edit3 size={14} /></button>
                  <button onClick={() => handleDelete(c)} style={iconBtn}><Trash2 size={14} /></button>
                </div>
              </div>
              <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, color: '#b0aaa5' }}>
                {c.email && <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Mail size={11} color="#6b6560" />{c.email}</div>}
                {c.phone && <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Phone size={11} color="#6b6560" />{c.phone}</div>}
                {c.company && <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Building2 size={11} color="#6b6560" />{c.company}</div>}
                {c.address && <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><MapPin size={11} color="#6b6560" />{c.address}</div>}
              </div>
              {c.tags && c.tags.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 10 }}>
                  {c.tags.map((tag, i) => (
                    <span key={tag} style={{ fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 6, background: `${TAG_COLORS[i % TAG_COLORS.length]}20`, color: TAG_COLORS[i % TAG_COLORS.length] }}>
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div onClick={() => setShowForm(false)} style={modalBackdrop}>
          <div onClick={e => e.stopPropagation()} className="crm-form-modal" style={modalBox}>
            <div style={modalHeader}>
              <h3 style={modalTitle}>{editing ? 'Edit Contact' : 'New Contact'}</h3>
              <button onClick={() => setShowForm(false)} style={closeBtn}><X size={20} /></button>
            </div>
            <form onSubmit={handleSave}>
              <Field label="Name *"><input className="input-dark" value={formName} onChange={e => setFormName(e.target.value)} required /></Field>
              <div className="crm-form-row" style={{ display: 'grid', gap: 12, marginBottom: 14 }}>
                <Field label="Email"><input className="input-dark" type="email" value={formEmail} onChange={e => setFormEmail(e.target.value)} /></Field>
                <Field label="Phone"><input className="input-dark" value={formPhone} onChange={e => setFormPhone(e.target.value)} /></Field>
              </div>
              <div className="crm-form-row" style={{ display: 'grid', gap: 12, marginBottom: 14 }}>
                <Field label="Company"><input className="input-dark" value={formCompany} onChange={e => setFormCompany(e.target.value)} /></Field>
                <Field label="Role">
                  <select className="input-dark" value={formRole} onChange={e => setFormRole(e.target.value as Contact['role'])}>
                    {Object.entries(ROLE_LABELS).map(([r, label]) => <option key={r} value={r}>{label}</option>)}
                  </select>
                </Field>
              </div>
              <Field label="Address"><input className="input-dark" value={formAddress} onChange={e => setFormAddress(e.target.value)} /></Field>
              <div className="crm-form-row" style={{ display: 'grid', gap: 12, marginBottom: 14 }}>
                <Field label="Source"><input className="input-dark" value={formSource} onChange={e => setFormSource(e.target.value)} /></Field>
                <Field label="Tags (comma separated)"><input className="input-dark" value={formTags} onChange={e => setFormTags(e.target.value)} /></Field>
              </div>
              <Field label="Notes"><textarea className="input-dark" value={formNotes} onChange={e => setFormNotes(e.target.value)} rows={3} style={{ resize: 'vertical' }} /></Field>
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

const chip = (active: boolean, color: string): React.CSSProperties => ({
  padding: '6px 12px', borderRadius: 8, border: '1px solid',
  borderColor: active ? color : '#3d4e65',
  background: active ? `${color}15` : 'transparent', color: active ? color : '#6b6560',
  cursor: 'pointer', fontSize: 12, fontFamily: "'DM Sans', sans-serif", fontWeight: 500,
  whiteSpace: 'nowrap', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 6,
})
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
