import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { adminApi } from './adminApi'
import { formatINR, formatDate, nightsBetween } from '../lib/format'
import './InvoicePage.css'

export default function InvoicePage() {
  const { id } = useParams()
  const [booking, setBooking] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    adminApi.getBooking(id).then(setBooking).catch(err => setError(err.message))
  }, [id])

  if (error) return <p className="invoice__error">{error}</p>
  if (!booking) return <p className="invoice__loading">Loading…</p>

  const nights = nightsBetween(booking.checkinDate, booking.checkoutDate)

  return (
    <div className="invoice-page">
      <div className="invoice">
        <div className="invoice__header">
          <div>
            <h1>White Town Homestay</h1>
            <p>No.44, Needarajapaiyar Street, Puducherry</p>
          </div>
          <div className="invoice__meta">
            <h2>INVOICE</h2>
            <p>{booking.invoiceNumberFormatted || 'Not yet issued'}</p>
            <p>Status: <strong>{booking.paymentStatus === 'paid' ? 'PAID' : 'UNPAID'}</strong></p>
          </div>
        </div>

        <div className="invoice__parties">
          <div>
            <span className="invoice__label">Billed To</span>
            <p>{booking.guestName}</p>
            <p>{booking.guestEmail}</p>
            {booking.guestPhone && <p>{booking.guestPhone}</p>}
            {booking.guestAddress && <p>{booking.guestAddress}</p>}
            {booking.guestGovId && <p>Government ID: {booking.guestGovId}</p>}
          </div>
          <div>
            <span className="invoice__label">Booking</span>
            <p>Check-in: {formatDate(booking.checkinDate)}</p>
            <p>Check-out: {formatDate(booking.checkoutDate)}</p>
            <p>Guests: {booking.guestsCount}</p>
          </div>
        </div>

        <table className="invoice__table">
          <thead>
            <tr>
              <th>Description</th>
              <th>Nights</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{booking.room?.name}</td>
              <td>{nights}</td>
              <td>{formatINR(booking.amountTotal)}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={2}>Total</td>
              <td>{formatINR(booking.amountTotal)}</td>
            </tr>
          </tfoot>
        </table>

        <p className="invoice__payment-method">Payment Method: Cash{booking.paidAt ? ` — received ${formatDate(booking.paidAt)}` : ''}</p>

        <p className="invoice__thanks">Thank you for staying with us!</p>
      </div>

      <button className="invoice__print-btn" onClick={() => window.print()}>Print Invoice</button>
    </div>
  )
}
