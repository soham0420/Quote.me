
const express = require('express')
const cors = require('cors')

const app = express()
const PORT = 5000

// Import database
require('./database/db')

// Middleware
app.use(cors({
  origin: 'http://localhost:5173'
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
  console.log(`Quote.me API running at http://localhost:${PORT}`)
})
