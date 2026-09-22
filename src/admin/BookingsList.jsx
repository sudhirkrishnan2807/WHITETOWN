import { useEffect, useState } from 'react'
import { adminApi } from './adminApi'
import BookingsTable from './BookingsTable.jsx'
import BookingDetailModal from './BookingDetailModal.jsx'
import './BookingsList.css'

export default function BookingsList() {
  const [bookings, setBookings] = useState([])
  const [today, setToday] = useState({ arrivals: [], occupied: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [busyId, setBusyId] = useState(null)
  const [selectedBooking, setSelectedBooking] = useState(null)

  const load = () => {
    setLoading(true)
    Promise.all([adminApi.listBookings(), adminApi.getTodayOverview()])
      .then(([bookingsResult, todayResult]) => {
        setBookings(bookingsResult)
        setToday(todayResult)
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const refreshSelected = async id => {
    try {
      const updated = await adminApi.getBooking(id)
      setSelectedBooking(updated)
    } catch {
      // ignore — the table refresh below will surface any real error
    }
  }

  const handleMarkPaid = async id => {
    setBusyId(id)
    try {
      await adminApi.markPaid(id)
      load()
      if (selectedBooking?.id === id) refreshSelected(id)
    } catch (err) {
      alert(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const handleCheckIn = async id => {
    setBusyId(id)
    try {
      await adminApi.checkInBooking(id)
      load()
      if (selectedBooking?.id === id) refreshSelected(id)
    } catch (err) {
      alert(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const handleCheckOut = async id => {
    setBusyId(id)
    try {
      await adminApi.checkOutBooking(id)
      load()
      if (selectedBooking?.id === id) refreshSelected(id)
    } catch (err) {
      alert(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const handleCancel = async id => {
    if (!confirm('Cancel this booking? This will free up the room dates.')) return
    setBusyId(id)
    try {
      await adminApi.cancelBooking(id)
      load()
      if (selectedBooking?.id === id) refreshSelected(id)
    } catch (err) {
      alert(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const filtered = bookings.filter(b => {
    if (filter === 'all') return true
    if (filter === 'unpaid') return b.paymentStatus === 'unpaid' && b.status === 'confirmed'
    if (filter === 'paid') return b.paymentStatus === 'paid'
    if (filter === 'cancelled') return b.status === 'cancelled'
    return true
  })

  return (
    <div className="bookings-list">
      <h1>Bookings</h1>

      {error && <p className="bookings-list__error">{error}</p>}
      {loading && <p>Loading…</p>}

      {!loading && !error && (
        <>
          <section className="bookings-list__section">
            <h2>Today's Arrivals <span className="bookings-list__count">{today.arrivals.length}</span></h2>
            <BookingsTable
              bookings={today.arrivals}
              busyId={busyId}
              onMarkPaid={handleMarkPaid}
              onCheckIn={handleCheckIn}
              onCheckOut={handleCheckOut}
              onCancel={handleCancel}
              onRowClick={setSelectedBooking}
              emptyMessage="No guests arriving today."
            />
          </section>

          <section className="bookings-list__section">
            <h2>Currently Occupied Rooms <span className="bookings-list__count">{today.occupied.length}</span></h2>
            <BookingsTable
              bookings={today.occupied}
              busyId={busyId}
              onMarkPaid={handleMarkPaid}
              onCheckIn={handleCheckIn}
              onCheckOut={handleCheckOut}
              onCancel={handleCancel}
              onRowClick={setSelectedBooking}
              emptyMessage="No rooms currently occupied."
            />
          </section>

          <section className="bookings-list__section">
            <div className="bookings-list__header">
              <h2>All Bookings</h2>
              <div className="bookings-list__filters">
                {['all', 'unpaid', 'paid', 'cancelled'].map(f => (
                  <button key={f} className={filter === f ? 'active' : ''} onClick={() => setFilter(f)}>
                    {f[0].toUpperCase() + f.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <BookingsTable
              bookings={filtered}
              busyId={busyId}
              onMarkPaid={handleMarkPaid}
              onCheckIn={handleCheckIn}
              onCheckOut={handleCheckOut}
              onCancel={handleCancel}
              onRowClick={setSelectedBooking}
            />
          </section>
        </>
      )}

      <BookingDetailModal
        booking={selectedBooking}
        busyId={busyId}
        onClose={() => setSelectedBooking(null)}
        onMarkPaid={handleMarkPaid}
        onCheckIn={handleCheckIn}
        onCheckOut={handleCheckOut}
        onCancel={handleCancel}
      />
    </div>
  )
}
