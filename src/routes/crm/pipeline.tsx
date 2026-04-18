import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import {
  ChevronLeft, ChevronRight, DollarSign, Edit3, GripVertical, Mail, MapPin,
  Phone, Plus, Save, Trash2, X,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useCrm } from '../../lib/crm/context'
import { PIPELINE_STAGES, STAGE_COLORS, STAGE_ICONS } from '../../lib/crm/constants'
import { formatMoney } from '../../lib/crm/utils'
import type { PipelineDeal } from '../../lib/crm/types'

export const Route = createFileRoute('/crm/pipeline')({
  component: PipelineRoute,
})

function PipelineRoute() {
  const { pipelineData, setPipelineData, pipelineLoading, fetchPipeline, user, demoMode, setError } = useCrm()
  const [showForm, setShowForm] = useState(false)
  const [editingDeal, setEditingDeal] = useState<{ stage: string; deal: PipelineDeal } | null>(null)
  const [formName, setFormName] = useState('')
  const [formAddress, setFormAddress] = useState('')
  const [formPhone, setFormPhone] = useState('')
  const [formEmail, setFormEmail] = useState('')
  const [formAmount, setFormAmount] = useState('')
  const [formNotes, setFormNotes] = useState('')
  const [formStage, setFormStage] = useState(PIPELINE_STAGES[0])
  const [draggedDeal, setDraggedDeal] = useState<{ stage: string; deal: PipelineDeal } | null>(null)

  useEffect(() => { fetchPipeline() }, [fetchPipeline])

  function resetForm() {
    setFormName(''); setFormAddress(''); setFormPhone(''); setFormEmail('')
    setFormAmount(''); setFormNotes(''); setFormStage(PIPELINE_STAGES[0])
    setEditingDeal(null)
  }
  function openAdd() { resetForm(); setShowForm(true) }
  function openEdit(stage: string, deal: PipelineDeal) {
    setFormName(deal.name); setFormAddress(deal.address || ''); setFormPhone(deal.phone || '')
    setFormEmail(deal.email || ''); setFormAmount(deal.amount || ''); setFormNotes(deal.notes || '')
    setFormStage(stage); setEditingDeal({ stage, deal }); setShowForm(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    const now = new Date().toISOString()
    if (demoMode) {
      setPipelineData(prev => {
        const next = { ...prev }
        if (editingDeal) {
          next[editingDeal.stage] = (next[editingDeal.stage] || []).filter(d => d.id !== editingDeal.deal.id)
        }
        const deal: PipelineDeal = {
          id: editingDeal?.deal.id || `demo-${Date.now()}`,
          name: formName, address: formAddress, phone: formPhone, email: formEmail,
          amount: formAmount, notes: formNotes, createdAt: editingDeal?.deal.createdAt || now, updatedAt: now,
        }
        next[formStage] = [...(next[formStage] || []), deal]
        return next
      })
      setShowForm(false); resetForm(); return
    }
    const payload = {
      type: 'pipeline', name: formName, address: formAddress || undefined, phone: formPhone || undefined,
      email: formEmail || undefined, amount: formAmount ? Number(formAmount) : undefined,
      notes: formNotes || undefined, pipeline_stage: formStage, status: formStage, user_id: user?.id,
    }
    try {
      if (editingDeal) {
        const { error } = await supabase.from('crm_items').update({ ...payload, updated_at: now }).eq('id', editingDeal.deal.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('crm_items').insert(payload)
        if (error) throw error
      }
      setShowForm(false); resetForm(); fetchPipeline()
    } catch (err: any) { setError(err.message || 'Failed to save deal') }
  }

  async function moveDeal(fromStage: string, deal: PipelineDeal, toStage: string) {
    if (fromStage === toStage) return
    if (demoMode) {
      setPipelineData(prev => {
        const next = { ...prev }
        next[fromStage] = (next[fromStage] || []).filter(d => d.id !== deal.id)
        next[toStage] = [...(next[toStage] || []), { ...deal, updatedAt: new Date().toISOString() }]
        return next
      })
      return
    }
    try {
      const { error } = await supabase.from('crm_items').update({ pipeline_stage: toStage, status: toStage, updated_at: new Date().toISOString() }).eq('id', deal.id)
      if (error) throw error
      fetchPipeline()
    } catch (err: any) { setError(err.message || 'Failed to move deal') }
  }

  async function handleDelete(stage: string, deal: PipelineDeal) {
    if (!confirm(`Delete "${deal.name}"?`)) return
    if (demoMode) {
      setPipelineData(prev => ({ ...prev, [stage]: (prev[stage] || []).filter(d => d.id !== deal.id) }))
      return
    }
    try {
      const { error } = await supabase.from('crm_items').delete().eq('id', deal.id)
      if (error) throw error
      fetchPipeline()
    } catch (err: any) { setError(err.message || 'Failed to delete deal') }
  }

  const totalValue = Object.values(pipelineData).flat().reduce((s, d) => s + (Number(d.amount) || 0), 0)

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 34, color: '#f5f0eb', margin: 0, letterSpacing: '0.04em', lineHeight: 1.1 }}>Deal Pipeline</h2>
          <p style={{ fontSize: 13, color: '#6b6560', marginTop: 4 }}>
            {Object.values(pipelineData).flat().length} deals · {formatMoney(totalValue)} in play
          </p>
        </div>
        <button onClick={openAdd} className="btn-orange" style={{ padding: '10px 20px', fontSize: 14 }}>
          <Plus size={16} /> New Deal
        </button>
      </div>

      {pipelineLoading ? (
        <div style={{ padding: 40, textAlign: 'center', color: '#6b6560' }}>Loading pipeline...</div>
      ) : (
        <div className="pipeline-board" style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 12 }}>
          {PIPELINE_STAGES.map((stage, idx) => {
            const deals = pipelineData[stage] || []
            const stageTotal = deals.reduce((s, d) => s + (Number(d.amount) || 0), 0)
            return (
              <div
                key={stage}
                className="pipeline-column"
                onDragOver={e => e.preventDefault()}
                onDrop={e => {
                  e.preventDefault()
                  if (draggedDeal) moveDeal(draggedDeal.stage, draggedDeal.deal, stage)
                  setDraggedDeal(null)
                }}
                style={{
                  background: '#1e2735', border: `1px solid ${STAGE_COLORS[stage]}40`,
                  borderRadius: 12, padding: 12, minWidth: 280, display: 'flex',
                  flexDirection: 'column', gap: 10,
                }}
              >
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 10, borderBottom: `1px solid ${STAGE_COLORS[stage]}30` }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 14 }}>{STAGE_ICONS[stage]}</span>
                      <span style={{ color: STAGE_COLORS[stage], fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{stage}</span>
                    </div>
                    <div style={{ color: '#6b6560', fontSize: 11, marginTop: 2 }}>
                      {deals.length} {deals.length === 1 ? 'deal' : 'deals'} · {formatMoney(stageTotal)}
                    </div>
                  </div>
                </header>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {deals.map(deal => (
                    <div
                      key={deal.id}
                      draggable
                      onDragStart={() => setDraggedDeal({ stage, deal })}
                      onDragEnd={() => setDraggedDeal(null)}
                      className="pipeline-card"
                      style={{
                        background: '#263040', border: '1px solid #3d4e65', borderRadius: 10,
                        padding: 12, cursor: 'grab', transition: 'all 0.2s',
                      }}
                    >
                      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                        <GripVertical size={14} color="#4a4440" className="pipeline-grip" style={{ flexShrink: 0, marginTop: 2 }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ color: '#f5f0eb', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{deal.name}</div>
                          {deal.address && (
                            <div style={{ color: '#6b6560', fontSize: 11, marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                              <MapPin size={10} />
                              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{deal.address}</span>
                            </div>
                          )}
                          {deal.amount && (
                            <div style={{ color: '#ffb347', fontSize: 12, fontWeight: 600, marginTop: 6, display: 'flex', alignItems: 'center', gap: 4 }}>
                              <DollarSign size={12} />{Number(deal.amount).toLocaleString()}
                            </div>
                          )}
                          {(deal.phone || deal.email) && (
                            <div style={{ display: 'flex', gap: 10, marginTop: 6, color: '#6b6560', fontSize: 10 }}>
                              {deal.phone && <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Phone size={9} />{deal.phone}</span>}
                              {deal.email && <span style={{ display: 'flex', alignItems: 'center', gap: 3, minWidth: 0 }}><Mail size={9} /><span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{deal.email}</span></span>}
                            </div>
                          )}
                        </div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, paddingTop: 8, borderTop: '1px solid rgba(47,58,74,0.4)' }}>
                        <div className="pipeline-move-btns" style={{ display: 'none', gap: 4 }}>
                          <button disabled={idx === 0} onClick={() => moveDeal(stage, deal, PIPELINE_STAGES[idx - 1])} style={iconBtn(idx === 0)}><ChevronLeft size={14} /></button>
                          <button disabled={idx === PIPELINE_STAGES.length - 1} onClick={() => moveDeal(stage, deal, PIPELINE_STAGES[idx + 1])} style={iconBtn(idx === PIPELINE_STAGES.length - 1)}><ChevronRight size={14} /></button>
                        </div>
                        <div style={{ display: 'flex', gap: 2, marginLeft: 'auto' }}>
                          <button onClick={() => openEdit(stage, deal)} style={iconBtn()}><Edit3 size={13} /></button>
                          <button onClick={() => handleDelete(stage, deal)} style={iconBtn()}><Trash2 size={13} /></button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {deals.length === 0 && (
                    <div style={{ padding: 16, textAlign: 'center', color: '#4a4440', fontSize: 11, border: '1px dashed rgba(47,58,74,0.5)', borderRadius: 8 }}>
                      Drop a deal here
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showForm && (
        <div onClick={() => setShowForm(false)} style={modalBackdrop}>
          <div onClick={e => e.stopPropagation()} className="crm-form-modal" style={modalBox}>
            <div style={modalHeader}>
              <h3 style={modalTitle}>{editingDeal ? 'Edit Deal' : 'New Deal'}</h3>
              <button onClick={() => setShowForm(false)} style={closeBtn}><X size={20} /></button>
            </div>
            <form onSubmit={handleSave}>
              <Field label="Deal Name *"><input className="input-dark" value={formName} onChange={e => setFormName(e.target.value)} required /></Field>
              <Field label="Address"><input className="input-dark" value={formAddress} onChange={e => setFormAddress(e.target.value)} /></Field>
              <div className="crm-form-row" style={{ display: 'grid', gap: 12, marginBottom: 14 }}>
                <Field label="Phone"><input className="input-dark" value={formPhone} onChange={e => setFormPhone(e.target.value)} /></Field>
                <Field label="Email"><input className="input-dark" type="email" value={formEmail} onChange={e => setFormEmail(e.target.value)} /></Field>
              </div>
              <div className="crm-form-row" style={{ display: 'grid', gap: 12, marginBottom: 14 }}>
                <Field label="Amount ($)"><input className="input-dark" type="number" value={formAmount} onChange={e => setFormAmount(e.target.value)} /></Field>
                <Field label="Stage">
                  <select className="input-dark" value={formStage} onChange={e => setFormStage(e.target.value)}>
                    {PIPELINE_STAGES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </Field>
              </div>
              <Field label="Notes"><textarea className="input-dark" value={formNotes} onChange={e => setFormNotes(e.target.value)} rows={4} style={{ resize: 'vertical' }} /></Field>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowForm(false)} className="btn-ghost">Cancel</button>
                <button type="submit" className="btn-orange"><Save size={14} /> Save Deal</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

const iconBtn = (disabled = false): React.CSSProperties => ({
  background: 'none', border: 'none', color: disabled ? '#3d4e65' : '#6b6560',
  cursor: disabled ? 'default' : 'pointer', padding: 4, borderRadius: 4, display: 'flex',
})
const modalBackdrop: React.CSSProperties = {
  position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)',
  zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
}
const modalBox: React.CSSProperties = {
  background: '#263040', border: '1px solid #3d4e65', borderRadius: 16, padding: '28px 32px',
  width: '100%', maxWidth: 560, maxHeight: '90vh', overflowY: 'auto',
}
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
