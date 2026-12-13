const express = require('express')
const router = express.Router()
const db = require('../database/db')

// Validate quotation ID
function validId(id) {
  return /^\d+$/.test(id) && BigInt(id) > 0n
}

// Validate customer, items and calculate totals
function validateQuotation(body) {
  const { customer, items, taxRate } = body

  if (
    !customer ||
    typeof customer.name !== 'string' ||
    !customer.name.trim() ||
    customer.name.trim().length > 100 ||
    typeof customer.email !== 'string' ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())
  ) {
    return { error: 'Valid customer name and email are required.' }
  }

  if (!Array.isArray(items) || items.length < 1 || items.length > 100) {
    return { error: 'Add between 1 and 100 quotation items.' }
  }

  if (
    typeof taxRate !== 'number' ||
    !Number.isFinite(taxRate) ||
    taxRate < 0 ||
    taxRate > 100
  ) {
    return { error: 'Tax rate must be between 0 and 100.' }
  }

  const processedItems = []

  for (const item of items) {
    if (
      !item ||
      typeof item.description !== 'string' ||
      !item.description.trim() ||
      item.description.trim().length > 200 ||
      !Number.isSafeInteger(item.quantity) ||
      item.quantity < 1 ||
      !Number.isSafeInteger(item.unitPricePaise) ||
      item.unitPricePaise < 0
    ) {
      return { error: 'Invalid quotation item details.' }
    }

    const amountPaise = item.quantity * item.unitPricePaise

    if (!Number.isSafeInteger(amountPaise)) {
      return { error: 'Item amount is too large.' }
    }

    processedItems.push({
      description: item.description.trim(),
      quantity: item.quantity,
      unitPricePaise: item.unitPricePaise,
      amountPaise
    })
  }

  const subtotalPaise = processedItems.reduce(
    (sum, item) => sum + item.amountPaise,
    0
  )

  const taxAmountPaise = Math.round(subtotalPaise * taxRate / 100)
  const grandTotalPaise = subtotalPaise + taxAmountPaise

  if (
    !Number.isSafeInteger(subtotalPaise) ||
    !Number.isSafeInteger(grandTotalPaise)
  ) {
    return { error: 'Quotation total is too large.' }
  }

  return {
    customer,
    processedItems,
    taxRate,
    subtotalPaise,
    taxAmountPaise,
    grandTotalPaise
  }
}

// GET all quotations belonging to logged-in user
router.get('/', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT * FROM quotations
       WHERE user_id = $1
       ORDER BY id DESC`,
      [req.user.id]
    )

    res.json(result.rows)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Failed to retrieve quotations.' })
  }
})

// GET one quotation belonging to logged-in user
router.get('/:id', async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid quotation ID.' })
  }

  try {
    const result = await db.query(
      `SELECT * FROM quotations
       WHERE id = $1 AND user_id = $2`,
      [req.params.id, req.user.id]
    )

    if (!result.rows.length) {
      return res.status(404).json({ message: 'Quotation not found.' })
    }

    const quotation = result.rows[0]

    const items = await db.query(
      `SELECT * FROM quotation_items
       WHERE quotation_id = $1
       ORDER BY id`,
      [quotation.id]
    )

    res.json({ ...quotation, items: items.rows })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Failed to retrieve quotation.' })
  }
})

// CREATE quotation
router.post('/', async (req, res) => {
  const data = validateQuotation(req.body)

  if (data.error) {
    return res.status(400).json({ message: data.error })
  }

  const client = await db.connect()

  try {
    await client.query('BEGIN')

    // Prevent simultaneous numbering conflicts for this user
    await client.query(
      'SELECT pg_advisory_xact_lock($1::bigint)',
      [req.user.id]
    )

    const numberResult = await client.query(
      `SELECT COALESCE(
         MAX(SUBSTRING(quotation_number FROM 4)::bigint), 0
       ) AS last_number
       FROM quotations
       WHERE user_id = $1
       AND quotation_number ~ '^QT-[0-9]+$'`,
      [req.user.id]
    )

    const nextNumber = Number(numberResult.rows[0].last_number) + 1
    const quotationNumber = `QT-${String(nextNumber).padStart(3, '0')}`

    const { customer, processedItems, taxRate,
      subtotalPaise, taxAmountPaise, grandTotalPaise } = data

    const result = await client.query(
      `INSERT INTO quotations (
        user_id, quotation_number, customer_name,
        customer_email, customer_phone, customer_address,
        quotation_date, subtotal_paise, tax_rate,
        tax_amount_paise, grand_total_paise
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
      RETURNING id`,
      [
        req.user.id,
        quotationNumber,
        customer.name.trim(),
        customer.email.trim(),
        typeof customer.phone === 'string' ? customer.phone.trim() : '',
        typeof customer.address === 'string' ? customer.address.trim() : '',
        new Date().toISOString().slice(0, 10),
        subtotalPaise,
        taxRate,
        taxAmountPaise,
        grandTotalPaise
      ]
    )

    const quotationId = result.rows[0].id

    for (const item of processedItems) {
      await client.query(
        `INSERT INTO quotation_items (
          quotation_id, description, quantity,
          unit_price_paise, amount_paise
        )
        VALUES ($1,$2,$3,$4,$5)`,
        [
          quotationId,
          item.description,
          item.quantity,
          item.unitPricePaise,
          item.amountPaise
        ]
      )
    }

    await client.query('COMMIT')

    res.status(201).json({
      message: 'Quotation created successfully.',
      id: quotationId,
      quotationNumber,
      subtotalPaise,
      taxAmountPaise,
      grandTotalPaise
    })
  } catch (error) {
    await client.query('ROLLBACK')
    console.error('Quotation creation error:', error)
    res.status(500).json({ message: 'Failed to create quotation.' })
  } finally {
    client.release()
  }
})

// UPDATE quotation
router.put('/:id', async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid quotation ID.' })
  }

  const data = validateQuotation(req.body)

  if (data.error) {
    return res.status(400).json({ message: data.error })
  }

  const client = await db.connect()

  try {
    await client.query('BEGIN')

    const existing = await client.query(
      `SELECT * FROM quotations
       WHERE id = $1 AND user_id = $2
       FOR UPDATE`,
      [req.params.id, req.user.id]
    )

    if (!existing.rows.length) {
      await client.query('ROLLBACK')
      return res.status(404).json({ message: 'Quotation not found.' })
    }

    const { customer, processedItems, taxRate,
      subtotalPaise, taxAmountPaise, grandTotalPaise } = data

    await client.query(
      `UPDATE quotations SET
        customer_name = $1,
        customer_email = $2,
        customer_phone = $3,
        customer_address = $4,
        subtotal_paise = $5,
        tax_rate = $6,
        tax_amount_paise = $7,
        grand_total_paise = $8
       WHERE id = $9 AND user_id = $10`,
      [
        customer.name.trim(),
        customer.email.trim(),
        typeof customer.phone === 'string' ? customer.phone.trim() : '',
        typeof customer.address === 'string' ? customer.address.trim() : '',
        subtotalPaise,
        taxRate,
        taxAmountPaise,
        grandTotalPaise,
        req.params.id,
        req.user.id
      ]
    )

    await client.query(
      'DELETE FROM quotation_items WHERE quotation_id = $1',
      [req.params.id]
    )

    for (const item of processedItems) {
      await client.query(
        `INSERT INTO quotation_items (
          quotation_id, description, quantity,
          unit_price_paise, amount_paise
        )
        VALUES ($1,$2,$3,$4,$5)`,
        [
          req.params.id,
          item.description,
          item.quantity,
          item.unitPricePaise,
          item.amountPaise
        ]
      )
    }

    await client.query('COMMIT')

    res.json({
      message: 'Quotation updated successfully.',
      id: req.params.id,
      quotationNumber: existing.rows[0].quotation_number,
      subtotalPaise,
      taxAmountPaise,
      grandTotalPaise
    })
  } catch (error) {
    await client.query('ROLLBACK')
    console.error('Quotation update error:', error)
    res.status(500).json({ message: 'Failed to update quotation.' })
  } finally {
    client.release()
  }
})

// DELETE quotation belonging to logged-in user
router.delete('/:id', async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid quotation ID.' })
  }

  try {
    const result = await db.query(
      `DELETE FROM quotations
       WHERE id = $1 AND user_id = $2
       RETURNING id, quotation_number`,
      [req.params.id, req.user.id]
    )

    if (!result.rows.length) {
      return res.status(404).json({ message: 'Quotation not found.' })
    }

    res.json({
      message: 'Quotation deleted successfully.',
      id: result.rows[0].id,
      quotationNumber: result.rows[0].quotation_number
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Failed to delete quotation.' })
  }
})

module.exports = router