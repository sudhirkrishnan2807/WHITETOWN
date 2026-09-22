import { Router } from 'express'
import { createManualBlock, removeManualBlock, BookingConflictError, NotFoundError } from '../../services/bookingService.js'
import { isValidDateString } from '../../utils/dateRange.js'

export const adminBlockedDatesRouter = Router()

adminBlockedDatesRouter.post('/', (req, res) => {
  const { roomId, startDate, endDate, reason } = req.body || {}
  if (!roomId || !startDate || !endDate) {
    return res.status(400).json({ error: 'roomId, startDate, endDate are required' })
  }
  if (!isValidDateString(startDate) || !isValidDateString(endDate) || endDate <= startDate) {
    return res.status(400).json({ error: 'Invalid date range' })
  }

  try {
    const block = createManualBlock({ roomId: Number(roomId), startDate, endDate, reason })
    res.status(201).json(block)
  } catch (err) {
    if (err instanceof BookingConflictError) return res.status(409).json({ error: err.message })
    if (err instanceof NotFoundError) return res.status(404).json({ error: err.message })
    console.error('[POST /api/admin/blocked-dates]', err)
    res.status(500).json({ error: 'Something went wrong' })
  }
})

adminBlockedDatesRouter.delete('/:id', (req, res) => {
  try {
    removeManualBlock(Number(req.params.id))
    res.json({ ok: true })
  } catch (err) {
    if (err instanceof BookingConflictError) return res.status(409).json({ error: err.message })
    if (err instanceof NotFoundError) return res.status(404).json({ error: err.message })
    console.error('[DELETE /api/admin/blocked-dates]', err)
    res.status(500).json({ error: 'Something went wrong' })
  }
})
