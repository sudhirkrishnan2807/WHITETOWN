import { db } from '../db.js'
import { nightsBetween, todayIST } from '../utils/dateRange.js'

export class BookingConflictError extends Error {
  constructor(message) {
    super(message)
    this.name = 'BookingConflictError'
    this.statusCode = 409
  }
}

export class NotFoundError extends Error {
  constructor(message) {
    super(message)
    this.name = 'NotFoundError'
    this.statusCode = 404
  }
}

// Returns the maximum number of existing blocks/bookings active at once, at any
// point within [checkinDate, checkoutDate). A room type with N identical units
// can support up to N of these overlapping at once before it's actually full.
function maxConcurrentOverlap(roomId, checkinDate, checkoutDate, excludeBlockedId = null) {
  const rows = db
    .prepare(
      `SELECT start_date, end_date FROM blocked_dates
       WHERE room_id = ? AND start_date < ? AND end_date > ?
       ${excludeBlockedId ? 'AND id != ?' : ''}`
    )
    .all(...(excludeBlockedId
      ? [roomId, checkoutDate, checkinDate, excludeBlockedId]
      : [roomId, checkoutDate, checkinDate]))

  if (rows.length === 0) return 0

  const events = []
  for (const r of rows) {
    const start = r.start_date > checkinDate ? r.start_date : checkinDate
    const end = r.end_date < checkoutDate ? r.end_date : checkoutDate
    events.push([start, 1])
    events.push([end, -1])
  }
  // At a shared date, process an end (-1) before a start (+1): end_date is
  // exclusive, so a unit freed that day is available for a new stay that day.
  events.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1]))

  let concurrent = 0
  let max = 0
  for (const [, delta] of events) {
    concurrent += delta
    if (concurrent > max) max = concurrent
  }
  return max
}

export function getActiveRoom(roomId) {
  const room = db.prepare('SELECT * FROM rooms WHERE id = ? AND is_active = 1').get(roomId)
  if (!room) throw new NotFoundError('Room not found or inactive')
  return room
}

export function createBooking({ roomId, guestName, guestEmail, guestPhone, guestAddress, guestGovId, checkinDate, checkinTime, checkoutDate, guestsCount, notes }) {
  const room = getActiveRoom(roomId)

  if (maxConcurrentOverlap(roomId, checkinDate, checkoutDate) >= room.room_count) {
    throw new BookingConflictError(`All ${room.room_count} ${room.name}${room.room_count > 1 ? 's are' : ' is'} already booked for these dates`)
  }

  const nights = nightsBetween(checkinDate, checkoutDate)
  const amountTotal = nights * room.price_per_night

  const insertBooking = db.prepare(`
    INSERT INTO bookings
      (room_id, guest_name, guest_email, guest_phone, guest_address, guest_gov_id, checkin_date, checkin_time, checkout_date, guests_count, notes, amount_total)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  const insertBlock = db.prepare(`
    INSERT INTO blocked_dates (room_id, start_date, end_date, booking_id)
    VALUES (?, ?, ?, ?)
  `)

  db.exec('BEGIN')
  try {
    const result = insertBooking.run(
      roomId, guestName, guestEmail, guestPhone || null, guestAddress || null, guestGovId || null,
      checkinDate, checkinTime || null, checkoutDate, guestsCount, notes || null, amountTotal
    )
    const bookingId = Number(result.lastInsertRowid)
    insertBlock.run(roomId, checkinDate, checkoutDate, bookingId)
    db.exec('COMMIT')
    return db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId)
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
}

export function cancelBooking(bookingId) {
  const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId)
  if (!booking) throw new NotFoundError('Booking not found')

  db.exec('BEGIN')
  try {
    db.prepare(`UPDATE bookings SET status = 'cancelled', updated_at = datetime('now') WHERE id = ?`).run(bookingId)
    db.prepare('DELETE FROM blocked_dates WHERE booking_id = ?').run(bookingId)
    db.exec('COMMIT')
    return db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId)
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
}

export function checkInBooking(bookingId) {
  const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId)
  if (!booking) throw new NotFoundError('Booking not found')
  if (booking.status !== 'confirmed') {
    throw new BookingConflictError('Only confirmed bookings can be checked in')
  }
  if (booking.checkin_date > todayIST()) {
    throw new BookingConflictError(`This booking's check-in date is ${booking.checkin_date}, which hasn't arrived yet`)
  }
  if (!booking.checked_in_at) {
    db.prepare(`UPDATE bookings SET checked_in_at = datetime('now'), updated_at = datetime('now') WHERE id = ?`).run(bookingId)
  }
  return db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId)
}

export function checkOutBooking(bookingId) {
  const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId)
  if (!booking) throw new NotFoundError('Booking not found')
  if (booking.status !== 'confirmed') {
    throw new BookingConflictError('Only confirmed bookings can be checked out')
  }
  if (!booking.checked_in_at) {
    throw new BookingConflictError('This guest has not been checked in yet')
  }
  if (!booking.checked_out_at) {
    db.exec('BEGIN')
    try {
      db.prepare(`UPDATE bookings SET checked_out_at = datetime('now'), updated_at = datetime('now') WHERE id = ?`).run(bookingId)
      // Checking out releases the room immediately — including for the rest of
      // today — rather than holding it blocked until the originally-booked
      // checkout date, so an early or same-day departure can be rebooked right away.
      db.prepare('DELETE FROM blocked_dates WHERE booking_id = ?').run(bookingId)
      db.exec('COMMIT')
    } catch (err) {
      db.exec('ROLLBACK')
      throw err
    }
  }
  return db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId)
}

export function createManualBlock({ roomId, startDate, endDate, reason }) {
  const room = getActiveRoom(roomId)
  if (maxConcurrentOverlap(roomId, startDate, endDate) >= room.room_count) {
    throw new BookingConflictError(`All ${room.room_count} ${room.name}${room.room_count > 1 ? 's are' : ' is'} already booked or blocked for these dates`)
  }
  const result = db
    .prepare('INSERT INTO blocked_dates (room_id, start_date, end_date, reason) VALUES (?, ?, ?, ?)')
    .run(roomId, startDate, endDate, reason || null)
  return db.prepare('SELECT * FROM blocked_dates WHERE id = ?').get(Number(result.lastInsertRowid))
}

export function removeManualBlock(blockId) {
  const block = db.prepare('SELECT * FROM blocked_dates WHERE id = ?').get(blockId)
  if (!block) throw new NotFoundError('Block not found')
  if (block.booking_id) {
    throw new BookingConflictError('This block belongs to a booking — cancel the booking instead')
  }
  db.prepare('DELETE FROM blocked_dates WHERE id = ?').run(blockId)
}
