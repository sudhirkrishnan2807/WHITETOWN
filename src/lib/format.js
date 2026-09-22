export function formatINR(amount) {
  return `₹${Number(amount).toLocaleString('en-IN')}`
}

export function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function nightsBetween(checkin, checkout) {
  const ms = new Date(checkout) - new Date(checkin)
  return Math.round(ms / (1000 * 60 * 60 * 24))
}

export function formatTime(timeStr) {
  if (!timeStr) return ''
  const [h, m] = timeStr.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 || 12
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`
}
