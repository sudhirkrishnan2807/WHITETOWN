import { Router } from 'express'
import { db } from '../../db.js'

export const adminRoomsRouter = Router()

const MAX_IMAGES = 6

function serializeRoom(room) {
  return {
    id: room.id,
    slug: room.slug,
    name: room.name,
    pricePerNight: room.price_per_night,
    roomCount: room.room_count,
    maxGuests: room.max_guests,
    beds: room.beds,
    description: room.description,
    features: JSON.parse(room.features || '[]'),
    images: JSON.parse(room.images || '[]'),
    isActive: Boolean(room.is_active),
  }
}

function slugify(name) {
  return name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

adminRoomsRouter.get('/', (req, res) => {
  const rooms = db.prepare('SELECT * FROM rooms ORDER BY id ASC').all()
  res.json(rooms.map(serializeRoom))
})

adminRoomsRouter.post('/', (req, res) => {
  const { name, pricePerNight, roomCount, maxGuests, beds, description, features, images } = req.body || {}
  if (!name || !pricePerNight) {
    return res.status(400).json({ error: 'name and pricePerNight are required' })
  }

  let slug = slugify(name)
  const exists = db.prepare('SELECT id FROM rooms WHERE slug = ?').get(slug)
  if (exists) slug = `${slug}-${Date.now()}`

  const result = db.prepare(`
    INSERT INTO rooms (slug, name, price_per_night, room_count, max_guests, beds, description, features, images, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `).run(
    slug, name, Number(pricePerNight), Math.max(1, Number(roomCount) || 1), Number(maxGuests) || 2, beds || null,
    description || null, JSON.stringify(features || []), JSON.stringify((images || []).slice(0, MAX_IMAGES))
  )

  const room = db.prepare('SELECT * FROM rooms WHERE id = ?').get(result.lastInsertRowid)
  res.status(201).json(serializeRoom(room))
})

adminRoomsRouter.put('/:id', (req, res) => {
  const room = db.prepare('SELECT * FROM rooms WHERE id = ?').get(req.params.id)
  if (!room) return res.status(404).json({ error: 'Room not found' })

  const { name, pricePerNight, roomCount, maxGuests, beds, description, features, images, isActive } = req.body || {}

  db.prepare(`
    UPDATE rooms SET
      name = ?, price_per_night = ?, room_count = ?, max_guests = ?, beds = ?,
      description = ?, features = ?, images = ?, is_active = ?
    WHERE id = ?
  `).run(
    name ?? room.name,
    pricePerNight != null ? Number(pricePerNight) : room.price_per_night,
    roomCount != null ? Math.max(1, Number(roomCount)) : room.room_count,
    maxGuests != null ? Number(maxGuests) : room.max_guests,
    beds ?? room.beds,
    description ?? room.description,
    features ? JSON.stringify(features) : room.features,
    images ? JSON.stringify(images.slice(0, MAX_IMAGES)) : room.images,
    isActive != null ? (isActive ? 1 : 0) : room.is_active,
    req.params.id
  )

  const updated = db.prepare('SELECT * FROM rooms WHERE id = ?').get(req.params.id)
  res.json(serializeRoom(updated))
})

adminRoomsRouter.patch('/:id/deactivate', (req, res) => {
  const room = db.prepare('SELECT * FROM rooms WHERE id = ?').get(req.params.id)
  if (!room) return res.status(404).json({ error: 'Room not found' })

  db.prepare('UPDATE rooms SET is_active = 0 WHERE id = ?').run(req.params.id)
  res.json(serializeRoom(db.prepare('SELECT * FROM rooms WHERE id = ?').get(req.params.id)))
})

adminRoomsRouter.patch('/:id/reactivate', (req, res) => {
  const room = db.prepare('SELECT * FROM rooms WHERE id = ?').get(req.params.id)
  if (!room) return res.status(404).json({ error: 'Room not found' })

  db.prepare('UPDATE rooms SET is_active = 1 WHERE id = ?').run(req.params.id)
  res.json(serializeRoom(db.prepare('SELECT * FROM rooms WHERE id = ?').get(req.params.id)))
})

adminRoomsRouter.delete('/:id', (req, res) => {
  const room = db.prepare('SELECT * FROM rooms WHERE id = ?').get(req.params.id)
  if (!room) return res.status(404).json({ error: 'Room not found' })

  const { bookingCount } = db.prepare('SELECT COUNT(*) AS bookingCount FROM bookings WHERE room_id = ?').get(req.params.id)
  if (bookingCount > 0) {
    return res.status(409).json({
      error: `This room has ${bookingCount} booking(s) on record and can't be permanently deleted (this protects its invoice/payment history). Keep it deactivated instead.`,
    })
  }

  db.prepare('DELETE FROM blocked_dates WHERE room_id = ?').run(req.params.id)
  db.prepare('DELETE FROM rooms WHERE id = ?').run(req.params.id)
  res.json({ ok: true })
})
