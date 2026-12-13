
const Database = require('better-sqlite3')
const path = require('path')

// Use Render's persistent disk in production.
// Use the local database file during development.
const dbPath = process.env.DATABASE_PATH ||
  path.join(__dirname, 'quoteflow.db')

const db = new Database(dbPath)

// Enable foreign key constraints
db.pragma('foreign_keys = ON')

// Improve database performance
db.pragma('journal_mode = WAL')

// Create quotations table
db.exec(`
  CREATE TABLE IF NOT EXISTS quotations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quotation_number TEXT UNIQUE NOT NULL,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    customer_phone TEXT,
    customer_address TEXT,
    quotation_date TEXT NOT NULL,
    subtotal_paise INTEGER NOT NULL,
    tax_rate REAL NOT NULL,
    tax_amount_paise INTEGER NOT NULL,
    grand_total_paise INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'Draft',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )
`)

// Create quotation items table
db.exec(`
  CREATE TABLE IF NOT EXISTS quotation_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quotation_id INTEGER NOT NULL,
    description TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price_paise INTEGER NOT NULL,
    amount_paise INTEGER NOT NULL,

    FOREIGN KEY (quotation_id)
      REFERENCES quotations(id)
      ON DELETE CASCADE
  )
`)

console.log('SQLite database connected successfully.')

module.exports = db
