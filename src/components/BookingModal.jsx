import { useEffect, useState } from 'react'
import './BookingModal.css'

const WHATSAPP_NUMBER = '919876543210'

const ROOMS = [
  { value: 'couple', label: 'The Couple Room – ₹2,000 / night' },
  { value: 'family', label: 'The Family Room – ₹2,500 / night' },
]

const ROOM_LABELS = {
  couple: 'The Couple Room (1 Bed, 2 Guests) – ₹2,000/night',
  family: 'The Family Room (2 Beds, 5 Guests) – ₹2,500/night',
}

function buildWhatsAppMessage(form) {
  const lines = [
    '🏡 *White Town Homestay – Booking Request*',
    '',
    `🏠 *Room:* ${ROOM_LABELS[form.room] || form.room}`,
    `📅 *Check-in:* ${form.checkin}`,
    `📅 *Check-out:* ${form.checkout}`,
    `👥 *Guests:* ${form.guests}`,
    `👤 *Name:* ${form.name}`,
    `📧 *Email:* ${form.email}`,
    form.phone  ? `📱 *Phone:* ${form.phone}`   : null,
    form.notes  ? `📝 *Notes:* ${form.notes}`   : null,
  ]
  return lines.filter(Boolean).join('\n')
}

export default function BookingModal({ isOpen, onClose, selectedRoom }) {
  const [form, setForm] = useState({
    room: selectedRoom || '',
    checkin: '',
    checkout: '',
    guests: '1',
    name: '',
    email: '',
    phone: '',
    notes: '',
  })
  const [submitted, setSubmitted] = useState(false)

  // Sync room whenever modal opens with a new selection
  useEffect(() => {
    if (isOpen) {
      setForm(f => ({ ...f, room: selectedRoom || '' }))
      setSubmitted(false)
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

  const handleSubmit = e => {
    e.preventDefault()
    const message = buildWhatsAppMessage(form)
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
    window.open(url, '_blank', 'noopener,noreferrer')
    setSubmitted(true)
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
            <h3>Message sent, {form.name}!</h3>
            <p>
              Your booking details have been sent to us on WhatsApp. We'll confirm
              your stay shortly.
            </p>
            <p className="modal__success-note">
              If WhatsApp didn't open,{' '}
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildWhatsAppMessage(form))}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                tap here to send again
              </a>
            </p>
            <button className="modal__btn-outline" onClick={() => {
              setSubmitted(false)
              setForm({ room: '', checkin: '', checkout: '', guests: '1', name: '', email: '', phone: '', notes: '' })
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
                  {ROOMS.map(r => (
                    <option key={r.value} value={r.value}>{r.label}</option>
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
                <label>Anything we should know? <span className="modal__optional">(optional)</span></label>
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="Arrival time, dietary needs, celebrating something special…"
                  rows={3}
                />
              </div>

              <button type="submit" className="modal__submit">
                Send Booking Request →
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
