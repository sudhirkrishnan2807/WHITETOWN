import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { db } from '../../db.js'
import { requireAuth } from '../../middleware/auth.js'

export const adminAuthRouter = Router()

adminAuthRouter.post('/login', (req, res) => {
  const { email, password } = req.body || {}
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' })
  }

  const admin = db.prepare('SELECT * FROM admin_users WHERE email = ?').get(email)
  if (!admin || !bcrypt.compareSync(password, admin.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password' })
  }

  const token = jwt.sign({ id: admin.id, email: admin.email }, process.env.JWT_SECRET, { expiresIn: '7d' })
  res.json({ token, admin: { id: admin.id, email: admin.email } })
})

adminAuthRouter.get('/me', requireAuth, (req, res) => {
  res.json({ admin: req.admin })
})
