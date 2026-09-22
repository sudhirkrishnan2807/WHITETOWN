import { Router } from 'express'
import { db } from '../../db.js'
import { createBooking, cancelBooking, checkInBooking, checkOutBooking, BookingConflictError, NotFoundError } from '../../services/bookingService.js'
import { markBookingPaid, formatInvoiceNumber } from '../../services/invoiceService.js'
import { isValidDateString, todayIST } from '../../utils/dateRange.js'
import { sendMail, invoiceEmail } from '../../services/mailer.js'

export const adminBookingsRouter = Router()

function serializeBooking(booking) {
  const room = db.prepare('SELECT * FROM rooms WHERE id = ?').get(booking.room_id)
  return {
    id: booking.id,
    room: room ? { id: room.id, name: room.name, slug: room.slug } : null,
    guestName: booking.guest_name,
    guestEmail: booking.guest_email,
    guestPhone: booking.guest_phone,
    guestAddress: booking.guest_address,
    guestGovId: booking.guest_gov_id,
    checkinDate: booking.checkin_date,
    checkinTime: booking.checkin_time,
    checkoutDate: booking.checkout_date,
    guestsCount: booking.guests_count,
    notes: booking.notes,
    status: booking.status,
    paymentStatus: booking.payment_status,
    paymentMethod: booking.payment_method,
    amountTotal: booking.amount_total,
    invoiceNumber: booking.invoice_number,
    invoiceNumberFormatted: booking.invoice_number ? formatInvoiceNumber(booking.invoice_number, booking.created_at) : null,
    paidAt: booking.paid_at,
    checkedInAt: booking.checked_in_at,
    checkedOutAt: booking.checked_out_at,
    createdAt: booking.created_at,
  }
}

adminBookingsRouter.get('/', (req, res) => {
  const { status, roomId } = req.query
  let query = 'SELECT * FROM bookings WHERE 1=1'
  const params = []
  if (status) { query += ' AND status = ?'; params.push(status) }
  if (roomId) { query += ' AND room_id = ?'; params.push(roomId) }
  query += ' ORDER BY created_at DESC'

  const bookings = db.prepare(query).all(...params)
  res.json(bookings.map(serializeBooking))
})

adminBookingsRouter.get('/today-overview', (req, res) => {
  const today = todayIST()

  const arrivals = db.prepare(`
    SELECT * FROM bookings
    WHERE status = 'confirmed' AND checkin_date = ?
    ORDER BY created_at DESC
  `).all(today)

  const occupied = db.prepare(`
    SELECT * FROM bookings
    WHERE status = 'confirmed' AND checked_in_at IS NOT NULL AND checked_out_at IS NULL
    ORDER BY checked_in_at ASC
  `).all()

  res.json({
    date: today,
    arrivals: arrivals.map(serializeBooking),
    occupied: occupied.map(serializeBooking),
  })
})

adminBookingsRouter.get('/:id', (req, res) => {
  const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(req.params.id)
  if (!booking) return res.status(404).json({ error: 'Booking not found' })
  res.json(serializeBooking(booking))
})

adminBookingsRouter.post('/', (req, res) => {
  const { roomId, guestName, guestEmail, guestPhone, guestAddress, guestGovId, checkinDate, checkinTime, checkoutDate, guestsCount, notes } = req.body || {}

  if (!roomId || !guestName || !guestEmail || !checkinDate || !checkinTime || !checkoutDate) {
    return res.status(400).json({ error: 'Missing required fields' })
  }
  if (!isValidDateString(checkinDate) || !isValidDateString(checkoutDate) || checkoutDate <= checkinDate) {
    return res.status(400).json({ error: 'Invalid date range' })
  }

  try {
    const booking = createBooking({
      roomId: Number(roomId), guestName, guestEmail, guestPhone, guestAddress, guestGovId,
      checkinDate, checkinTime, checkoutDate, guestsCount: Number(guestsCount) || 1, notes,
    })
    res.status(201).json(serializeBooking(booking))
  } catch (err) {
    if (err instanceof BookingConflictError) return res.status(409).json({ error: err.message })
    if (err instanceof NotFoundError) return res.status(404).json({ error: err.message })
    console.error('[POST /api/admin/bookings]', err)
    res.status(500).json({ error: 'Something went wrong' })
  }
})

adminBookingsRouter.patch('/:id/check-in', (req, res) => {
  try {
    const booking = checkInBooking(Number(req.params.id))
    res.json(serializeBooking(booking))
  } catch (err) {
    if (err instanceof BookingConflictError) return res.status(409).json({ error: err.message })
    if (err instanceof NotFoundError) return res.status(404).json({ error: err.message })
    console.error('[PATCH /check-in]', err)
    res.status(500).json({ error: 'Something went wrong' })
  }
})

adminBookingsRouter.patch('/:id/check-out', (req, res) => {
  try {
    const booking = checkOutBooking(Number(req.params.id))
    res.json(serializeBooking(booking))
  } catch (err) {
    if (err instanceof BookingConflictError) return res.status(409).json({ error: err.message })
    if (err instanceof NotFoundError) return res.status(404).json({ error: err.message })
    console.error('[PATCH /check-out]', err)
    res.status(500).json({ error: 'Something went wrong' })
  }
})

adminBookingsRouter.patch('/:id/cancel', (req, res) => {
  try {
    const booking = cancelBooking(Number(req.params.id))
    res.json(serializeBooking(booking))
  } catch (err) {
    if (err instanceof NotFoundError) return res.status(404).json({ error: err.message })
    console.error('[PATCH /cancel]', err)
    res.status(500).json({ error: 'Something went wrong' })
  }
})

adminBookingsRouter.patch('/:id/mark-paid', async (req, res) => {
  try {
    const booking = markBookingPaid(Number(req.params.id))
    const room = db.prepare('SELECT * FROM rooms WHERE id = ?').get(booking.room_id)
    const invoiceNumberFormatted = formatInvoiceNumber(booking.invoice_number, booking.created_at)

    sendMail(invoiceEmail({ ...booking, invoiceNumberFormatted }, room)).catch(() => {})

    res.json(serializeBooking(booking))
  } catch (err) {
    if (err instanceof NotFoundError) return res.status(404).json({ error: err.message })
    console.error('[PATCH /mark-paid]', err)
    res.status(500).json({ error: 'Something went wrong' })
  }
})
