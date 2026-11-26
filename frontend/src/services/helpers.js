// Helper utilities for the frontend
export function getStatusBadgeClass(status) {
  const map = {
    'Submitted': 'badge-submitted',
    'Assigned': 'badge-assigned',
    'In Progress': 'badge-inprogress',
    'Resolved': 'badge-resolved',
    'Closed': 'badge-closed',
  }
  return `badge ${map[status] || 'badge-submitted'}`
}

export function getPriorityBadgeClass(priority) {
  const map = {
    'Low': 'badge-low',
    'Medium': 'badge-medium',
    'High': 'badge-high',
    'Critical': 'badge-critical',
  }
  return `badge ${map[priority] || 'badge-medium'}`
}

export function getPriorityDotClass(priority) {
  const map = { Low: 'dot-low', Medium: 'dot-medium', High: 'dot-high', Critical: 'dot-critical' }
  return `priority-dot ${map[priority] || 'dot-medium'}`
}

export function formatDate(dateStr) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  })
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

export function timeAgo(dateStr) {
  if (!dateStr) return ''
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1)  return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export function getInitials(name) {
  if (!name) return '?'
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2)
}
