import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'
import bcrypt from 'bcryptjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dataDir = path.join(__dirname, 'data')
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })

const dbPath = path.join(dataDir, 'whitetown.db')
export const db = new DatabaseSync(dbPath)

db.exec('PRAGMA foreign_keys = ON')

const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8')
db.exec(schema)

function addColumnIfMissing(table, column, definition) {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all()
  if (columns.some(c => c.name === column)) return
  db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`)
  console.log(`[db] Migrated: added ${table}.${column}`)
}

addColumnIfMissing('bookings', 'guest_address', 'TEXT')
addColumnIfMissing('bookings', 'guest_gov_id', 'TEXT')
addColumnIfMissing('rooms', 'room_count', 'INTEGER NOT NULL DEFAULT 1')
addColumnIfMissing('rooms', 'images', "TEXT NOT NULL DEFAULT '[]'")
addColumnIfMissing('bookings', 'checked_in_at', 'TEXT')
addColumnIfMissing('bookings', 'checked_out_at', 'TEXT')
addColumnIfMissing('bookings', 'checkin_time', 'TEXT')

function backfillImagesFromImageUrl() {
  const rows = db.prepare(`
    SELECT id, image_url FROM rooms
    WHERE image_url IS NOT NULL AND (images IS NULL OR images = '[]')
  `).all()
  for (const r of rows) {
    db.prepare('UPDATE rooms SET images = ? WHERE id = ?').run(JSON.stringify([r.image_url]), r.id)
  }
  if (rows.length) console.log(`[db] Migrated ${rows.length} room(s): image_url -> images[]`)
}

backfillImagesFromImageUrl()

function releaseStaleCheckedOutBlocks() {
  const result = db.prepare(`
    DELETE FROM blocked_dates
    WHERE booking_id IN (SELECT id FROM bookings WHERE checked_out_at IS NOT NULL)
  `).run()
  if (result.changes) console.log(`[db] Released ${result.changes} stale block(s) for already-checked-out bookings`)
}

releaseStaleCheckedOutBlocks()

function seedRoomsIfEmpty() {
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM rooms').get()
  if (count > 0) return

  const insert = db.prepare(`
    INSERT INTO rooms (slug, name, price_per_night, max_guests, beds, description, features, image_url, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
  `)

  insert.run(
    'couple',
    'The Couple Room',
    2000,
    2,
    '1 Bed',
    'A cosy, comfortable room for two — whitewashed walls, terracotta floors and natural light. Perfect for couples or solo travellers wanting a peaceful retreat in the heart of White Town.',
    JSON.stringify(['1 Double Bed', 'Private Bath', 'AC + Fan', 'Free WiFi', 'Breakfast Included']),
    'room1.JPG'
  )

  insert.run(
    'family',
    'The Family Room',
    2500,
    5,
    '2 Beds',
    'Our spacious family room with two beds — plenty of room for the whole family or a group of friends. A comfortable, welcoming space with everything you need to feel right at home.',
    JSON.stringify(['2 Beds', 'Fits up to 5 Guests', 'Private Bath', 'AC + Fan', 'Free WiFi', 'Breakfast Included']),
    'room2.JPG'
  )

  console.log('[db] Seeded default rooms (couple, family)')
}

function seedAdminIfEmpty() {
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM admin_users').get()
  if (count > 0) return

  const email = process.env.ADMIN_EMAIL
  const password = process.env.ADMIN_PASSWORD
  if (!email || !password) {
    console.warn('[db] No admin_users found and ADMIN_EMAIL/ADMIN_PASSWORD not set in .env — admin login will not work until you set them and restart the server.')
    return
  }

  const passwordHash = bcrypt.hashSync(password, 10)
  db.prepare('INSERT INTO admin_users (email, password_hash) VALUES (?, ?)').run(email, passwordHash)
  console.log(`[db] Seeded admin user: ${email}`)
}

seedRoomsIfEmpty()
seedAdminIfEmpty()
