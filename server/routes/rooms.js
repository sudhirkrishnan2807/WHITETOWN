import { Router } from 'express'
import { db } from '../db.js'

export const roomsRouter = Router()

function serializeRoom(room) {
  return {
    id: room.id,
    slug: room.slug,
    name: room.name,
    pricePerNight: room.price_per_night,
    maxGuests: room.max_guests,
    beds: room.beds,
    description: room.description,
    features: JSON.parse(room.features || '[]'),
    images: JSON.parse(room.images || '[]'),
  }
}

roomsRouter.get('/', (req, res) => {
  const rooms = db.prepare('SELECT * FROM rooms WHERE is_active = 1 ORDER BY id ASC').all()
  res.json(rooms.map(serializeRoom))
})
