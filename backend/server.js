
const express = require('express')
const cors = require('cors')

const app = express()
const PORT = process.env.PORT || 5000

// Import database
require('./database/db')

// Allow local and deployed frontend
const allowedOrigins = [
  'http://localhost:5173',
  process.env.FRONTEND_URL
].filter(Boolean)

// Middleware
app.use(cors({
  origin: allowedOrigins
}))

app.use(express.json({ limit: '100kb' }))

// Routes
const quotationRoutes = require('./routes/quotationRoutes')

app.get('/', (req, res) => {
  res.send('Quote.me API is running!')
})

app.use('/api/quotations', quotationRoutes)

// Start server
app.listen(PORT, () => {
  console.log(`Quote.me API running on port ${PORT}`)
})
