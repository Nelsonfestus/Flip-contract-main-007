export function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d ago`
  const months = Math.floor(days / 30)
  return `${months}mo ago`
}

export function formatMoney(value: string | number | undefined): string {
  if (!value) return ''
  const n = typeof value === 'string' ? parseFloat(value) : value
  if (Number.isNaN(n)) return ''
  return `$${n.toLocaleString()}`
}

export function parseCSVLine(line: string): string[] {
  const values = line.match(/("([^"]|"")*"|[^,]*)/g)?.map(v => v.trim().replace(/^"|"$/g, '').replace(/""/g, '"')) || []
  return values
}

export function downloadCSV(filename: string, csv: string) {
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
