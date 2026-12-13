
import axios from 'axios'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Save } from 'lucide-react'
import QuotationItem from '../components/QuotationItem'
const API_URL = import.meta.env.VITE_API_URL

function EditQuotation() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [customer, setCustomer] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
  })

  const [items, setItems] = useState([])
  const [taxRate, setTaxRate] = useState('18')
  const [quotationNumber, setQuotationNumber] = useState('')
  const [status, setStatus] = useState('Draft')

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Load existing quotation
  useEffect(() => {
    const fetchQuotation = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/api/quotations/${id}`
        )

        const quotation = response.data

        setCustomer({
          name: quotation.customer_name || '',
          email: quotation.customer_email || '',
          phone: quotation.customer_phone || '',
          address: quotation.customer_address || '',
        })

        setItems(
          (quotation.items || []).map((item) => ({
            description: item.description,
            quantity: String(item.quantity),
            unitPrice: (item.unit_price_paise / 100).toFixed(2),
          }))
        )

        setTaxRate(String(quotation.tax_rate))
        setQuotationNumber(quotation.quotation_number)
        setStatus(quotation.status)
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load quotation.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchQuotation()
  }, [id])

  // Calculate totals
  const subtotal = items.reduce((total, item) => {
    return total +
      (Number(item.quantity) || 0) *
      (Number(item.unitPrice) || 0)
  }, 0)

  const taxAmount = subtotal * (Number(taxRate) || 0) / 100
  const grandTotal = subtotal + taxAmount

  // Update customer information
  const updateCustomer = (field, value) => {
    setCustomer((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  // Update an item
  const updateItem = (index, updatedItem) => {
    setItems((prev) =>
      prev.map((item, i) => i === index ? updatedItem : item)
    )
  }

  // Add an item
  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        description: '',
        quantity: '1',
        unitPrice: '0',
      },
    ])
  }

  // Remove an item
  const removeItem = (index) => {
    setItems((prev) => prev.filter((_, i) => i !== index))
  }

  const formatCurrency = (value) =>
    `₹${value.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`

  // Save updated quotation
  const handleSave = async (e) => {
    e.preventDefault()

    if (!customer.name.trim()) {
      alert('Please enter the customer name.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) {
      alert('Please enter a valid email address.')
      return
    }

    if (
      items.length === 0 ||
      items.length > 100 ||
      items.some((item) =>
        !item.description.trim() ||
        item.description.trim().length > 200 ||
        !Number.isSafeInteger(Number(item.quantity)) ||
        Number(item.quantity) <= 0 ||
        !Number.isFinite(Number(item.unitPrice)) ||
        Number(item.unitPrice) < 0 ||
        !Number.isSafeInteger(
          Math.round(Number(item.unitPrice) * 100)
        )
      )
    ) {
      alert('Please check all quotation items.')
      return
    }

    const rate = Number(taxRate)

    if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
      alert('Tax rate must be between 0 and 100.')
      return
    }

    setSaving(true)

    try {
      await axios.put(
        `${API_URL}/api/quotations/${id}`,
        {
          customer,
          taxRate: rate,
          items: items.map((item) => ({
            description: item.description,
            quantity: Number(item.quantity),
            unitPricePaise: Math.round(
              Number(item.unitPrice) * 100
            ),
          })),
        }
      )

      alert('Quotation updated successfully!')

      navigate(`/quotations/${id}`)
    } catch (err) {
      console.error('Update error:', err)

      alert(
        err.response?.data?.message ||
        'Unable to update quotation. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="p-10 text-center text-slate-600">
        Loading quotation...
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-10">
        <p className="mb-4 text-red-600">{error}</p>
        <button
          onClick={() => navigate('/quotations')}
          className="text-blue-600"
        >
          Back to quotations
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-6xl">

        <button
          type="button"
          onClick={() => navigate(`/quotations/${id}`)}
          className="mb-6 flex items-center gap-2 text-slate-500 hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to quotation
        </button>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Edit Quotation
            </h1>
            <p className="mt-2 text-slate-500">
              Update quotation {quotationNumber}.
            </p>
          </div>

          <span className="rounded-full bg-blue-100 px-4 py-2 text-sm text-blue-700">
            {status}
          </span>
        </div>

        <form onSubmit={handleSave}>

          {/* Customer Information */}
          <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="mb-6 text-lg font-semibold">
              Customer Information
            </h2>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <Input
                label="Customer Name *"
                value={customer.name}
                onChange={(v) => updateCustomer('name', v)}
                required
              />

              <Input
                label="Email Address *"
                type="email"
                value={customer.email}
                onChange={(v) => updateCustomer('email', v)}
                required
              />

              <Input
                label="Phone Number"
                value={customer.phone}
                onChange={(v) => updateCustomer('phone', v)}
              />

              <Input
                label="Address"
                value={customer.address}
                onChange={(v) => updateCustomer('address', v)}
              />
            </div>
          </section>

          {/* Quotation Items */}
          <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">
                  Quotation Items
                </h2>
                <p className="text-sm text-slate-500">
                  Modify, add or remove items.
                </p>
              </div>

              <button
                type="button"
                onClick={addItem}
                className="flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2 text-blue-600 hover:bg-blue-100"
              >
                <Plus size={17} />
                Add Item
              </button>
            </div>

            {items.map((item, index) => (
              <QuotationItem
                key={index}
                item={item}
                index={index}
                onChange={updateItem}
                onRemove={removeItem}
              />
            ))}
          </section>

          {/* Tax and Total */}
          <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6">
            <div className="ml-auto max-w-md space-y-4">

              <div className="flex justify-between">
                <span className="text-slate-500">Subtotal</span>
                <strong>{formatCurrency(subtotal)}</strong>
              </div>

              <div className="flex items-center justify-between">
                <label htmlFor="taxRate" className="text-slate-500">
                  Tax (%)
                </label>

                <input
                  id="taxRate"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={taxRate}
                  onChange={(e) => setTaxRate(e.target.value)}
                  className="w-24 rounded-lg border p-2 text-right"
                />
              </div>

              <div className="flex justify-between">
                <span className="text-slate-500">Tax Amount</span>
                <strong>{formatCurrency(taxAmount)}</strong>
              </div>

              <div className="flex items-center justify-between border-t pt-4">
                <span className="text-lg font-bold">Grand Total</span>
                <strong className="text-2xl text-blue-600">
                  {formatCurrency(grandTotal)}
                </strong>
              </div>

            </div>
          </section>

          {/* Save Changes */}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate(`/quotations/${id}`)}
              className="rounded-xl border border-slate-300 bg-white px-5 py-3"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Save size={18} />
              {saving ? 'Updating...' : 'Save Changes'}
            </button>
          </div>

        </form>
      </div>
    </div>
  )
}

function Input({
  label,
  value,
  onChange,
  type = 'text',
  required = false,
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-600">
        {label}
      </label>

      <input
        type={type}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-slate-200 p-3 outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  )
}

export default EditQuotation