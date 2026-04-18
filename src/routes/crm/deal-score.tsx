import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import {
  AlertTriangle, DollarSign, Gauge, History, Home, Loader2, MapPin, Sparkles, TrendingUp,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useCrm } from '../../lib/crm/context'
import { formatMoney } from '../../lib/crm/utils'
import type { DealScoreResult } from '../../lib/crm/types'

export const Route = createFileRoute('/crm/deal-score')({
  component: DealScoreRoute,
})

function DealScoreRoute() {
  const { scoreHistory, setScoreHistory, fetchScoreHistory, user, demoMode, setError } = useCrm()
  const [address, setAddress] = useState('')
  const [arv, setArv] = useState('')
  const [repairs, setRepairs] = useState('')
  const [askingPrice, setAskingPrice] = useState('')
  const [marketScore, setMarketScore] = useState('7')
  const [result, setResult] = useState<DealScoreResult | null>(null)
  const [scoring, setScoring] = useState(false)

  useEffect(() => { fetchScoreHistory() }, [fetchScoreHistory])

  function calculate(): DealScoreResult {
    const arvNum = Number(arv) || 0
    const repairsNum = Number(repairs) || 0
    const priceNum = Number(askingPrice) || 0
    const market = Number(marketScore) || 5

    const estimatedProfit = arvNum * 0.7 - repairsNum - priceNum
    const roi = priceNum ? (estimatedProfit / priceNum) * 100 : 0
    const arvSpread = arvNum ? ((arvNum - priceNum - repairsNum) / arvNum) * 100 : 0
    const repairToArvRatio = arvNum ? (repairsNum / arvNum) * 100 : 0

    const profitPotential = Math.min(100, Math.max(0, Math.round(roi * 2)))
    const marketStrength = market * 10
    const investmentGrade = Math.min(100, Math.max(0, Math.round(arvSpread * 3)))
    const riskLevel = 100 - Math.min(100, Math.round(repairToArvRatio * 3))
    const overall = Math.round((profitPotential + marketStrength + investmentGrade + riskLevel) / 4)

    let analysis = ''
    let recommendation = ''
    if (overall >= 80) { analysis = 'Strong deal with excellent margins.'; recommendation = 'BUY — lock this up immediately.' }
    else if (overall >= 60) { analysis = 'Solid opportunity with acceptable risk.'; recommendation = 'Negotiate price; worth pursuing.' }
    else if (overall >= 40) { analysis = 'Marginal deal with tight margins.'; recommendation = 'Proceed with caution or pass.' }
    else { analysis = 'High risk, low reward.'; recommendation = 'PASS — walk away from this one.' }

    return {
      overall,
      breakdown: { profitPotential, marketStrength, investmentGrade, riskLevel },
      analysis, recommendation,
      metrics: { estimatedProfit, roi, arvSpread, repairToArvRatio },
    }
  }

  async function handleScore(e: React.FormEvent) {
    e.preventDefault()
    setScoring(true)
    try {
      const score = calculate()
      setResult(score)
      const entry = { address, score, timestamp: new Date().toISOString() }
      if (demoMode) {
        setScoreHistory(prev => [entry, ...prev])
      } else {
        const { error } = await supabase.from('deal_scores').insert({
          address, result: score, user_id: user?.id,
        })
        if (error) throw error
        fetchScoreHistory()
      }
    } catch (err: any) { setError(err.message || 'Failed to save score') }
    finally { setScoring(false) }
  }

  function gaugeColor(score: number) {
    if (score >= 80) return '#22c55e'
    if (score >= 60) return '#5cb885'
    if (score >= 40) return '#e8a44a'
    return '#ef4444'
  }

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 34, color: '#f5f0eb', margin: 0, letterSpacing: '0.04em', lineHeight: 1.1 }}>Deal Score</h2>
        <p style={{ fontSize: 13, color: '#6b6560', marginTop: 4 }}>Score any deal in seconds</p>
      </div>

      <div className="deal-score-layout" style={{ display: 'grid', gap: 18 }}>
        <section style={card}>
          <h3 style={sectionHeader}><Sparkles size={16} /> Deal Inputs</h3>
          <form onSubmit={handleScore}>
            <Field label="Property Address *">
              <div style={{ position: 'relative' }}>
                <MapPin size={14} color="#6b6560" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                <input className="input-dark" value={address} onChange={e => setAddress(e.target.value)} required style={{ paddingLeft: 34 }} />
              </div>
            </Field>
            <div className="crm-form-row" style={{ display: 'grid', gap: 12, marginBottom: 14 }}>
              <Field label="ARV ($) *"><input className="input-dark" type="number" value={arv} onChange={e => setArv(e.target.value)} required /></Field>
              <Field label="Repairs ($)"><input className="input-dark" type="number" value={repairs} onChange={e => setRepairs(e.target.value)} /></Field>
            </div>
            <div className="crm-form-row" style={{ display: 'grid', gap: 12, marginBottom: 14 }}>
              <Field label="Asking Price ($) *"><input className="input-dark" type="number" value={askingPrice} onChange={e => setAskingPrice(e.target.value)} required /></Field>
              <Field label="Market Strength (1-10)"><input className="input-dark" type="number" min={1} max={10} value={marketScore} onChange={e => setMarketScore(e.target.value)} /></Field>
            </div>
            <button type="submit" className="btn-orange" disabled={scoring} style={{ width: '100%', padding: '12px', fontSize: 14 }}>
              {scoring ? <><Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> Scoring...</> : <><Gauge size={14} /> Score This Deal</>}
            </button>
          </form>
        </section>

        <section style={card}>
          {!result ? (
            <div style={{ padding: 40, textAlign: 'center', color: '#6b6560' }}>
              <Gauge size={40} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
              <p style={{ fontSize: 14 }}>Fill out the form to score your deal.</p>
            </div>
          ) : (
            <>
              <div style={{ textAlign: 'center', padding: '10px 0 20px' }}>
                <div style={{ fontSize: 11, color: '#6b6560', textTransform: 'uppercase', letterSpacing: '0.12em', fontWeight: 600 }}>Overall Score</div>
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 72, color: gaugeColor(result.overall), lineHeight: 1 }}>{result.overall}</div>
                <div style={{ fontSize: 13, color: '#b0aaa5', marginTop: 6 }}>{result.analysis}</div>
                <div style={{ fontSize: 14, color: gaugeColor(result.overall), fontWeight: 700, marginTop: 10 }}>{result.recommendation}</div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, marginBottom: 14 }}>
                <BreakdownBar label="Profit Potential" value={result.breakdown.profitPotential} />
                <BreakdownBar label="Market Strength" value={result.breakdown.marketStrength} />
                <BreakdownBar label="Investment Grade" value={result.breakdown.investmentGrade} />
                <BreakdownBar label="Risk Level" value={result.breakdown.riskLevel} />
              </div>
              <div style={{ borderTop: '1px solid rgba(47,58,74,0.4)', paddingTop: 14, display: 'grid', gap: 6, fontSize: 13 }}>
                <MetricRow icon={<DollarSign size={12} />} label="Estimated Profit" value={formatMoney(result.metrics.estimatedProfit)} color="#22c55e" />
                <MetricRow icon={<TrendingUp size={12} />} label="ROI" value={`${result.metrics.roi.toFixed(1)}%`} color="#5cb885" />
                <MetricRow icon={<Home size={12} />} label="ARV Spread" value={`${result.metrics.arvSpread.toFixed(1)}%`} color="#5ba3d9" />
                <MetricRow icon={<AlertTriangle size={12} />} label="Repair/ARV Ratio" value={`${result.metrics.repairToArvRatio.toFixed(1)}%`} color="#e8a44a" />
              </div>
            </>
          )}
        </section>
      </div>

      <section style={{ ...card, marginTop: 18 }}>
        <h3 style={sectionHeader}><History size={16} /> Score History</h3>
        {scoreHistory.length === 0 ? (
          <p style={{ color: '#6b6560', fontSize: 13 }}>No scored deals yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {scoreHistory.slice(0, 10).map((h, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(47,58,74,0.4)', borderRadius: 8 }}>
                <div style={{ width: 48, height: 48, borderRadius: 10, background: `${gaugeColor(h.score.overall)}20`, color: gaugeColor(h.score.overall), display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Bebas Neue', sans-serif", fontSize: 20, flexShrink: 0 }}>
                  {h.score.overall}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ color: '#f5f0eb', fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{h.address}</div>
                  <div style={{ color: '#6b6560', fontSize: 11, marginTop: 2 }}>{new Date(h.timestamp).toLocaleString()}</div>
                </div>
                <div style={{ fontSize: 12, color: gaugeColor(h.score.overall), fontWeight: 600 }}>{h.score.recommendation.split(' —')[0]}</div>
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

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: 'block', fontSize: 12, color: '#6b6560', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</label>
      {children}
    </div>
  )
}

function BreakdownBar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#6b6560', marginBottom: 4 }}>
        <span>{label}</span><span style={{ color: '#f5f0eb', fontWeight: 600 }}>{value}</span>
      </div>
      <div style={{ height: 6, background: 'rgba(47,58,74,0.5)', borderRadius: 3, overflow: 'hidden' }}>
        <div style={{ width: `${value}%`, height: '100%', background: value >= 60 ? '#5cb885' : value >= 40 ? '#e8a44a' : '#ef4444', transition: 'width 0.3s' }} />
      </div>
    </div>
  )
}

function MetricRow({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <span style={{ color, display: 'flex' }}>{icon}</span>
      <span style={{ color: '#6b6560', flex: 1 }}>{label}</span>
      <span style={{ color: '#f5f0eb', fontWeight: 600 }}>{value}</span>
    </div>
  )
}
