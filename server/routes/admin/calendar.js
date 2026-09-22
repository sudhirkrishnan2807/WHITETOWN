import { Router } from 'express'
import { db } from '../../db.js'

export const adminCalendarRouter = Router()

adminCalendarRouter.get('/', (req, res) => {
  const { month, roomId } = req.query // month = 'YYYY-MM'
  if (!month || !/^\d{4}-\d{2}$/.test(month)) {
    return res.status(400).json({ error: 'month query param required, format YYYY-MM' })
  }

  const rangeStart = `${month}-01`
  const [y, m] = month.split('-').map(Number)
  const nextMonth = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`
  const rangeEnd = `${nextMonth}-01`

  let query = `
    SELECT bd.*, b.guest_name, b.status AS booking_status
    FROM blocked_dates bd
    LEFT JOIN bookings b ON b.id = bd.booking_id
    WHERE bd.start_date < ? AND bd.end_date > ?
  `
  const params = [rangeEnd, rangeStart]
  if (roomId) { query += ' AND bd.room_id = ?'; params.push(roomId) }

  const rows = db.prepare(query).all(...params)
  res.json(rows.map(r => ({
    id: r.id,
    roomId: r.room_id,
    startDate: r.start_date,
    endDate: r.end_date,
    reason: r.reason,
    bookingId: r.booking_id,
    guestName: r.guest_name,
    type: r.booking_id ? 'booking' : 'manual',
  })))
})
