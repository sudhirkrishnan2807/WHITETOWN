import { Router } from 'express'
import dayjs from 'dayjs'
import { db } from '../../db.js'
import { todayIST } from '../../utils/dateRange.js'

export const adminDashboardRouter = Router()

function buildBuckets(granularity) {
  const today = todayIST()

  if (granularity === 'week') {
    const weeks = 8
    const start = dayjs(today).subtract(weeks * 7 - 1, 'day')
    return Array.from({ length: weeks }, (_, i) => {
      const s = start.add(i * 7, 'day')
      const e = s.add(6, 'day')
      return { start: s.format('YYYY-MM-DD'), end: e.format('YYYY-MM-DD'), label: `${s.format('D MMM')}–${e.format('D MMM')}` }
    })
  }

  if (granularity === 'month') {
    const months = 6
    const startMonth = dayjs(today).startOf('month').subtract(months - 1, 'month')
    return Array.from({ length: months }, (_, i) => {
      const m = startMonth.add(i, 'month')
      return { start: m.startOf('month').format('YYYY-MM-DD'), end: m.endOf('month').format('YYYY-MM-DD'), label: m.format('MMM YY') }
    })
  }

  // day (default)
  const days = 14
  const start = dayjs(today).subtract(days - 1, 'day')
  return Array.from({ length: days }, (_, i) => {
    const d = start.add(i, 'day')
    return { start: d.format('YYYY-MM-DD'), end: d.format('YYYY-MM-DD'), label: d.format('D MMM') }
  })
}

adminDashboardRouter.get('/', (req, res) => {
  const today = todayIST()

  const { revenue } = db.prepare(`
    SELECT COALESCE(SUM(amount_total), 0) AS revenue
    FROM bookings
    WHERE payment_status = 'paid' AND date(paid_at) = ?
  `).get(today)

  const { totalUnits } = db.prepare(`
    SELECT COALESCE(SUM(room_count), 0) AS totalUnits FROM rooms WHERE is_active = 1
  `).get()

  const { filled } = db.prepare(`
    SELECT COUNT(*) AS filled
    FROM blocked_dates bd
    JOIN rooms r ON r.id = bd.room_id
    LEFT JOIN bookings b ON b.id = bd.booking_id
    WHERE r.is_active = 1 AND bd.start_date <= ? AND bd.end_date > ?
      AND (b.id IS NULL OR b.checked_out_at IS NULL)
  `).get(today, today)

  const { guestsToday } = db.prepare(`
    SELECT COALESCE(SUM(guests_count), 0) AS guestsToday
    FROM bookings
    WHERE status = 'confirmed' AND checkin_date <= ? AND checkout_date > ? AND checked_out_at IS NULL
  `).get(today, today)

  const { pendingCount, pendingAmount } = db.prepare(`
    SELECT COUNT(*) AS pendingCount, COALESCE(SUM(amount_total), 0) AS pendingAmount
    FROM bookings
    WHERE status = 'confirmed' AND payment_status = 'unpaid'
  `).get()

  res.json({
    date: today,
    todayRevenue: revenue,
    roomsTotal: totalUnits,
    roomsFilledToday: Math.min(filled, totalUnits),
    roomsAvailableToday: Math.max(0, totalUnits - filled),
    guestsStayingToday: guestsToday,
    pendingPayments: { count: pendingCount, amount: pendingAmount },
  })
})

adminDashboardRouter.get('/timeseries', (req, res) => {
  const granularity = ['day', 'week', 'month'].includes(req.query.granularity) ? req.query.granularity : 'day'
  const buckets = buildBuckets(granularity)
  const rangeStart = buckets[0].start
  const rangeEnd = buckets[buckets.length - 1].end
  const rangeEndExclusive = dayjs(rangeEnd).add(1, 'day').format('YYYY-MM-DD')

  const blockRows = db.prepare(`
    SELECT bd.start_date, bd.end_date
    FROM blocked_dates bd
    JOIN rooms r ON r.id = bd.room_id
    WHERE r.is_active = 1 AND bd.start_date < ? AND bd.end_date > ?
  `).all(rangeEndExclusive, rangeStart)

  const paidRows = db.prepare(`
    SELECT date(paid_at) AS paidDate, amount_total
    FROM bookings
    WHERE payment_status = 'paid' AND paid_at IS NOT NULL AND date(paid_at) >= ? AND date(paid_at) <= ?
  `).all(rangeStart, rangeEnd)

  const filledByDay = {}
  const revenueByDay = {}
  for (let d = dayjs(rangeStart); !d.isAfter(rangeEnd); d = d.add(1, 'day')) {
    const iso = d.format('YYYY-MM-DD')
    filledByDay[iso] = 0
    revenueByDay[iso] = 0
  }

  for (const row of blockRows) {
    const clippedStart = row.start_date > rangeStart ? row.start_date : rangeStart
    const clippedEnd = row.end_date < rangeEndExclusive ? row.end_date : rangeEndExclusive
    for (let d = dayjs(clippedStart); d.isBefore(clippedEnd); d = d.add(1, 'day')) {
      const iso = d.format('YYYY-MM-DD')
      if (iso in filledByDay) filledByDay[iso] += 1
    }
  }

  for (const row of paidRows) {
    if (row.paidDate in revenueByDay) revenueByDay[row.paidDate] += row.amount_total
  }

  const result = buckets.map(b => {
    let revenue = 0
    let roomsFilled = 0
    for (let d = dayjs(b.start); !d.isAfter(b.end); d = d.add(1, 'day')) {
      const iso = d.format('YYYY-MM-DD')
      revenue += revenueByDay[iso] || 0
      roomsFilled += filledByDay[iso] || 0
    }
    return { label: b.label, start: b.start, end: b.end, revenue, roomsFilled }
  })

  res.json({ granularity, buckets: result })
})
