import { db } from '../db.js'
import { NotFoundError } from './bookingService.js'

export function formatInvoiceNumber(invoiceNumber, createdAt) {
  const year = new Date(createdAt).getFullYear()
  return `INV-${year}-${String(invoiceNumber).padStart(4, '0')}`
}

export function markBookingPaid(bookingId) {
  const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId)
  if (!booking) throw new NotFoundError('Booking not found')

  db.exec('BEGIN')
  try {
    let invoiceNumber = booking.invoice_number
    if (!invoiceNumber) {
      const { maxNumber } = db.prepare('SELECT MAX(invoice_number) AS maxNumber FROM bookings').get()
      invoiceNumber = (maxNumber || 0) + 1
    }

    db.prepare(`
      UPDATE bookings
      SET payment_status = 'paid', payment_method = 'cash', invoice_number = ?,
          paid_at = datetime('now'), updated_at = datetime('now')
      WHERE id = ?
    `).run(invoiceNumber, bookingId)

    db.exec('COMMIT')
    return db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId)
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
}
