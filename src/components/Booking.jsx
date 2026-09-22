import { useEffect, useState } from 'react'
import './Booking.css'
import { fetchRooms, createBooking } from '../lib/api'
import { formatINR } from '../lib/format'

export default function Booking() {
  const [form, setForm] = useState({
    checkin: '',
    checkinTime: '',
    checkout: '',
    guests: '1',
    room: '',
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

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')

    const room = rooms.find(r => r.slug === form.room)
    if (!room) {
      setError('Please select a room preference below.')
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

  return (
    <section id="booking" className="booking">
      <div className="container">
        <div className="booking__inner">

          <div className="booking__info">
            <span className="section-label">Book a Stay</span>
            <h2 className="section-title">
              Come stay<br />with <em>us</em>
            </h2>
            <div className="divider" />
            <p className="booking__desc">
              Fill this in and we'll reply within a few hours on WhatsApp or email.
              Priya manages all bookings personally — you'll be talking directly with us, not a booking engine.
            </p>

            <div className="booking__quick-contact">
              <a href="https://wa.me/919876543210" className="contact-btn contact-btn--whatsapp" target="_blank" rel="noopener noreferrer">
                <span>📱</span>
                <div>
                  <strong>WhatsApp Us</strong>
                  <span>+91 98765 43210</span>
                </div>
              </a>
              <a href="mailto:priya@whitetownhomestay.com" className="contact-btn contact-btn--email">
                <span>✉️</span>
                <div>
                  <strong>Email Priya</strong>
                  <span>priya@whitetownhomestay.com</span>
                </div>
              </a>
            </div>

            <div className="booking__details">
              <div className="detail-row">
                <span className="detail-label">Address</span>
                <span>No.44, Needarajapaiyar Street, <br />Puducherry, Central Pondicherry<br />830 m drive to French Colony, Pondicherry</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Check-in</span>
                <span>After 12:00 PM</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Check-out</span>
                <span>Before 12:00 PM</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Min. Stay</span>
                <span>1 nights</span>
              </div>
              {/* <div className="detail-row">
                <span className="detail-label">Breakfast</span>
                <span>Included · Served 7 – 9am</span>
              </div> */}
              <div className="detail-row">
                <span className="detail-label">Payment</span>
                <span>Cash / UPI on arrival</span>
              </div>
            </div>
          </div>

          <div className="booking__form-wrap">
            {submitted ? (
              <div className="booking__success">
                <div className="success-icon">🙏</div>
                <h3>Thank you, {form.name}!</h3>
                <p>
                  Your booking request has been received. We'll confirm your
                  stay shortly by email.
                </p>
                <button className="btn-outline" onClick={() => setSubmitted(false)}>
                  New Request
                </button>
              </div>
            ) : (
              <form className="booking__form" onSubmit={handleSubmit}>
                <h3 className="form-title">Send us a message</h3>

                <div className="form-row">
                  <div className="form-group">
                    <label>Arrival Date</label>
                    <input
                      type="date"
                      name="checkin"
                      value={form.checkin}
                      onChange={handleChange}
                      required
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  <div className="form-group">
                    <label>Departure Date</label>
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

                <div className="form-group">
                  <label>Expected Check-in Time</label>
                  <input
                    type="time"
                    name="checkinTime"
                    value={form.checkinTime}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Number of Guests</label>
                    <select name="guests" value={form.guests} onChange={handleChange}>
                      <option value="1">1 person</option>
                      <option value="2">2 people</option>
                      <option value="3">3 people</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Room</label>
                    <select name="room" value={form.room} onChange={handleChange} required>
                      <option value="">Select a room…</option>
                      {rooms.map(r => (
                        <option key={r.slug} value={r.slug}>{r.name} – {formatINR(r.pricePerNight)}/night</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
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

                <div className="form-row">
                  <div className="form-group">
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
                  <div className="form-group">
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

                <div className="form-group">
                  <label>Your Address</label>
                  <input
                    type="text"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Your home address"
                    required
                  />
                </div>

                <div className="form-group">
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

                <div className="form-group">
                  <label>Anything we should know?</label>
                  <textarea
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    placeholder="Dietary needs, arrival time, celebrating something, travelling with kids..."
                    rows={3}
                  />
                </div>

                {error && <p className="booking__error">{error}</p>}

                <button type="submit" className="btn-primary booking__submit" disabled={submitting}>
                  {submitting ? 'Sending…' : 'Send Message →'}
                </button>
              </form>
            )}
          </div>

        </div>
      </div>
    </section>
  )
}
