export interface CrmItem {
  id: string
  type: 'lead' | 'offer' | 'sent'
  name: string
  email?: string
  phone?: string
  address?: string
  notes?: string
  status: string
  amount?: string
  price?: number
  createdAt: string
  updatedAt: string
}

export interface ActivityAttachment {
  id: string
  name: string
  type: string
  size: number
  dataUrl: string
}

export interface ActivityReminder {
  date: string
  note: string
  completed: boolean
}

export interface Activity {
  id: string
  type: 'email' | 'call' | 'meeting' | 'note'
  subject: string
  description?: string
  contactName?: string
  contactEmail?: string
  contactPhone?: string
  dealId?: string
  dealName?: string
  attachments?: ActivityAttachment[]
  reminder?: ActivityReminder | null
  createdAt: string
  updatedAt: string
}

export interface DealScoreResult {
  overall: number
  breakdown: {
    profitPotential: number
    marketStrength: number
    investmentGrade: number
    riskLevel: number
  }
  analysis: string
  recommendation: string
  metrics: {
    estimatedProfit: number
    roi: number
    arvSpread: number
    repairToArvRatio: number
  }
}

export interface PipelineDeal {
  id: string
  name: string
  address?: string
  phone?: string
  email?: string
  amount?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface PipelineData {
  [stage: string]: PipelineDeal[]
}

export interface Task {
  id: string
  title: string
  description?: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  status: 'todo' | 'in_progress' | 'done'
  dueDate?: string
  relatedDealId?: string
  relatedDealName?: string
  contactName?: string
  tags?: string[]
  createdAt: string
  updatedAt: string
  completedAt?: string
}

export interface Contact {
  id: string
  name: string
  email?: string
  phone?: string
  company?: string
  address?: string
  role: 'seller' | 'buyer' | 'agent' | 'lender' | 'title_company' | 'contractor' | 'other'
  tags: string[]
  notes?: string
  source?: string
  lastContactedAt?: string
  createdAt: string
  updatedAt: string
}

export interface IdentityUser {
  id: string
  email: string
  name?: string
  emailVerified?: boolean
}

export interface ScoreHistoryEntry {
  address: string
  score: DealScoreResult
  timestamp: string
}
