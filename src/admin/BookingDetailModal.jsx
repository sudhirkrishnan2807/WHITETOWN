import { Link } from 'react-router-dom'
import { formatINR, formatDate, formatTime } from '../lib/format'
import './BookingDetailModal.css'

function formatDateTime(value) {
  if (!value) return null
  return new Date(value.replace(' ', 'T') + 'Z').toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit',
  })
}

export default function BookingDetailModal({ booking, busyId, onClose, onMarkPaid, onCheckIn, onCheckOut, onCancel }) {
  if (!booking) return null
  const b = booking
  const busy = busyId === b.id

  return (
    <div className="booking-detail__backdrop" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="booking-detail__modal" role="dialog" aria-modal="true" aria-label="Booking details">
        <button className="booking-detail__close" onClick={onClose} aria-label="Close">&#x2715;</button>

        <h2>{b.guestName}</h2>
        <p className="booking-detail__subtitle">
          {b.room?.name || 'Unknown room'} · {formatDate(b.checkinDate)}
          {b.checkinTime && ` (${formatTime(b.checkinTime)})`} – {formatDate(b.checkoutDate)}
        </p>

        <div className="booking-detail__verify">
          <div>
            <span className="booking-detail__verify-label">Mobile Number</span>
            <span className="booking-detail__verify-value">{b.guestPhone || '—'}</span>
          </div>
          <div>
            <span className="booking-detail__verify-label">Government ID</span>
            <span className="booking-detail__verify-value">{b.guestGovId || '—'}</span>
          </div>
        </div>

        <div className="booking-detail__grid">
          <div>
            <span className="booking-detail__label">Email</span>
            <p>{b.guestEmail}</p>
          </div>
          <div>
            <span className="booking-detail__label">Address</span>
            <p>{b.guestAddress || '—'}</p>
          </div>
          <div>
            <span className="booking-detail__label">Guests</span>
            <p>{b.guestsCount}</p>
          </div>
          <div>
            <span className="booking-detail__label">Amount</span>
            <p>{formatINR(b.amountTotal)}</p>
          </div>
          <div>
            <span className="booking-detail__label">Notes</span>
            <p>{b.notes || '—'}</p>
          </div>
          <div>
            <span className="booking-detail__label">Booked On</span>
            <p>{formatDate(b.createdAt)}</p>
          </div>
        </div>

        <div className="booking-detail__status-row">
          <span className={`badge badge--${b.status}`}>{b.status}</span>
          <span className={`badge badge--${b.paymentStatus}`}>{b.paymentStatus}</span>
          {b.checkedInAt && <span className="badge badge--paid">Checked In {formatDateTime(b.checkedInAt)}</span>}
          {b.checkedOutAt && <span className="badge badge--cancelled">Checked Out {formatDateTime(b.checkedOutAt)}</span>}
        </div>

        <div className="booking-detail__actions">
          {b.status === 'confirmed' && !b.checkedInAt && (
            <button disabled={busy} onClick={() => onCheckIn(b.id)}>Check In</button>
          )}
          {b.status === 'confirmed' && b.checkedInAt && !b.checkedOutAt && (
            <button disabled={busy} onClick={() => onCheckOut(b.id)}>Check Out</button>
          )}
          {b.status === 'confirmed' && b.paymentStatus === 'unpaid' && (
            <button disabled={busy} onClick={() => onMarkPaid(b.id)}>Mark Cash Received</button>
          )}
          {b.paymentStatus === 'paid' && (
            <Link to={`/admin/invoice/${b.id}`} target="_blank">Print Invoice</Link>
          )}
          {b.status === 'confirmed' && (
            <button className="danger" disabled={busy} onClick={() => onCancel(b.id)}>Cancel Booking</button>
          )}
        </div>
      </div>
    </div>
  )
}
