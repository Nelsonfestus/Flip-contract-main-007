import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { supabase } from '../supabase'
import type { Activity, Contact, CrmItem, IdentityUser, PipelineData, ScoreHistoryEntry, Task } from './types'
import { DEMO_ACTIVITIES, DEMO_CONTACTS, DEMO_ITEMS, DEMO_PIPELINE, DEMO_SCORE_HISTORY, DEMO_TASKS } from './demo'
import { PIPELINE_STAGES } from './constants'

interface CrmContextValue {
  user: IdentityUser | null
  authLoading: boolean
  demoMode: boolean
  error: string
  setError: (v: string) => void
  enterDemoMode: () => void
  exitDemo: () => void
  logout: () => Promise<void>
  login: (email: string, password: string) => Promise<string | null>
  signup: (email: string, password: string, name: string) => Promise<{ error: string | null; confirmationSent: boolean }>

  items: CrmItem[]
  setItems: React.Dispatch<React.SetStateAction<CrmItem[]>>
  itemsLoading: boolean
  fetchItems: (type?: CrmItem['type']) => Promise<void>

  pipelineData: PipelineData
  setPipelineData: React.Dispatch<React.SetStateAction<PipelineData>>
  pipelineLoading: boolean
  fetchPipeline: () => Promise<void>

  activities: Activity[]
  setActivities: React.Dispatch<React.SetStateAction<Activity[]>>
  activitiesLoading: boolean
  fetchActivities: (filter?: string) => Promise<void>

  tasks: Task[]
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>
  tasksLoading: boolean
  fetchTasks: () => Promise<void>

  contacts: Contact[]
  setContacts: React.Dispatch<React.SetStateAction<Contact[]>>
  contactsLoading: boolean
  fetchContacts: (roleFilter?: string) => Promise<void>

  scoreHistory: ScoreHistoryEntry[]
  setScoreHistory: React.Dispatch<React.SetStateAction<ScoreHistoryEntry[]>>
  fetchScoreHistory: () => Promise<void>
}

const CrmContext = createContext<CrmContextValue | null>(null)

export function useCrm() {
  const ctx = useContext(CrmContext)
  if (!ctx) throw new Error('useCrm must be used within CrmProvider')
  return ctx
}

export function CrmProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<IdentityUser | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [demoMode, setDemoMode] = useState(false)
  const [error, setError] = useState('')

  const [items, setItems] = useState<CrmItem[]>([])
  const [itemsLoading, setItemsLoading] = useState(false)

  const [pipelineData, setPipelineData] = useState<PipelineData>({})
  const [pipelineLoading, setPipelineLoading] = useState(false)

  const [activities, setActivities] = useState<Activity[]>([])
  const [activitiesLoading, setActivitiesLoading] = useState(false)

  const [tasks, setTasks] = useState<Task[]>([])
  const [tasksLoading, setTasksLoading] = useState(false)

  const [contacts, setContacts] = useState<Contact[]>([])
  const [contactsLoading, setContactsLoading] = useState(false)

  const [scoreHistory, setScoreHistory] = useState<ScoreHistoryEntry[]>([])

  const enterDemoMode = useCallback(() => {
    setDemoMode(true)
    setUser({ id: 'demo-user', email: 'demo@flipthecontract.com', name: 'Demo User' })
    setItems(DEMO_ITEMS)
    setAuthLoading(false)
  }, [])

  const exitDemo = useCallback(() => {
    setDemoMode(false)
    setUser(null)
    setItems([])
    setPipelineData({})
    setTasks([])
    setContacts([])
    setActivities([])
  }, [])

  const logout = useCallback(async () => {
    await supabase.auth.signOut()
    setUser(null)
    setItems([])
    setPipelineData({})
    setTasks([])
    setContacts([])
    setActivities([])
  }, [])

  const login = useCallback(async (email: string, password: string): Promise<string | null> => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      if (data.user) {
        setUser({
          id: data.user.id,
          email: data.user.email ?? '',
          name: data.user.user_metadata?.full_name ?? undefined,
          emailVerified: !!data.user.email_confirmed_at,
        })
      }
      return null
    } catch (err: any) {
      return err?.message || 'Login failed.'
    }
  }, [])

  const signup = useCallback(async (email: string, password: string, name: string) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name } },
      })
      if (error) throw error
      if (data.user?.email_confirmed_at) {
        setUser({
          id: data.user.id,
          email: data.user.email ?? '',
          name: data.user.user_metadata?.full_name ?? undefined,
          emailVerified: true,
        })
        return { error: null, confirmationSent: false }
      }
      return { error: null, confirmationSent: true }
    } catch (err: any) {
      return { error: err?.message || 'Signup failed.', confirmationSent: false }
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    async function checkAuth() {
      let loggedIn = false
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (!cancelled && session?.user) {
          const u = session.user
          loggedIn = true
          setUser({
            id: u.id,
            email: u.email ?? '',
            name: u.user_metadata?.full_name ?? undefined,
            emailVerified: !!u.email_confirmed_at,
          })
        }
      } catch {
        // ignore
      } finally {
        if (!cancelled) {
          if (!loggedIn) enterDemoMode()
          setAuthLoading(false)
        }
      }
    }
    checkAuth()
    return () => { cancelled = true }
  }, [enterDemoMode])

  const fetchItems = useCallback(async (type?: CrmItem['type']) => {
    if (demoMode) {
      setItems(type ? DEMO_ITEMS.filter(i => i.type === type) : DEMO_ITEMS)
      return
    }
    setItemsLoading(true)
    setError('')
    try {
      let query = supabase.from('crm_items').select('*').in('type', ['lead', 'offer', 'sent']).order('created_at', { ascending: false })
      if (type) query = query.eq('type', type)
      const { data, error } = await query
      if (error) throw error
      setItems((data || []).map(i => ({
        id: i.id, type: i.type, name: i.name, email: i.email, phone: i.phone, address: i.address,
        notes: i.notes, status: i.status, amount: i.amount?.toString(), price: i.price,
        createdAt: i.created_at, updatedAt: i.updated_at,
      } as CrmItem)))
    } catch (err: any) {
      setError(err.message || 'Failed to load data')
    } finally {
      setItemsLoading(false)
    }
  }, [demoMode])

  const fetchPipeline = useCallback(async () => {
    if (demoMode) {
      setPipelineData(DEMO_PIPELINE)
      return
    }
    setPipelineLoading(true)
    try {
      const { data, error } = await supabase.from('crm_items').select('*').eq('type', 'pipeline')
      if (error) throw error
      const grouped: PipelineData = {}
      PIPELINE_STAGES.forEach(s => grouped[s] = [])
      data?.forEach(item => {
        if (item.pipeline_stage && grouped[item.pipeline_stage]) {
          grouped[item.pipeline_stage].push({
            id: item.id, name: item.name, address: item.address || '', phone: item.phone || '',
            email: item.email || '', amount: item.amount?.toString() || '', notes: item.notes || '',
            createdAt: item.created_at, updatedAt: item.updated_at,
          })
        }
      })
      setPipelineData(grouped)
    } catch (err: any) {
      setError(err.message || 'Failed to load pipeline')
    } finally {
      setPipelineLoading(false)
    }
  }, [demoMode])

  const fetchActivities = useCallback(async (filter?: string) => {
    if (demoMode) {
      setActivities(filter ? DEMO_ACTIVITIES.filter(a => a.type === filter) : DEMO_ACTIVITIES)
      return
    }
    setActivitiesLoading(true)
    try {
      let query = supabase.from('activities').select('*').order('created_at', { ascending: false })
      if (filter) query = query.eq('type', filter)
      const { data, error } = await query
      if (error) throw error
      setActivities((data || []).map(a => ({
        id: a.id, type: a.type, subject: a.subject, description: a.description,
        contactName: a.contact_name, contactEmail: a.contact_email, contactPhone: a.contact_phone,
        dealId: a.deal_id, attachments: a.attachments, reminder: a.reminder,
        createdAt: a.created_at, updatedAt: a.updated_at,
      } as Activity)))
    } catch (err: any) {
      setError(err.message || 'Failed to load activities')
    } finally {
      setActivitiesLoading(false)
    }
  }, [demoMode])

  const fetchTasks = useCallback(async () => {
    if (demoMode) {
      setTasks(DEMO_TASKS)
      return
    }
    setTasksLoading(true)
    try {
      const { data, error } = await supabase.from('tasks').select('*').order('created_at', { ascending: false })
      if (error) throw error
      setTasks((data || []).map(t => ({
        id: t.id, title: t.title, description: t.description, priority: t.priority, status: t.status,
        dueDate: t.due_date, relatedDealId: t.related_deal_id, contactName: t.contact_name,
        tags: t.tags, createdAt: t.created_at, updatedAt: t.updated_at, completedAt: t.completed_at,
      } as Task)))
    } catch (err: any) {
      setError(err.message || 'Failed to load tasks')
    } finally {
      setTasksLoading(false)
    }
  }, [demoMode])

  const fetchContacts = useCallback(async (roleFilter?: string) => {
    if (demoMode) {
      setContacts(roleFilter ? DEMO_CONTACTS.filter(c => c.role === roleFilter) : DEMO_CONTACTS)
      return
    }
    setContactsLoading(true)
    try {
      let query = supabase.from('contacts').select('*').order('name', { ascending: true })
      if (roleFilter) query = query.eq('role', roleFilter)
      const { data, error } = await query
      if (error) throw error
      setContacts((data || []).map(c => ({
        id: c.id, name: c.name, email: c.email, phone: c.phone, company: c.company,
        address: c.address, role: c.role, tags: c.tags, notes: c.notes, source: c.source,
        lastContactedAt: c.last_contacted_at, createdAt: c.created_at, updatedAt: c.updated_at,
      } as Contact)))
    } catch (err: any) {
      setError(err.message || 'Failed to load contacts')
    } finally {
      setContactsLoading(false)
    }
  }, [demoMode])

  const fetchScoreHistory = useCallback(async () => {
    if (demoMode) {
      setScoreHistory(DEMO_SCORE_HISTORY)
      return
    }
    try {
      const { data, error } = await supabase.from('deal_scores').select('*').order('created_at', { ascending: false })
      if (error) throw error
      setScoreHistory((data || []).map(h => ({ address: h.address, score: h.result, timestamp: h.created_at })))
    } catch (err: any) {
      setError(err.message || 'Failed to load history')
    }
  }, [demoMode])

  const value: CrmContextValue = {
    user, authLoading, demoMode, error, setError,
    enterDemoMode, exitDemo, logout, login, signup,
    items, setItems, itemsLoading, fetchItems,
    pipelineData, setPipelineData, pipelineLoading, fetchPipeline,
    activities, setActivities, activitiesLoading, fetchActivities,
    tasks, setTasks, tasksLoading, fetchTasks,
    contacts, setContacts, contactsLoading, fetchContacts,
    scoreHistory, setScoreHistory, fetchScoreHistory,
  }

  return <CrmContext.Provider value={value}>{children}</CrmContext.Provider>
}
