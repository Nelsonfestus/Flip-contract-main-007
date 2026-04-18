import type { CrmItem } from './types'

export const PIPELINE_STAGES = [
  'Lead Found',
  'Contacted',
  'Negotiating',
  'Under Contract',
  'Buyer Found',
  'Closed',
]

export const STAGE_COLORS: Record<string, string> = {
  'Lead Found': '#5ba3d9',
  'Contacted': '#a855f7',
  'Negotiating': '#e8a44a',
  'Under Contract': '#ff7e5f',
  'Buyer Found': '#5cb885',
  'Closed': '#22c55e',
}

export const STAGE_ICONS: Record<string, string> = {
  'Lead Found': '🔍',
  'Contacted': '📞',
  'Negotiating': '🤝',
  'Under Contract': '📝',
  'Buyer Found': '🏠',
  'Closed': '💰',
}

export const STATUS_OPTIONS: Record<CrmItem['type'], string[]> = {
  lead: ['New Lead', 'New', 'Contacted', 'Qualified', 'Follow Up', 'Not Interested', 'Converted'],
  offer: ['Draft', 'Submitted', 'Negotiating', 'Accepted', 'Rejected', 'Expired'],
  sent: ['Pending', 'Delivered', 'Opened', 'Responded', 'Closed', 'No Response'],
}

export const STATUS_COLORS: Record<string, string> = {
  'New Lead': '#5ba3d9',
  New: '#5ba3d9',
  Contacted: '#a855f7',
  Qualified: '#5cb885',
  'Follow Up': '#e8a44a',
  'Not Interested': '#6b6560',
  Converted: '#5cb885',
  Draft: '#6b6560',
  Submitted: '#5ba3d9',
  Negotiating: '#e8a44a',
  Accepted: '#5cb885',
  Rejected: '#ef4444',
  Expired: '#6b6560',
  Pending: '#e8a44a',
  Delivered: '#5ba3d9',
  Opened: '#a855f7',
  Responded: '#5cb885',
  Closed: '#5cb885',
  'No Response': '#6b6560',
}

export const PRIORITY_COLORS: Record<string, string> = {
  urgent: '#ef4444',
  high: '#ff7e5f',
  medium: '#e8a44a',
  low: '#5ba3d9',
}

export const PRIORITY_LABELS: Record<string, string> = {
  urgent: 'Urgent',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
}

export const TASK_STATUS_LABELS: Record<string, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
}

export const TASK_STATUS_COLORS: Record<string, string> = {
  todo: '#5ba3d9',
  in_progress: '#e8a44a',
  done: '#5cb885',
}

export const ROLE_LABELS: Record<string, string> = {
  seller: 'Seller',
  buyer: 'Buyer',
  agent: 'Agent',
  lender: 'Lender',
  title_company: 'Title Co.',
  contractor: 'Contractor',
  other: 'Other',
}

export const ROLE_COLORS: Record<string, string> = {
  seller: '#ff7e5f',
  buyer: '#5cb885',
  agent: '#5ba3d9',
  lender: '#a855f7',
  title_company: '#e8a44a',
  contractor: '#ffb347',
  other: '#6b6560',
}

export const TAG_COLORS = ['#ff7e5f', '#5ba3d9', '#5cb885', '#a855f7', '#e8a44a', '#ffb347', '#ef4444', '#22c55e']

export const CRM_ROUTES = [
  { path: '/crm/dashboard', label: 'Dashboard', group: 'Overview' },
  { path: '/crm/leads', label: 'Leads', group: 'Records' },
  { path: '/crm/offers', label: 'Offers', group: 'Records' },
  { path: '/crm/sent', label: 'Outreach', group: 'Records' },
  { path: '/crm/contacts', label: 'Contacts', group: 'Records' },
  { path: '/crm/pipeline', label: 'Deal Pipeline', group: 'Pipeline' },
  { path: '/crm/lead-pipeline', label: 'Lead Pipeline', group: 'Pipeline' },
  { path: '/crm/lead-importer', label: 'Lead Importer', group: 'Pipeline' },
  { path: '/crm/deal-tracker', label: 'Deal Tracker', group: 'Pipeline' },
  { path: '/crm/deal-maker', label: 'Deal Maker', group: 'Pipeline' },
  { path: '/crm/tasks', label: 'Tasks', group: 'Workflow' },
  { path: '/crm/activities', label: 'Activities', group: 'Workflow' },
  { path: '/crm/activity-feed', label: 'Activity Feed', group: 'Workflow' },
  { path: '/crm/deal-score', label: 'Deal Score', group: 'Analytics' },
  { path: '/crm/reports', label: 'Reports', group: 'Analytics' },
] as const
