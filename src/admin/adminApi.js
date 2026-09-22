const TOKEN_KEY = 'wt_admin_token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

async function request(path, options = {}) {
  const token = getToken()
  const res = await fetch(`/api/admin${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  if (res.status === 401) {
    clearToken()
    if (!window.location.pathname.endsWith('/admin/login')) {
      window.location.href = '/admin/login'
    }
    throw new Error('Unauthorized')
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.error || 'Request failed')
  }
  return data
}

async function uploadImage(file) {
  const token = getToken()
  const formData = new FormData()
  formData.append('image', file)

  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  })

  if (res.status === 401) {
    clearToken()
    if (!window.location.pathname.endsWith('/admin/login')) {
      window.location.href = '/admin/login'
    }
    throw new Error('Unauthorized')
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Upload failed')
  return data
}

export const adminApi = {
  login: (email, password) =>
    fetch('/api/admin/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    }).then(async res => {
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Login failed')
      return data
    }),

  me: () => request('/auth/me'),

  listRooms: () => request('/rooms'),
  createRoom: room => request('/rooms', { method: 'POST', body: JSON.stringify(room) }),
  updateRoom: (id, room) => request(`/rooms/${id}`, { method: 'PUT', body: JSON.stringify(room) }),
  deactivateRoom: id => request(`/rooms/${id}/deactivate`, { method: 'PATCH' }),
  reactivateRoom: id => request(`/rooms/${id}/reactivate`, { method: 'PATCH' }),
  deleteRoom: id => request(`/rooms/${id}`, { method: 'DELETE' }),

  listBookings: (params = {}) => {
    const qs = new URLSearchParams(params).toString()
    return request(`/bookings${qs ? `?${qs}` : ''}`)
  },
  getTodayOverview: () => request('/bookings/today-overview'),
  getBooking: id => request(`/bookings/${id}`),
  createBooking: booking => request('/bookings', { method: 'POST', body: JSON.stringify(booking) }),
  checkInBooking: id => request(`/bookings/${id}/check-in`, { method: 'PATCH' }),
  checkOutBooking: id => request(`/bookings/${id}/check-out`, { method: 'PATCH' }),
  cancelBooking: id => request(`/bookings/${id}/cancel`, { method: 'PATCH' }),
  markPaid: id => request(`/bookings/${id}/mark-paid`, { method: 'PATCH' }),

  getCalendar: (month, roomId) => {
    const qs = new URLSearchParams({ month, ...(roomId ? { roomId } : {}) }).toString()
    return request(`/calendar?${qs}`)
  },
  createBlock: block => request('/blocked-dates', { method: 'POST', body: JSON.stringify(block) }),
  removeBlock: id => request(`/blocked-dates/${id}`, { method: 'DELETE' }),

  getDashboard: () => request('/dashboard'),
  getDashboardTimeseries: granularity => request(`/dashboard/timeseries?granularity=${granularity}`),

  uploadImage,
}
