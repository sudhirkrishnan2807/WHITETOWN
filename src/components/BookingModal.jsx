import { useEffect, useState } from 'react'
import './BookingModal.css'
import { fetchRooms, createBooking } from '../lib/api'
import { formatINR } from '../lib/format'

export default function BookingModal({ isOpen, onClose, selectedRoom }) {
  const [form, setForm] = useState({
    room: selectedRoom || '',
    checkin: '',
    checkinTime: '',
    checkout: '',
    guests: '1',
    name: '',
    email: '',
    phone: '',
    address: '',
    govId: '',
    notes: '',
  })
  const [submitted, setSubmitted] = useState(false)
  const [rooms, setRooms] = useState([])
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchRooms().then(setRooms).catch(() => {})
  }, [])

  // Sync room whenever modal opens with a new selection
  useEffect(() => {
    if (isOpen) {
      setForm(f => ({ ...f, room: selectedRoom || '' }))
      setSubmitted(false)
      setError('')
    }
  }, [isOpen, selectedRoom])

  // Lock body scroll while open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  // Close on Escape key
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    const room = rooms.find(r => r.slug === form.room)
    if (!room) {
      setError('Please select a room.')
      return
    }

    setSubmitting(true)
    try {
      await createBooking({
        roomId: room.id,
        guestName: form.name,
        guestEmail: form.email,
        guestPhone: form.phone,
        guestAddress: form.address,
        guestGovId: form.govId,
        checkinDate: form.checkin,
        checkinTime: form.checkinTime,
        checkoutDate: form.checkout,
        guestsCount: form.guests,
        notes: form.notes,
      })

      setSubmitted(true)
    } catch (err) {
      setError(err.status === 409
        ? 'Sorry, those dates just got booked for this room. Please pick different dates.'
        : 'Something went wrong sending your booking. Please try again or contact us directly.')
    } finally {
      setSubmitting(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="modal-backdrop" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="Booking form">
        <button className="modal__close" onClick={onClose} aria-label="Close booking form">
          &#x2715;
        </button>

        {submitted ? (
          <div className="modal__success">
            <div className="modal__success-icon">🙏</div>
            <h3>Thank you, {form.name}!</h3>
            <p>
              Your booking request has been received. We'll confirm your stay
              shortly by email.
            </p>
            <button className="modal__btn-outline" onClick={() => {
              setSubmitted(false)
              setForm({ room: '', checkin: '', checkinTime: '', checkout: '', guests: '1', name: '', email: '', phone: '', address: '', govId: '', notes: '' })
            }}>
              Make Another Request
            </button>
          </div>
        ) : (
          <>
            <div className="modal__header">
              <h2 className="modal__title">Book Your Room</h2>
              <p className="modal__subtitle">
                We'll confirm your stay personally — no booking engines, just us.
              </p>
            </div>

            <form className="modal__form" onSubmit={handleSubmit}>

              {/* Room selector — pre-filled */}
              <div className="modal__form-group modal__form-group--full">
                <label>Room</label>
                <select name="room" value={form.room} onChange={handleChange} required>
                  <option value="">Select a room…</option>
                  {rooms.map(r => (
                    <option key={r.slug} value={r.slug}>{r.name} – {formatINR(r.pricePerNight)} / night</option>
                  ))}
                </select>
              </div>

              <div className="modal__form-row">
                <div className="modal__form-group">
                  <label>Check-in Date</label>
                  <input
                    type="date"
                    name="checkin"
                    value={form.checkin}
                    onChange={handleChange}
                    required
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div className="modal__form-group">
                  <label>Check-out Date</label>
                  <input
                    type="date"
                    name="checkout"
                    value={form.checkout}
                    onChange={handleChange}
                    required
                    min={form.checkin || new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>

              <div className="modal__form-group modal__form-group--half">
                <label>Expected Check-in Time</label>
                <input
                  type="time"
                  name="checkinTime"
                  value={form.checkinTime}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="modal__form-group modal__form-group--half">
                <label>Number of Guests</label>
                <select name="guests" value={form.guests} onChange={handleChange}>
                  {[1, 2, 3, 4, 5].map(n => (
                    <option key={n} value={n}>{n} {n === 1 ? 'guest' : 'guests'}</option>
                  ))}
                </select>
              </div>

              <div className="modal__form-group modal__form-group--full">
                <label>Your Name</label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="What should we call you?"
                  required
                />
              </div>

              <div className="modal__form-row">
                <div className="modal__form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="your@email.com"
                    required
                  />
                </div>
                <div className="modal__form-group">
                  <label>WhatsApp / Phone</label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+91 99999 00000"
                  />
                </div>
              </div>

              <div className="modal__form-group modal__form-group--full">
                <label>Address</label>
                <input
                  type="text"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Your home address"
                  required
                />
              </div>

              <div className="modal__form-group modal__form-group--full">
                <label>Government ID Number</label>
                <input
                  type="text"
                  name="govId"
                  value={form.govId}
                  onChange={handleChange}
                  placeholder="Aadhaar / Passport / Driving Licence number"
                  required
                />
              </div>

              <div className="modal__form-group modal__form-group--full">
                <label>Anything we should know? <span className="modal__optional">(optional)</span></label>
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="Arrival time, dietary needs, celebrating something special…"
                  rows={3}
                />
              </div>

              {error && <p className="modal__error">{error}</p>}

              <button type="submit" className="modal__submit" disabled={submitting}>
                {submitting ? 'Sending…' : 'Send Booking Request →'}
              </button>

              <p className="modal__fine-print">
                Or reach us instantly on{' '}
                <a href="https://wa.me/919876543210" target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </a>
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
