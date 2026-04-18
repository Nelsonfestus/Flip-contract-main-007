import { useEffect, useState } from 'react'
import {
  CheckSquare, ChevronDown, DownloadCloud, Edit3, Eye, Mail, MapPin,
  Phone, Plus, Search, Square, Trash2, Upload, X, Save,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useCrm } from '../../lib/crm/context'
import { STATUS_COLORS, STATUS_OPTIONS } from '../../lib/crm/constants'
import { downloadCSV, parseCSVLine } from '../../lib/crm/utils'
import type { CrmItem } from '../../lib/crm/types'

interface CrmItemListProps {
  type: CrmItem['type']
  title: string
  subtitle: string
  singular: string
}

export function CrmItemList({ type, title, subtitle, singular }: CrmItemListProps) {
  const { items, setItems, itemsLoading, fetchItems, user, demoMode, setError } = useCrm()
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [viewingItem, setViewingItem] = useState<CrmItem | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editingItem, setEditingItem] = useState<CrmItem | null>(null)
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set())
  const [bulkMode, setBulkMode] = useState(false)

  const [formName, setFormName] = useState('')
  const [formEmail, setFormEmail] = useState('')
  const [formPhone, setFormPhone] = useState('')
  const [formAddress, setFormAddress] = useState('')
  const [formNotes, setFormNotes] = useState('')
  const [formStatus, setFormStatus] = useState(STATUS_OPTIONS[type][0])
  const [formAmount, setFormAmount] = useState('')

  useEffect(() => { fetchItems() }, [fetchItems])

  const listItems = items.filter(i => i.type === type)
  const filteredItems = listItems.filter(item => {
    const matchesSearch = !searchQuery ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.phone?.includes(searchQuery) ||
      item.address?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = !statusFilter || item.status === statusFilter
    return matchesSearch && matchesStatus
  })

  function resetForm() {
    setFormName(''); setFormEmail(''); setFormPhone(''); setFormAddress('')
    setFormNotes(''); setFormStatus(STATUS_OPTIONS[type][0]); setFormAmount('')
    setEditingItem(null)
  }

  function openAddForm() { resetForm(); setShowForm(true) }
  function openEditForm(item: CrmItem) {
    setFormName(item.name); setFormEmail(item.email || ''); setFormPhone(item.phone || '')
    setFormAddress(item.address || ''); setFormNotes(item.notes || ''); setFormStatus(item.status)
    setFormAmount(item.amount || ''); setEditingItem(item); setShowForm(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    const payload = {
      type, name: formName, email: formEmail || undefined, phone: formPhone || undefined,
      address: formAddress || undefined, notes: formNotes || undefined, status: formStatus,
      amount: formAmount ? Number(formAmount) : undefined, price: formAmount ? Number(formAmount) : undefined,
      user_id: user?.id,
    }
    if (demoMode) {
      const now = new Date().toISOString()
      if (editingItem) {
        setItems(prev => prev.map(i => i.id === editingItem.id ? { ...i, ...payload, updatedAt: now } as any : i))
      } else {
        setItems(prev => [{ ...payload, id: `demo-${Date.now()}`, createdAt: now, updatedAt: now } as any, ...prev])
      }
      setShowForm(false); resetForm(); return
    }
    try {
      if (editingItem) {
        const { error } = await supabase.from('crm_items').update({ ...payload, updated_at: new Date().toISOString() }).eq('id', editingItem.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('crm_items').insert(payload)
        if (error) throw error
      }
      setShowForm(false); resetForm(); fetchItems()
    } catch (err: any) { setError(err.message || 'Save failed') }
  }

  async function handleDelete(item: CrmItem) {
    if (!confirm(`Delete "${item.name}"?`)) return
    if (demoMode) {
      setItems(prev => prev.filter(i => i.id !== item.id))
      if (viewingItem?.id === item.id) setViewingItem(null)
      return
    }
    try {
      const { error } = await supabase.from('crm_items').delete().eq('id', item.id)
      if (error) throw error
      setItems(prev => prev.filter(i => i.id !== item.id))
      if (viewingItem?.id === item.id) setViewingItem(null)
    } catch (err: any) { setError(err.message || 'Delete failed') }
  }

  function toggleSelectItem(id: string) {
    setSelectedItems(prev => { const next = new Set(prev); next.has(id) ? next.delete(id) : next.add(id); return next })
  }
  function toggleSelectAll() {
    if (selectedItems.size === filteredItems.length) setSelectedItems(new Set())
    else setSelectedItems(new Set(filteredItems.map(i => i.id)))
  }
  async function handleBulkDelete() {
    if (!confirm(`Delete ${selectedItems.size} items?`)) return
    if (demoMode) {
      setItems(prev => prev.filter(i => !selectedItems.has(i.id)))
      setSelectedItems(new Set()); setBulkMode(false); return
    }
    const ids = Array.from(selectedItems)
    const { error } = await supabase.from('crm_items').delete().in('id', ids)
    if (error) { setError('Failed to delete some items'); return }
    setItems(prev => prev.filter(i => !selectedItems.has(i.id))); setSelectedItems(new Set()); setBulkMode(false)
  }
  async function handleBulkStatusChange(newStatus: string) {
    if (demoMode) {
      setItems(prev => prev.map(i => selectedItems.has(i.id) ? { ...i, status: newStatus, updatedAt: new Date().toISOString() } : i))
      setSelectedItems(new Set()); return
    }
    const ids = Array.from(selectedItems)
    const { error } = await supabase.from('crm_items').update({ status: newStatus, updated_at: new Date().toISOString() }).in('id', ids)
    if (error) { setError('Failed to update status'); return }
    fetchItems(); setSelectedItems(new Set())
  }

  function exportCSV() {
    if (filteredItems.length === 0) return
    let csv = 'Name,Email,Phone,Address,Type,Status,Amount,Notes,Created,Updated\n'
    filteredItems.forEach(i => {
      csv += `"${i.name}","${i.email || ''}","${i.phone || ''}","${i.address || ''}","${i.type}","${i.status}","${i.amount || ''}","${(i.notes || '').replace(/"/g, '""')}","${i.createdAt}","${i.updatedAt}"\n`
    })
    downloadCSV(`crm-${type}-${new Date().toISOString().slice(0, 10)}.csv`, csv)
  }

  function handleCSVImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = async (event) => {
      const text = event.target?.result as string
      const lines = text.split('\n').filter(l => l.trim())
      if (lines.length < 2) { setError('CSV file is empty or has no data rows'); return }
      const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, '').toLowerCase())
      const nameIdx = headers.findIndex(h => h === 'name')
      if (nameIdx === -1) { setError('CSV must have a "Name" column'); return }
      let imported = 0
      for (let i = 1; i < lines.length; i++) {
        const values = parseCSVLine(lines[i])
        const name = values[nameIdx]?.trim()
        if (!name) continue
        const getVal = (key: string) => { const idx = headers.indexOf(key); return idx >= 0 ? values[idx]?.trim() || undefined : undefined }
        const payload = {
          type, name, email: getVal('email'), phone: getVal('phone'), address: getVal('address'),
          status: getVal('status') || 'New', amount: getVal('amount') ? Number(getVal('amount')) : undefined,
          notes: getVal('notes'), user_id: user?.id,
        }
        if (demoMode) {
          const now = new Date().toISOString()
          setItems(prev => [...prev, { ...payload, id: `import-${Date.now()}-${i}`, createdAt: now, updatedAt: now } as any])
        } else {
          await supabase.from('crm_items').insert(payload)
        }
        imported++
      }
      if (!demoMode) fetchItems()
      alert(`Successfully imported ${imported} records!`)
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 34, color: '#f5f0eb', letterSpacing: '0.04em', margin: 0, lineHeight: 1.1 }}>{title}</h2>
          <p style={{ fontSize: 13, color: '#6b6560', marginTop: 4 }}>{subtitle}</p>
        </div>
        <button onClick={openAddForm} className="btn-orange" style={{ padding: '10px 20px', fontSize: 14 }}>
          <Plus size={16} /> Add {singular}
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <button onClick={() => setBulkMode(!bulkMode)} style={{
          padding: '7px 14px', borderRadius: 8, border: '1px solid', fontSize: 12,
          borderColor: bulkMode ? '#ff7e5f' : '#3d4e65', background: bulkMode ? 'rgba(255,126,95,0.1)' : 'transparent',
          color: bulkMode ? '#ff7e5f' : '#6b6560', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif",
          display: 'flex', alignItems: 'center', gap: 5, transition: 'all 0.2s',
        }}>
          <CheckSquare size={13} /> {bulkMode ? 'Exit Bulk' : 'Bulk Actions'}
        </button>
        {bulkMode && selectedItems.size > 0 && (
          <>
            <span style={{ fontSize: 12, color: '#ff7e5f', fontWeight: 600 }}>{selectedItems.size} selected</span>
            <select onChange={e => { if (e.target.value) handleBulkStatusChange(e.target.value); e.target.value = '' }}
              style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid #3d4e65', background: '#263040', color: '#f5f0eb', fontSize: 12, cursor: 'pointer' }}>
              <option value="">Change Status...</option>
              {STATUS_OPTIONS[type].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <button onClick={handleBulkDelete} style={{
              padding: '7px 14px', borderRadius: 8, border: '1px solid rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.08)',
              color: '#ef4444', cursor: 'pointer', fontSize: 12, fontFamily: "'DM Sans', sans-serif",
              display: 'flex', alignItems: 'center', gap: 5,
            }}>
              <Trash2 size={13} /> Delete Selected
            </button>
          </>
        )}
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <button onClick={exportCSV} style={{
            padding: '7px 14px', borderRadius: 8, border: '1px solid #3d4e65', background: 'transparent',
            color: '#6b6560', cursor: 'pointer', fontSize: 12, fontFamily: "'DM Sans', sans-serif",
            display: 'flex', alignItems: 'center', gap: 5, transition: 'all 0.2s',
          }}>
            <DownloadCloud size={13} /> Export CSV
          </button>
          <label style={{
            padding: '7px 14px', borderRadius: 8, border: '1px solid #3d4e65', background: 'transparent',
            color: '#6b6560', cursor: 'pointer', fontSize: 12, fontFamily: "'DM Sans', sans-serif",
            display: 'flex', alignItems: 'center', gap: 5, transition: 'all 0.2s',
          }}>
            <Upload size={13} /> Import CSV
            <input type="file" accept=".csv" onChange={handleCSVImport} style={{ display: 'none' }} />
          </label>
        </div>
      </div>

      <div className="crm-status-chips" style={{ display: 'flex', gap: 8, marginBottom: 16, overflowX: 'auto', paddingBottom: 4 }}>
        {STATUS_OPTIONS[type].map(s => {
          const count = listItems.filter(i => i.status === s).length
          if (count === 0) return null
          return (
            <button
              key={s}
              onClick={() => setStatusFilter(statusFilter === s ? '' : s)}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '6px 12px', borderRadius: 8, border: '1px solid',
                borderColor: statusFilter === s ? (STATUS_COLORS[s] || '#3d4e65') : '#3d4e65',
                background: statusFilter === s ? `${STATUS_COLORS[s] || '#6b6560'}15` : 'transparent',
                color: statusFilter === s ? (STATUS_COLORS[s] || '#f5f0eb') : '#6b6560',
                cursor: 'pointer', fontSize: 12, fontFamily: "'DM Sans', sans-serif", fontWeight: 500,
                whiteSpace: 'nowrap', transition: 'all 0.2s',
              }}
            >
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: STATUS_COLORS[s] || '#6b6560' }} />
              {s}
              <span style={{ fontWeight: 700, opacity: 0.7 }}>{count}</span>
            </button>
          )
        })}
      </div>

      <div className="crm-filter-bar" style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <div style={{ flex: 1, position: 'relative', minWidth: 0 }}>
          <Search size={16} color="#6b6560" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
          <input className="input-dark" type="text" placeholder="Search by name, email, phone, or address..."
            value={searchQuery} onChange={e => setSearchQuery(e.target.value)} style={{ paddingLeft: 38 }} />
        </div>
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <select className="input-dark" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
            style={{ appearance: 'none', paddingRight: 32, minWidth: 150, cursor: 'pointer' }}>
            <option value="">All Status</option>
            {STATUS_OPTIONS[type].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <ChevronDown size={14} color="#6b6560" style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <span style={{ fontSize: 12, color: '#4a4440' }}>
          {filteredItems.length} {filteredItems.length === 1 ? 'result' : 'results'}
          {(searchQuery || statusFilter) && ` (filtered from ${listItems.length})`}
        </span>
      </div>

      <div style={{ background: '#263040', border: '1px solid #3d4e65', borderRadius: 14, overflow: 'hidden' }}>
        {itemsLoading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#6b6560' }}>Loading...</div>
        ) : filteredItems.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#6b6560' }}>
            <p style={{ fontSize: 14 }}>
              {searchQuery || statusFilter ? 'No items match your filters.' : `No ${title.toLowerCase()} yet. Click "Add ${singular}" to create one.`}
            </p>
          </div>
        ) : (
          <div>
            {bulkMode && (
              <div style={{ padding: '10px 20px', borderBottom: '1px solid #3d4e65' }}>
                <button onClick={toggleSelectAll} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b6560', display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                  {selectedItems.size === filteredItems.length ? <CheckSquare size={16} color="#ff7e5f" /> : <Square size={16} />}
                  Select all ({filteredItems.length})
                </button>
              </div>
            )}
            {filteredItems.map(item => (
              <div
                key={item.id} className="crm-list-row"
                style={{ padding: '14px 20px', borderBottom: '1px solid #2e3a4d', transition: 'background 0.15s', cursor: 'pointer' }}
                onClick={() => !bulkMode && setViewingItem(viewingItem?.id === item.id ? null : item)}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                  {bulkMode && (
                    <button onClick={e => { e.stopPropagation(); toggleSelectItem(item.id) }} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, marginTop: 3, flexShrink: 0 }}>
                      {selectedItems.has(item.id) ? <CheckSquare size={18} color="#ff7e5f" /> : <Square size={18} color="#6b6560" />}
                    </button>
                  )}
                  <div style={{ width: 10, height: 10, borderRadius: '50%', marginTop: 5, background: STATUS_COLORS[item.status] || '#6b6560', flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 15, color: '#f5f0eb', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</div>
                        <div style={{ fontSize: 12, color: '#6b6560', marginTop: 2, display: 'flex', flexWrap: 'wrap', gap: '4px 12px' }}>
                          {item.email && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Mail size={10} /> {item.email}</span>}
                          {item.phone && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Phone size={10} /> {item.phone}</span>}
                        </div>
                      </div>
                      <span style={{
                        fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 6,
                        background: `${STATUS_COLORS[item.status] || '#6b6560'}20`,
                        color: STATUS_COLORS[item.status] || '#6b6560',
                      }}>{item.status}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                      <div style={{ display: 'flex', gap: 12, fontSize: 12, color: '#6b6560' }}>
                        {item.amount && <span style={{ color: '#ffb347', fontWeight: 600 }}>${parseFloat(item.amount).toLocaleString()}</span>}
                        {item.address && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={10} /><span style={{ maxWidth: 150, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.address}</span></span>}
                      </div>
                      <div style={{ display: 'flex', gap: 2 }} onClick={e => e.stopPropagation()}>
                        <button onClick={() => setViewingItem(item)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b6560', padding: 6, borderRadius: 6 }}><Eye size={16} /></button>
                        <button onClick={() => openEditForm(item)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b6560', padding: 6, borderRadius: 6 }}><Edit3 size={16} /></button>
                        <button onClick={() => handleDelete(item)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b6560', padding: 6, borderRadius: 6 }}><Trash2 size={16} /></button>
                      </div>
                    </div>
                    {viewingItem?.id === item.id && item.notes && (
                      <div className="animate-slide-down" style={{
                        marginTop: 12, padding: '14px 16px', background: '#2e3a4d', borderRadius: 10,
                        border: '1px solid #3d4e65', fontSize: 13, color: '#b0aaa5', whiteSpace: 'pre-wrap',
                      }}>
                        {item.notes}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showForm && (
        <div onClick={() => setShowForm(false)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)',
          zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
        }}>
          <div onClick={e => e.stopPropagation()} className="crm-form-modal" style={{
            background: '#263040', border: '1px solid #3d4e65', borderRadius: 16, padding: '28px 32px',
            width: '100%', maxWidth: 560, maxHeight: '90vh', overflowY: 'auto',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 24, color: '#f5f0eb', margin: 0, letterSpacing: '0.04em' }}>
                {editingItem ? `Edit ${singular}` : `New ${singular}`}
              </h3>
              <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', color: '#6b6560', cursor: 'pointer', padding: 4 }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#6b6560', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Name *</label>
                <input className="input-dark" type="text" value={formName} onChange={e => setFormName(e.target.value)} required />
              </div>
              <div className="crm-form-row" style={{ display: 'grid', gap: 12, marginBottom: 14 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, color: '#6b6560', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Email</label>
                  <input className="input-dark" type="email" value={formEmail} onChange={e => setFormEmail(e.target.value)} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, color: '#6b6560', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Phone</label>
                  <input className="input-dark" type="tel" value={formPhone} onChange={e => setFormPhone(e.target.value)} />
                </div>
              </div>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#6b6560', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Address</label>
                <input className="input-dark" type="text" value={formAddress} onChange={e => setFormAddress(e.target.value)} />
              </div>
              <div className="crm-form-row" style={{ display: 'grid', gap: 12, marginBottom: 14 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, color: '#6b6560', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Status</label>
                  <select className="input-dark" value={formStatus} onChange={e => setFormStatus(e.target.value)}>
                    {STATUS_OPTIONS[type].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, color: '#6b6560', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Amount ($)</label>
                  <input className="input-dark" type="number" value={formAmount} onChange={e => setFormAmount(e.target.value)} />
                </div>
              </div>
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#6b6560', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Notes</label>
                <textarea className="input-dark" value={formNotes} onChange={e => setFormNotes(e.target.value)} rows={4} style={{ resize: 'vertical' }} />
              </div>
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
