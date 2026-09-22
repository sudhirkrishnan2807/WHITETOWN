import express from 'express'
import cors from 'cors'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import fs from 'node:fs'
import './db.js'
import { roomsRouter } from './routes/rooms.js'
import { bookingsRouter } from './routes/bookings.js'
import { adminAuthRouter } from './routes/admin/auth.js'
import { adminRoomsRouter } from './routes/admin/rooms.js'
import { adminBookingsRouter } from './routes/admin/bookings.js'
import { adminCalendarRouter } from './routes/admin/calendar.js'
import { adminBlockedDatesRouter } from './routes/admin/blockedDates.js'
import { uploadRouter } from './routes/admin/upload.js'
import { adminDashboardRouter } from './routes/admin/dashboard.js'
import { requireAuth } from './middleware/auth.js'

if (!process.env.JWT_SECRET) {
  console.error('[server] JWT_SECRET is not set in .env — refusing to start. Copy server/.env.example to server/.env and set JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD.')
  process.exit(1)
}

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()

app.use(cors())
app.use(express.json())

app.use('/api/rooms', roomsRouter)
app.use('/api/bookings', bookingsRouter)
app.use('/api/admin/auth', adminAuthRouter)
app.use('/api/admin/rooms', requireAuth, adminRoomsRouter)
app.use('/api/admin/bookings', requireAuth, adminBookingsRouter)
app.use('/api/admin/calendar', requireAuth, adminCalendarRouter)
app.use('/api/admin/blocked-dates', requireAuth, adminBlockedDatesRouter)
app.use('/api/admin/upload', requireAuth, uploadRouter)
app.use('/api/admin/dashboard', requireAuth, adminDashboardRouter)

const uploadsDir = path.join(__dirname, 'uploads')
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })
app.use('/uploads', express.static(uploadsDir))

const distDir = path.join(__dirname, '..', 'dist')
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir))
  app.get(/^(?!\/api\/|\/uploads\/).*/, (req, res) => {
    res.sendFile(path.join(distDir, 'index.html'))
  })
}

const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`[server] White Town Homestay API running on http://localhost:${PORT}`)
})
