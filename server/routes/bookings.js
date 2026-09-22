import { Router } from 'express'
import { db } from '../db.js'
import { createBooking, BookingConflictError, NotFoundError } from '../services/bookingService.js'
import { isValidDateString } from '../utils/dateRange.js'
import { sendMail, bookingConfirmationEmail } from '../services/mailer.js'

export const bookingsRouter = Router()

bookingsRouter.post('/', (req, res) => {
  const { roomId, guestName, guestEmail, guestPhone, guestAddress, guestGovId, checkinDate, checkinTime, checkoutDate, guestsCount, notes } = req.body || {}

  if (!roomId || !guestName || !guestEmail || !guestAddress || !guestGovId || !checkinDate || !checkinTime || !checkoutDate) {
    return res.status(400).json({ error: 'Missing required fields' })
  }
  if (!isValidDateString(checkinDate) || !isValidDateString(checkoutDate)) {
    return res.status(400).json({ error: 'Invalid date format, expected YYYY-MM-DD' })
  }
  if (checkoutDate <= checkinDate) {
    return res.status(400).json({ error: 'Check-out date must be after check-in date' })
  }

  try {
    const booking = createBooking({
      roomId: Number(roomId),
      guestName,
      guestEmail,
      guestPhone,
      guestAddress,
      guestGovId,
      checkinDate,
      checkinTime,
      checkoutDate,
      guestsCount: Number(guestsCount) || 1,
      notes,
    })

    const room = db.prepare('SELECT * FROM rooms WHERE id = ?').get(booking.room_id)
    sendMail(bookingConfirmationEmail(booking, room)).catch(() => {})

    res.status(201).json({ booking })
  } catch (err) {
    if (err instanceof BookingConflictError) return res.status(409).json({ error: err.message })
    if (err instanceof NotFoundError) return res.status(404).json({ error: err.message })
    console.error('[POST /api/bookings]', err)
    res.status(500).json({ error: 'Something went wrong, please try again' })
  }
})
