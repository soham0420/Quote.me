require('dotenv').config()
const express = require('express')
const cors = require('cors')

const app = express()
const PORT = process.env.PORT || 5000

const db = require('./database/db')
const authRoutes = require('./routes/authRoutes')
const quotationRoutes = require('./routes/quotationRoutes')
const authMiddleware = require('./middleware/authMiddleware')

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is missing.')
}

const allowedOrigins = [
  'http://localhost:5173',
  process.env.FRONTEND_URL
].filter(Boolean)

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true)
    }

    callback(new Error('Origin not allowed by CORS.'))
  }
}))

app.use(express.json({ limit: '100kb' }))

app.get('/', (req, res) => {
  res.send('Quote.me API is running!')
})

app.use('/api/auth', authRoutes)
app.use('/api/quotations', authMiddleware, quotationRoutes)

async function startServer() {
  try {
    await db.query('SELECT 1')
    console.log('Neon PostgreSQL connected successfully.')

    app.listen(PORT, () => {
      console.log(`Quote.me API running on port ${PORT}`)
    })
  } catch (error) {
    console.error('Database connection failed:', error)
    process.exit(1)
  }
}

startServer()