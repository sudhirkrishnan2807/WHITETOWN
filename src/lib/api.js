export async function fetchRooms() {
  const res = await fetch('/api/rooms')
  if (!res.ok) throw new Error('Failed to load rooms')
  return res.json()
}

export async function createBooking(payload) {
  const res = await fetch('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || 'Booking failed')
    err.status = res.status
    throw err
  }
  return data.booking
}
