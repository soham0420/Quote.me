const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const db = require('../database/db')
const authMiddleware = require('../middleware/authMiddleware')

const router = express.Router()

function createToken(user) {
  return jwt.sign(
    { sub: String(user.id) },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )
}

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      name.trim().length > 100 ||
      typeof email !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof password !== 'string' ||
      password.length < 8 ||
      Buffer.byteLength(password, 'utf8') > 72
    ) {
      return res.status(400).json({
        message: 'Enter a valid name, email and password of at least 8 characters.'
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const existing = await db.query(
      'SELECT id FROM users WHERE LOWER(email) = $1',
      [normalizedEmail]
    )

    if (existing.rows.length > 0) {
      return res.status(409).json({
        message: 'An account with this email already exists.'
      })
    }

    const passwordHash = await bcrypt.hash(password, 12)

    const result = await db.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email`,
      [name.trim(), normalizedEmail, passwordHash]
    )

    const user = result.rows[0]

    res.status(201).json({
      message: 'Account created successfully.',
      token: createToken(user),
      user
    })
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        message: 'An account with this email already exists.'
      })
    }

    console.error('Registration error:', error)

    res.status(500).json({
      message: 'Unable to create your account.'
    })
  }
})

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: 'Email and password are required.'
      })
    }

    const result = await db.query(
      'SELECT * FROM users WHERE LOWER(email) = $1',
      [email.trim().toLowerCase()]
    )

    const user = result.rows[0]

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({
        message: 'Incorrect email or password.'
      })
    }

    res.json({
      message: 'Login successful.',
      token: createToken(user),
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    })
  } catch (error) {
    console.error('Login error:', error)

    res.status(500).json({
      message: 'Unable to log in.'
    })
  }
})

// Restore logged-in user
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, name, email FROM users WHERE id = $1',
      [req.user.id]
    )

    if (!result.rows.length) {
      return res.status(401).json({
        message: 'User account not found.'
      })
    }

    res.json({ user: result.rows[0] })
  } catch (error) {
    res.status(500).json({
      message: 'Unable to retrieve account.'
    })
  }
})

module.exports = router