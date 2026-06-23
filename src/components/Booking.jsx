import { useState } from 'react'
import './Booking.css'

const WHATSAPP_NUMBER = '919876543210'

const ROOM_LABELS = {
  couple: 'The Couple Room (1 Bed, 2 Guests) – ₹2,000/night',
  family: 'The Family Room (2 Beds, 5 Guests) – ₹2,500/night',
}

function buildWhatsAppMessage(form) {
  const lines = [
    '🏡 *White Town Homestay – Booking Request*',
    '',
    `🏠 *Room:* ${ROOM_LABELS[form.room] || 'No preference'}`,
    `📅 *Check-in:* ${form.checkin}`,
    `📅 *Check-out:* ${form.checkout}`,
    `👥 *Guests:* ${form.guests}`,
    `👤 *Name:* ${form.name}`,
    `📧 *Email:* ${form.email}`,
    form.phone ? `📱 *Phone:* ${form.phone}` : null,
    form.notes ? `📝 *Notes:* ${form.notes}` : null,
  ]
  return lines.filter(Boolean).join('\n')
}

export default function Booking() {
  const [form, setForm] = useState({
    checkin: '',
    checkout: '',
    guests: '1',
    room: '',
    name: '',
    email: '',
    phone: '',
    notes: '',
  })
  const [submitted, setSubmitted] = useState(false)

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = e => {
    e.preventDefault()
    const message = buildWhatsAppMessage(form)
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
    window.open(url, '_blank', 'noopener,noreferrer')
    setSubmitted(true)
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
                <h3>Message sent, {form.name}!</h3>
                <p>
                  Your booking details have been sent to us on WhatsApp.
                  We'll confirm your stay shortly.
                </p>
                <p className="success-note">
                  If WhatsApp didn't open,{' '}
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildWhatsAppMessage(form))}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    tap here to send again
                  </a>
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
                    <label>Preferred Room</label>
                    <select name="room" value={form.room} onChange={handleChange}>
                      <option value="">No preference</option>
                      <option value="couple">The Couple Room – ₹2,000/night</option>
                      <option value="family">The Family Room – ₹2,500/night</option>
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
                  <label>Anything we should know?</label>
                  <textarea
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    placeholder="Dietary needs, arrival time, celebrating something, travelling with kids..."
                    rows={3}
                  />
                </div>

                <button type="submit" className="btn-primary booking__submit">
                  Send Message →
                </button>
              </form>
            )}
          </div>

        </div>
      </div>
    </section>
  )
}
