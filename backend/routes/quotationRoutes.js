
const express = require('express')
const router = express.Router()
const db = require('../database/db')

// GET all quotations
router.get('/', (req, res) => {
  try {
    const quotations = db.prepare(`
      SELECT * FROM quotations
      ORDER BY id DESC
    `).all()

    res.json(quotations)
  } catch (error) {
    res.status(500).json({
      message: 'Failed to retrieve quotations'
    })
  }
})

// GET quotation by ID, including its items
router.get('/:id', (req, res) => {
  try {
    const quotation = db.prepare(`
      SELECT * FROM quotations WHERE id = ?
    `).get(req.params.id)

    if (!quotation) {
      return res.status(404).json({
        message: 'Quotation not found'
      })
    }

    const items = db.prepare(`
      SELECT * FROM quotation_items
      WHERE quotation_id = ?
    `).all(quotation.id)

    res.json({ ...quotation, items })
  } catch (error) {
    res.status(500).json({
      message: 'Failed to retrieve quotation'
    })
  }
})

// CREATE quotation
router.post('/', (req, res) => {
  try {
    const {
      customer,
      items,
      taxRate
    } = req.body

    // Validate customer
    if (
      !customer ||
      typeof customer.name !== 'string' ||
      !customer.name.trim() ||
      typeof customer.email !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())
    ) {
      return res.status(400).json({
        message: 'Valid customer name and email are required.'
      })
    }

    if (
      !Array.isArray(items) ||
      items.length === 0 ||
      items.length > 100
    ) {
      return res.status(400).json({
        message: 'Add between 1 and 100 quotation items.'
      })
    }

    if (
      typeof taxRate !== 'number' ||
      !Number.isFinite(taxRate) ||
      taxRate < 0 ||
      taxRate > 100
    ) {
      return res.status(400).json({
        message: 'Tax rate must be between 0 and 100.'
      })
    }

    // Validate and calculate each item on the server
    const processedItems = []

    for (const item of items) {
      if (
        typeof item.description !== 'string' ||
        !item.description.trim() ||
        item.description.length > 200 ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1 ||
        !Number.isSafeInteger(item.unitPricePaise) ||
        item.unitPricePaise < 0
      ) {
        return res.status(400).json({
          message: 'Invalid quotation item details.'
        })
      }

      const amountPaise =
        item.quantity * item.unitPricePaise

      if (!Number.isSafeInteger(amountPaise)) {
        return res.status(400).json({
          message: 'Item amount is too large.'
        })
      }

      processedItems.push({
        description: item.description.trim(),
        quantity: item.quantity,
        unitPricePaise: item.unitPricePaise,
        amountPaise
      })
    }

    const subtotalPaise = processedItems.reduce(
      (total, item) => total + item.amountPaise,
      0
    )

    if (!Number.isSafeInteger(subtotalPaise)) {
      return res.status(400).json({
        message: 'Quotation total is too large.'
      })
    }

    const taxAmountPaise = Math.round(
      subtotalPaise * taxRate / 100
    )

    const grandTotalPaise =
      subtotalPaise + taxAmountPaise

    if (!Number.isSafeInteger(grandTotalPaise)) {
      return res.status(400).json({
        message: 'Grand total is too large.'
      })
    }

    // Save quotation and its items atomically
    const createQuotation = db.transaction(() => {

      const count = db.prepare(`
        SELECT COUNT(*) AS total FROM quotations
      `).get().total

      const quotationNumber =
        `QT-${String(count + 1).padStart(3, '0')}`

      const result = db.prepare(`
        INSERT INTO quotations (
          quotation_number,
          customer_name,
          customer_email,
          customer_phone,
          customer_address,
          quotation_date,
          subtotal_paise,
          tax_rate,
          tax_amount_paise,
          grand_total_paise
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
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
      )

      const insertItem = db.prepare(`
        INSERT INTO quotation_items (
          quotation_id,
          description,
          quantity,
          unit_price_paise,
          amount_paise
        )
        VALUES (?, ?, ?, ?, ?)
      `)

      for (const item of processedItems) {
        insertItem.run(
          result.lastInsertRowid,
          item.description,
          item.quantity,
          item.unitPricePaise,
          item.amountPaise
        )
      }

      return {
        id: result.lastInsertRowid,
        quotationNumber
      }
    })

    const saved = createQuotation()

    res.status(201).json({
      message: 'Quotation created successfully.',
      ...saved,
      subtotalPaise,
      taxAmountPaise,
      grandTotalPaise
    })

  } catch (error) {
    console.error('Quotation creation error:', error)

    res.status(500).json({
      message: 'Failed to create quotation.'
    })
  }
})

// UPDATE an existing quotation
router.put('/:id', (req, res) => {
  try {
    const quotationId = Number(req.params.id)

    if (!Number.isSafeInteger(quotationId) || quotationId < 1) {
      return res.status(400).json({
        message: 'Invalid quotation ID.'
      })
    }

    const existingQuotation = db.prepare(`
      SELECT * FROM quotations WHERE id = ?
    `).get(quotationId)

    if (!existingQuotation) {
      return res.status(404).json({
        message: 'Quotation not found.'
      })
    }

    const { customer, items, taxRate } = req.body

    // Validate customer details
    if (
      !customer ||
      typeof customer.name !== 'string' ||
      !customer.name.trim() ||
      typeof customer.email !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())
    ) {
      return res.status(400).json({
        message: 'Valid customer name and email are required.'
      })
    }

    // Validate quotation items
    if (
      !Array.isArray(items) ||
      items.length === 0 ||
      items.length > 100
    ) {
      return res.status(400).json({
        message: 'Add between 1 and 100 quotation items.'
      })
    }

    // Validate tax rate
    if (
      typeof taxRate !== 'number' ||
      !Number.isFinite(taxRate) ||
      taxRate < 0 ||
      taxRate > 100
    ) {
      return res.status(400).json({
        message: 'Tax rate must be between 0 and 100.'
      })
    }

    // Validate and calculate items
    const processedItems = []

    for (const item of items) {
      if (
        typeof item.description !== 'string' ||
        !item.description.trim() ||
        item.description.length > 200 ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1 ||
        !Number.isSafeInteger(item.unitPricePaise) ||
        item.unitPricePaise < 0
      ) {
        return res.status(400).json({
          message: 'Invalid quotation item details.'
        })
      }

      const amountPaise =
        item.quantity * item.unitPricePaise

      if (!Number.isSafeInteger(amountPaise)) {
        return res.status(400).json({
          message: 'Item amount is too large.'
        })
      }

      processedItems.push({
        description: item.description.trim(),
        quantity: item.quantity,
        unitPricePaise: item.unitPricePaise,
        amountPaise
      })
    }

    // Calculate totals
    const subtotalPaise = processedItems.reduce(
      (total, item) => total + item.amountPaise,
      0
    )

    if (!Number.isSafeInteger(subtotalPaise)) {
      return res.status(400).json({
        message: 'Quotation total is too large.'
      })
    }

    const taxAmountPaise = Math.round(
      subtotalPaise * taxRate / 100
    )

    const grandTotalPaise =
      subtotalPaise + taxAmountPaise

    if (!Number.isSafeInteger(grandTotalPaise)) {
      return res.status(400).json({
        message: 'Grand total is too large.'
      })
    }

    // Update quotation and replace its items atomically
    const updateQuotation = db.transaction(() => {

      db.prepare(`
        UPDATE quotations
        SET
          customer_name = ?,
          customer_email = ?,
          customer_phone = ?,
          customer_address = ?,
          subtotal_paise = ?,
          tax_rate = ?,
          tax_amount_paise = ?,
          grand_total_paise = ?
        WHERE id = ?
      `).run(
        customer.name.trim(),
        customer.email.trim(),
        typeof customer.phone === 'string' ? customer.phone.trim() : '',
        typeof customer.address === 'string' ? customer.address.trim() : '',
        subtotalPaise,
        taxRate,
        taxAmountPaise,
        grandTotalPaise,
        quotationId
      )

      // Remove old items
      db.prepare(`
        DELETE FROM quotation_items
        WHERE quotation_id = ?
      `).run(quotationId)

      // Insert updated items
      const insertItem = db.prepare(`
        INSERT INTO quotation_items (
          quotation_id,
          description,
          quantity,
          unit_price_paise,
          amount_paise
        )
        VALUES (?, ?, ?, ?, ?)
      `)

      for (const item of processedItems) {
        insertItem.run(
          quotationId,
          item.description,
          item.quantity,
          item.unitPricePaise,
          item.amountPaise
        )
      }
    })

    updateQuotation()

    res.json({
      message: 'Quotation updated successfully.',
      id: quotationId,
      quotationNumber: existingQuotation.quotation_number,
      subtotalPaise,
      taxAmountPaise,
      grandTotalPaise
    })

  } catch (error) {
    console.error('Quotation update error:', error)

    res.status(500).json({
      message: 'Failed to update quotation.'
    })
  }
})

// DELETE an existing quotation
router.delete('/:id', (req, res) => {
  try {
    const quotationId = Number(req.params.id)

    // Validate quotation ID
    if (!Number.isSafeInteger(quotationId) || quotationId < 1) {
      return res.status(400).json({
        message: 'Invalid quotation ID.'
      })
    }

    // Check whether quotation exists
    const quotation = db.prepare(`
      SELECT * FROM quotations WHERE id = ?
    `).get(quotationId)

    if (!quotation) {
      return res.status(404).json({
        message: 'Quotation not found.'
      })
    }

    // Delete quotation and its items in one transaction
    const deleteQuotation = db.transaction(() => {
      db.prepare(`
        DELETE FROM quotation_items
        WHERE quotation_id = ?
      `).run(quotationId)

      db.prepare(`
        DELETE FROM quotations
        WHERE id = ?
      `).run(quotationId)
    })

    deleteQuotation()

    res.json({
      message: 'Quotation deleted successfully.',
      id: quotationId,
      quotationNumber: quotation.quotation_number
    })

  } catch (error) {
    console.error('Quotation deletion error:', error)

    res.status(500).json({
      message: 'Failed to delete quotation.'
    })
  }
})

module.exports = router
