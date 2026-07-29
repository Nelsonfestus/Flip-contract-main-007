import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-anon-key'

// Try creating real client if URL/key provided
let realSupabase: any = null
try {
  realSupabase = createClient(supabaseUrl, supabaseAnonKey)
} catch {
  // Ignore initialization errors for placeholders
}

// Configured default accounts
const DEFAULT_ACCOUNTS = [
  {
    id: 'usr_demetrius_602',
    email: 'Demetriusdrew602@gmail.com',
    password: 'closedeals1!',
    full_name: 'Demetrius Drew',
    plan: 'full',
    confirmedAt: new Date().toISOString()
  }
]

const AUTH_SESSION_KEY = 'ftc_auth_session_v1'
const REGISTERED_USERS_KEY = 'ftc_registered_users_v1'

function getStoredUsers() {
  if (typeof window === 'undefined') return DEFAULT_ACCOUNTS
  try {
    const raw = localStorage.getItem(REGISTERED_USERS_KEY)
    const list = raw ? JSON.parse(raw) : []
    const merged = [...DEFAULT_ACCOUNTS]
    for (const u of list) {
      if (!merged.some(m => m.email.toLowerCase() === u.email.toLowerCase())) {
        merged.push(u)
      }
    }
    return merged
  } catch {
    return DEFAULT_ACCOUNTS
  }
}

function saveRegisteredUser(newUser: any) {
  if (typeof window === 'undefined') return
  try {
    const raw = localStorage.getItem(REGISTERED_USERS_KEY)
    const list = raw ? JSON.parse(raw) : []
    list.push(newUser)
    localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(list))
  } catch (e) {
    console.error('Failed to save user:', e)
  }
}

function getStoredSession() {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(AUTH_SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function saveStoredSession(session: any) {
  if (typeof window === 'undefined') return
  try {
    if (!session) {
      localStorage.removeItem(AUTH_SESSION_KEY)
    } else {
      localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session))
    }
  } catch (e) {
    console.error('Failed to save session:', e)
  }
}

const authListeners: Array<(event: string, session: any) => void> = []

function notifyListeners(event: string, session: any) {
  authListeners.forEach(cb => {
    try { cb(event, session) } catch {}
  })
}

// In-memory local DB store for crm_items, activities, tasks, contacts, deal_scores
function getLocalTable(table: string): any[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(`ftc_table_${table}`)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveLocalTable(table: string, data: any[]) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(`ftc_table_${table}`, JSON.stringify(data))
  } catch {}
}

// Chainable mock builder for Supabase queries
class QueryBuilder {
  private tableName: string
  private filters: Array<(row: any) => boolean> = []
  private sortCol: string | null = null
  private sortAsc: boolean = true
  private pendingUpdatePayload: any = null
  private isDelete: boolean = false
  private pendingInsertItems: any[] | null = null

  constructor(table: string) {
    this.tableName = table
  }

  select(_cols?: string) {
    return this
  }

  eq(col: string, val: any) {
    this.filters.push(row => row[col] === val || row[col?.toLowerCase()] === val)
    return this
  }

  in(col: string, vals: any[]) {
    this.filters.push(row => vals.includes(row[col]) || vals.includes(row[col?.toLowerCase()]))
    return this
  }

  order(col: string, opts?: { ascending?: boolean }) {
    this.sortCol = col
    this.sortAsc = opts?.ascending !== false
    return this
  }

  insert(payload: any | any[]) {
    this.pendingInsertItems = Array.isArray(payload) ? payload : [payload]
    return this
  }

  update(payload: any) {
    this.pendingUpdatePayload = payload
    return this
  }

  delete() {
    this.isDelete = true
    return this
  }

  then(onfulfilled?: (value: { data: any; error: any }) => any, onrejected?: (reason: any) => any) {
    return this.execute().then(onfulfilled, onrejected)
  }

  private async execute(): Promise<{ data: any; error: any }> {
    if (this.pendingInsertItems) {
      const items = this.pendingInsertItems
      const current = getLocalTable(this.tableName)
      const inserted = items.map((item, idx) => ({
        id: item.id || `loc_${Date.now()}_${idx}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        ...item
      }))
      const updated = [...current, ...inserted]
      saveLocalTable(this.tableName, updated)
      return { data: items.length === 1 ? inserted[0] : inserted, error: null }
    }

    if (this.pendingUpdatePayload) {
      const payload = this.pendingUpdatePayload
      const current = getLocalTable(this.tableName)
      const updated = current.map(row => {
        let matches = true
        for (const filter of this.filters) {
          if (!filter(row)) { matches = false; break }
        }
        if (matches) {
          return { ...row, ...payload, updated_at: new Date().toISOString() }
        }
        return row
      })
      saveLocalTable(this.tableName, updated)
      return { data: updated, error: null }
    }

    if (this.isDelete) {
      const current = getLocalTable(this.tableName)
      const remaining = current.filter(row => {
        for (const filter of this.filters) {
          if (filter(row)) return false
        }
        return true
      })
      saveLocalTable(this.tableName, remaining)
      return { data: null, error: null }
    }

    let rows = getLocalTable(this.tableName)
    for (const filter of this.filters) {
      rows = rows.filter(filter)
    }

    if (this.sortCol) {
      const col = this.sortCol
      const asc = this.sortAsc
      rows.sort((a, b) => {
        const valA = a[col] ?? ''
        const valB = b[col] ?? ''
        if (valA < valB) return asc ? -1 : 1
        if (valA > valB) return asc ? 1 : -1
        return 0
      })
    }

    return { data: rows, error: null }
  }
}

export const supabase = {
  auth: {
    async signInWithPassword({ email, password }: { email?: string; password?: string }) {
      const normEmail = (email || '').trim().toLowerCase()
      const normPass = password || ''

      const users = getStoredUsers()
      const found = users.find(u => u.email.toLowerCase() === normEmail)

      if (found) {
        if (found.password === normPass) {
          const user = {
            id: found.id,
            email: found.email,
            user_metadata: { full_name: found.full_name || 'Demetrius Drew', plan: found.plan || 'full' },
            email_confirmed_at: found.confirmedAt || new Date().toISOString()
          }
          const session = {
            access_token: `ftc_token_${Date.now()}`,
            token_type: 'bearer',
            user
          }
          saveStoredSession(session)
          try { localStorage.setItem('wre_hub_tier', found.plan || 'full') } catch {}
          notifyListeners('SIGNED_IN', session)
          return { data: { session, user }, error: null }
        } else {
          return { data: { session: null, user: null }, error: { message: 'Invalid password. Please try again.' } }
        }
      }

      if (realSupabase) {
        try {
          const res = await realSupabase.auth.signInWithPassword({ email: email!, password: password! })
          if (res.data?.session) {
            saveStoredSession(res.data.session)
            try { localStorage.setItem('wre_hub_tier', res.data.user?.user_metadata?.plan || 'full') } catch {}
            notifyListeners('SIGNED_IN', res.data.session)
            return res
          }
          if (res.error) return res
        } catch {}
      }

      return { data: { session: null, user: null }, error: { message: 'Invalid email or password.' } }
    },

    async signUp({ email, password, options }: { email?: string; password?: string; options?: any }) {
      const normEmail = (email || '').trim().toLowerCase()
      const normPass = password || ''
      const fullName = options?.data?.full_name || ''
      const plan = options?.data?.plan || 'full'

      const newUser = {
        id: `usr_${Date.now()}`,
        email: email || normEmail,
        password: normPass,
        full_name: fullName,
        plan,
        confirmedAt: new Date().toISOString()
      }

      saveRegisteredUser(newUser)

      const user = {
        id: newUser.id,
        email: newUser.email,
        user_metadata: { full_name: fullName, plan },
        email_confirmed_at: newUser.confirmedAt
      }
      const session = {
        access_token: `ftc_token_${Date.now()}`,
        token_type: 'bearer',
        user
      }

      saveStoredSession(session)
      try { localStorage.setItem('wre_hub_tier', plan) } catch {}
      notifyListeners('SIGNED_IN', session)

      if (realSupabase) {
        try { await realSupabase.auth.signUp({ email: email!, password: password!, options }) } catch {}
      }

      return { data: { session, user }, error: null }
    },

    async getSession() {
      const session = getStoredSession()
      if (session) {
        return { data: { session }, error: null }
      }
      if (realSupabase) {
        try {
          const res = await realSupabase.auth.getSession()
          if (res.data?.session) return res
        } catch {}
      }
      return { data: { session: null }, error: null }
    },

    onAuthStateChange(callback: (event: string, session: any) => void) {
      authListeners.push(callback)
      const session = getStoredSession()
      if (session) {
        setTimeout(() => callback('SIGNED_IN', session), 0)
      }
      return {
        data: {
          subscription: {
            unsubscribe: () => {
              const idx = authListeners.indexOf(callback)
              if (idx !== -1) authListeners.splice(idx, 1)
            }
          }
        }
      }
    },

    async signOut() {
      saveStoredSession(null)
      notifyListeners('SIGNED_OUT', null)
      if (realSupabase) {
        try { await realSupabase.auth.signOut() } catch {}
      }
      return { error: null }
    },

    async updateUser(attributes: any) {
      const session = getStoredSession()
      if (session && session.user) {
        if (attributes.data) {
          session.user.user_metadata = { ...session.user.user_metadata, ...attributes.data }
        }
        if (attributes.email) {
          session.user.email = attributes.email
        }
        saveStoredSession(session)
        notifyListeners('USER_UPDATED', session)
        return { data: { user: session.user }, error: null }
      }
      return { data: { user: null }, error: null }
    },

    async resetPasswordForEmail(_email: string) {
      return { data: {}, error: null }
    }
  },

  from(table: string) {
    return new QueryBuilder(table)
  }
}
