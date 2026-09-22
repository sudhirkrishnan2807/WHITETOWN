import { Link } from 'react-router-dom'
import { formatINR, formatDate, formatTime } from '../lib/format'

export default function BookingsTable({ bookings, busyId, onMarkPaid, onCancel, onCheckIn, onCheckOut, onRowClick, emptyMessage = 'No bookings found.' }) {
  return (
    <div className="bookings-list__table-wrap">
      <table className="bookings-list__table">
        <thead>
          <tr>
            <th>Guest</th>
            <th>Room</th>
            <th>Check-in</th>
            <th>Check-out</th>
            <th>Guests</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Payment</th>
            <th>Arrival</th>
            <th>Departure</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map(b => (
            <tr
              key={b.id}
              className={`bookings-list__row ${b.status === 'cancelled' ? 'is-cancelled' : ''}`}
              onClick={() => onRowClick?.(b)}
            >
              <td>
                <div className="guest-cell">
                  <strong>{b.guestName}</strong>
                  <span>{b.guestEmail}</span>
                  {b.guestPhone && <span>{b.guestPhone}</span>}
                  {b.guestAddress && <span>{b.guestAddress}</span>}
                  {b.guestGovId && <span>ID: {b.guestGovId}</span>}
                </div>
              </td>
              <td>{b.room?.name || '—'}</td>
              <td>{formatDate(b.checkinDate)}{b.checkinTime && <><br /><span className="bookings-list__time">{formatTime(b.checkinTime)}</span></>}</td>
              <td>{formatDate(b.checkoutDate)}</td>
              <td>{b.guestsCount}</td>
              <td>{formatINR(b.amountTotal)}</td>
              <td>
                <span className={`badge badge--${b.status}`}>{b.status}</span>
              </td>
              <td>
                <span className={`badge badge--${b.paymentStatus}`}>{b.paymentStatus}</span>
              </td>
              <td onClick={e => e.stopPropagation()}>
                {b.checkedInAt ? (
                  <span className="badge badge--paid">Checked In</span>
                ) : b.status === 'confirmed' ? (
                  <button disabled={busyId === b.id} onClick={() => onCheckIn(b.id)}>
                    Check In
                  </button>
                ) : (
                  '—'
                )}
              </td>
              <td onClick={e => e.stopPropagation()}>
                {b.checkedOutAt ? (
                  <span className="badge badge--cancelled">Checked Out</span>
                ) : b.checkedInAt && b.status === 'confirmed' ? (
                  <button disabled={busyId === b.id} onClick={() => onCheckOut(b.id)}>
                    Check Out
                  </button>
                ) : (
                  '—'
                )}
              </td>
              <td onClick={e => e.stopPropagation()}>
                <div className="bookings-list__actions">
                  {b.status === 'confirmed' && b.paymentStatus === 'unpaid' && (
                    <button disabled={busyId === b.id} onClick={() => onMarkPaid(b.id)}>
                      Mark Cash Received
                    </button>
                  )}
                  {b.paymentStatus === 'paid' && (
                    <Link to={`/admin/invoice/${b.id}`} target="_blank">Print Invoice</Link>
                  )}
                  {b.status === 'confirmed' && (
                    <button className="danger" disabled={busyId === b.id} onClick={() => onCancel(b.id)}>
                      Cancel
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
          {bookings.length === 0 && (
            <tr><td colSpan={11} className="bookings-list__empty">{emptyMessage}</td></tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
