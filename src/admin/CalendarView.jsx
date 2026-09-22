import { useEffect, useMemo, useState } from 'react'
import { adminApi } from './adminApi'
import { formatINR } from '../lib/format'
import './CalendarView.css'

function pad(n) { return String(n).padStart(2, '0') }
function toISODate(y, m, d) { return `${y}-${pad(m + 1)}-${pad(d)}` }
function addDays(iso, n) {
  const d = new Date(`${iso}T00:00:00`)
  d.setDate(d.getDate() + n)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const EMPTY_BOOKING_FORM = {
  checkin: '', checkinTime: '', checkout: '', guests: '1', name: '', email: '', phone: '', address: '', govId: '', notes: '',
}

export default function CalendarView() {
  const [rooms, setRooms] = useState([])
  const [roomId, setRoomId] = useState('')
  const [cursor, setCursor] = useState(() => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() } })
  const [blocks, setBlocks] = useState([])
  const [error, setError] = useState('')
  const [blockRoomId, setBlockRoomId] = useState('')
  const [form, setForm] = useState({ startDate: '', endDate: '', reason: '' })
  const [busy, setBusy] = useState(false)

  const [bookingModalOpen, setBookingModalOpen] = useState(false)
  const [bookingForm, setBookingForm] = useState(EMPTY_BOOKING_FORM)
  const [bookingError, setBookingError] = useState('')
  const [bookingSubmitting, setBookingSubmitting] = useState(false)

  const [dayDetailDate, setDayDetailDate] = useState(null)

  useEffect(() => {
    adminApi.listRooms().then(list => {
      const active = list.filter(r => r.isActive)
      setRooms(active)
      if (active.length && !roomId) {
        setRoomId(String(active[0].id))
        setBlockRoomId(String(active[0].id))
      }
    })
  }, [])

  const currentRoom = rooms.find(r => String(r.id) === String(roomId))
  const monthLabel = `${cursor.y}-${pad(cursor.m + 1)}`

  const loadCalendar = () => {
    if (!roomId) return
    adminApi.getCalendar(monthLabel, roomId).then(setBlocks).catch(err => setError(err.message))
  }

  useEffect(() => { loadCalendar() }, [roomId, cursor])

  const days = useMemo(() => {
    const first = new Date(cursor.y, cursor.m, 1)
    const startWeekday = first.getDay()
    const daysInMonth = new Date(cursor.y, cursor.m + 1, 0).getDate()
    const cells = []
    for (let i = 0; i < startWeekday; i++) cells.push(null)
    for (let d = 1; d <= daysInMonth; d++) cells.push(d)
    return cells
  }, [cursor])

  const blocksForDay = day => {
    if (!day) return []
    const iso = toISODate(cursor.y, cursor.m, day)
    return blocks.filter(b => iso >= b.startDate && iso < b.endDate)
  }

  const capacity = currentRoom?.roomCount || 1
  const dayDetailBlocks = dayDetailDate ? blocks.filter(b => dayDetailDate >= b.startDate && dayDetailDate < b.endDate) : []
  const dayDetailCapacityLeft = capacity - dayDetailBlocks.length

  const changeMonth = delta => {
    setCursor(c => {
      let m = c.m + delta, y = c.y
      if (m < 0) { m = 11; y -= 1 }
      if (m > 11) { m = 0; y += 1 }
      return { y, m }
    })
  }

  const handleBlockSubmit = async e => {
    e.preventDefault()
    if (!blockRoomId) return
    setBusy(true)
    setError('')
    try {
      await adminApi.createBlock({ roomId: Number(blockRoomId), ...form })
      setForm({ startDate: '', endDate: '', reason: '' })
      if (String(blockRoomId) === String(roomId)) {
        loadCalendar()
      } else {
        setRoomId(blockRoomId)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const handleUnblock = async block => {
    if (block.type === 'booking') {
      alert('This date is tied to a booking. Cancel the booking from the Bookings page to free it up.')
      return
    }
    if (!confirm('Remove this block?')) return
    try {
      await adminApi.removeBlock(block.id)
      setDayDetailDate(null)
      loadCalendar()
    } catch (err) {
      alert(err.message)
    }
  }

  const openBookingForm = iso => {
    if (!roomId) return
    setDayDetailDate(null)
    setBookingError('')
    setBookingForm({ ...EMPTY_BOOKING_FORM, checkin: iso, checkout: addDays(iso, 1) })
    setBookingModalOpen(true)
  }

  const handleCellClick = (day, dayBlocks) => {
    if (!day || !roomId) return
    const iso = toISODate(cursor.y, cursor.m, day)
    if (dayBlocks.length === 0) {
      openBookingForm(iso)
    } else {
      setDayDetailDate(iso)
    }
  }

  const handleBookingFormChange = e => setBookingForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleBookingSubmit = async e => {
    e.preventDefault()
    setBookingError('')
    setBookingSubmitting(true)
    try {
      await adminApi.createBooking({
        roomId: Number(roomId),
        guestName: bookingForm.name,
        guestEmail: bookingForm.email,
        guestPhone: bookingForm.phone,
        guestAddress: bookingForm.address,
        guestGovId: bookingForm.govId,
        checkinDate: bookingForm.checkin,
        checkinTime: bookingForm.checkinTime,
        checkoutDate: bookingForm.checkout,
        guestsCount: bookingForm.guests,
        notes: bookingForm.notes,
      })
      setBookingModalOpen(false)
      loadCalendar()
    } catch (err) {
      setBookingError(err.message)
    } finally {
      setBookingSubmitting(false)
    }
  }

  return (
    <div className="calendar-view">
      <h1>Calendar</h1>

      <div className="calendar-view__controls">
        <select value={roomId} onChange={e => setRoomId(e.target.value)}>
          {rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
        <div className="calendar-view__month-nav">
          <button onClick={() => changeMonth(-1)}>&larr;</button>
          <span>{monthLabel}</span>
          <button onClick={() => changeMonth(1)}>&rarr;</button>
        </div>
      </div>

      {error && <p className="calendar-view__error">{error}</p>}

      <p className="calendar-view__hint">
        {currentRoom && `${capacity} ${capacity === 1 ? 'unit' : 'units'} of this room. `}
        Click an available date to create a booking for it. Click a date with existing bookings/blocks to see details.
      </p>

      <div className="calendar-view__grid">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
          <div key={d} className="calendar-view__weekday">{d}</div>
        ))}
        {days.map((day, i) => {
          const dayBlocks = blocksForDay(day)
          const occupied = dayBlocks.length
          const status = !day ? '' : occupied === 0 ? 'is-free' : occupied >= capacity ? 'is-full' : 'is-partial'
          return (
            <div
              key={i}
              className={`calendar-view__cell ${!day ? 'is-empty' : ''} ${status}`}
              onClick={() => handleCellClick(day, dayBlocks)}
              title={day ? (occupied === 0 ? 'Click to book this date' : `${occupied}/${capacity} booked — click for details`) : ''}
            >
              {day && <span className="calendar-view__day-num">{day}</span>}
              {occupied > 0 && (
                <span className="calendar-view__day-label">
                  {occupied}/{capacity} {occupied === 1 ? (dayBlocks[0].type === 'booking' ? dayBlocks[0].guestName : 'Blocked') : 'booked'}
                </span>
              )}
            </div>
          )
        })}
      </div>

      <div className="calendar-view__legend">
        <span><i className="dot dot--booking" /> Fully booked</span>
        <span><i className="dot dot--manual" /> Partially booked</span>
        <span><i className="dot dot--free" /> Available (click to book)</span>
      </div>

      <form className="calendar-view__block-form" onSubmit={handleBlockSubmit}>
        <h3>Manually Block Dates</h3>
        <p className="calendar-view__form-note">Use this only to block dates without a guest (maintenance, owner use). To book a guest into a room, click an available date above instead.</p>
        <div className="calendar-view__block-fields">
          <label>
            Room
            <select value={blockRoomId} onChange={e => setBlockRoomId(e.target.value)}>
              {rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </label>
          <label>
            Start Date
            <input type="date" value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} required />
          </label>
          <label>
            End Date
            <input type="date" value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} required />
          </label>
          <label className="calendar-view__reason">
            Reason (optional)
            <input value={form.reason} onChange={e => setForm(f => ({ ...f, reason: e.target.value }))} placeholder="Maintenance, owner use…" />
          </label>
        </div>
        <button type="submit" disabled={busy}>Block Dates</button>
      </form>

      {dayDetailDate && (
        <div className="calendar-view__modal-backdrop" onClick={e => { if (e.target === e.currentTarget) setDayDetailDate(null) }}>
          <div className="calendar-view__modal" role="dialog" aria-modal="true" aria-label="Date details">
            <button className="calendar-view__modal-close" onClick={() => setDayDetailDate(null)} aria-label="Close">&#x2715;</button>
            <h2>{dayDetailDate} — {currentRoom?.name}</h2>
            <p className="calendar-view__modal-subtitle">{dayDetailBlocks.length}/{capacity} units taken</p>

            <div className="calendar-view__day-detail-list">
              {dayDetailBlocks.map(b => (
                <div key={b.id} className="calendar-view__day-detail-item">
                  {b.type === 'booking' ? (
                    <>
                      <strong>{b.guestName}</strong>
                      <span>Booked · manage payment/cancellation from the Bookings page</span>
                    </>
                  ) : (
                    <>
                      <strong>Manually blocked</strong>
                      <span>{b.reason || 'No reason given'}</span>
                      <button type="button" onClick={() => handleUnblock(b)}>Unblock</button>
                    </>
                  )}
                </div>
              ))}
            </div>

            {dayDetailCapacityLeft > 0 ? (
              <button
                type="button"
                className="calendar-view__booking-submit"
                onClick={() => openBookingForm(dayDetailDate)}
              >
                Book a Free Unit for This Date
              </button>
            ) : (
              <p className="calendar-view__form-note">All units are taken for this date.</p>
            )}
          </div>
        </div>
      )}

      {bookingModalOpen && (
        <div className="calendar-view__modal-backdrop" onClick={e => { if (e.target === e.currentTarget) setBookingModalOpen(false) }}>
          <div className="calendar-view__modal" role="dialog" aria-modal="true" aria-label="New booking">
            <button className="calendar-view__modal-close" onClick={() => setBookingModalOpen(false)} aria-label="Close">&#x2715;</button>
            <h2>New Booking — {currentRoom?.name}</h2>
            {currentRoom && <p className="calendar-view__modal-subtitle">{formatINR(currentRoom.pricePerNight)} / night</p>}

            <form className="calendar-view__booking-form" onSubmit={handleBookingSubmit}>
              <div className="calendar-view__booking-row">
                <label>
                  Check-in
                  <input type="date" name="checkin" value={bookingForm.checkin} onChange={handleBookingFormChange} required />
                </label>
                <label>
                  Check-out
                  <input type="date" name="checkout" value={bookingForm.checkout} onChange={handleBookingFormChange} min={bookingForm.checkin} required />
                </label>
              </div>

              <label>
                Expected Check-in Time
                <input type="time" name="checkinTime" value={bookingForm.checkinTime} onChange={handleBookingFormChange} required />
              </label>

              <label>
                Number of Guests
                <select name="guests" value={bookingForm.guests} onChange={handleBookingFormChange}>
                  {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>

              <label>
                Guest Name
                <input type="text" name="name" value={bookingForm.name} onChange={handleBookingFormChange} required />
              </label>

              <div className="calendar-view__booking-row">
                <label>
                  Email
                  <input type="email" name="email" value={bookingForm.email} onChange={handleBookingFormChange} required />
                </label>
                <label>
                  Phone
                  <input type="tel" name="phone" value={bookingForm.phone} onChange={handleBookingFormChange} placeholder="+91 99999 00000" />
                </label>
              </div>

              <label>
                Address
                <input type="text" name="address" value={bookingForm.address} onChange={handleBookingFormChange} placeholder="Guest's home address" required />
              </label>

              <label>
                Government ID Number
                <input type="text" name="govId" value={bookingForm.govId} onChange={handleBookingFormChange} placeholder="Aadhaar / Passport / Driving Licence number" required />
              </label>

              <label>
                Notes <span className="calendar-view__optional">(optional)</span>
                <textarea name="notes" rows={2} value={bookingForm.notes} onChange={handleBookingFormChange} />
              </label>

              {bookingError && <p className="calendar-view__booking-error">{bookingError}</p>}

              <button type="submit" className="calendar-view__booking-submit" disabled={bookingSubmitting}>
                {bookingSubmitting ? 'Creating…' : 'Create Booking'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
