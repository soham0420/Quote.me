import axios from 'axios'
import { useState } from 'react'
import { ArrowLeft, Plus, Save, Printer } from 'lucide-react'
import QuotationItem from '../components/QuotationItem'
const API_URL = import.meta.env.VITE_API_URL

function CreateQuotation() {
  const [customer, setCustomer] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
  })
  const [saving, setSaving] = useState(false)
  const [items, setItems] = useState([
    {
      description: '',
      quantity: '1',
      unitPrice: '0',
    },
  ])

  const [taxRate, setTaxRate] = useState('18')

  const subtotal = items.reduce((total, item) => {
    return total +
      (Number(item.quantity) || 0) *
      (Number(item.unitPrice) || 0)
  }, 0)

  const taxAmount = subtotal * (Number(taxRate) || 0) / 100
  const grandTotal = subtotal + taxAmount

  const updateCustomer = (field, value) => {
    setCustomer((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const updateItem = (index, updatedItem) => {
    setItems((prev) =>
      prev.map((item, i) => i === index ? updatedItem : item)
    )
  }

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

  const removeItem = (index) => {
    setItems((prev) => prev.filter((_, i) => i !== index))
  }

  const formatCurrency = (value) =>
    `₹${value.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`

  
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
    items.some((item) =>
      !item.description.trim() ||
      !Number.isInteger(Number(item.quantity)) ||
      Number(item.quantity) <= 0 ||
      !Number.isFinite(Number(item.unitPrice)) ||
      Number(item.unitPrice) < 0 ||
      !Number.isSafeInteger(Math.round(Number(item.unitPrice) * 100))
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
    const response = await axios.post(
      `${API_URL}/api/quotations`,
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

    alert(
      `Quotation saved successfully!\nQuotation Number: ${response.data.quotationNumber}`
    )

  } catch (error) {
    console.error('Save error:', error)

    alert(
      error.response?.data?.message ||
      'Unable to save quotation. Please try again.'
    )

  } finally {
    setSaving(false)
  }
}


  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">

      {/* Header */}
      <div className="max-w-6xl mx-auto">

        <button
          type="button"
          onClick={() => window.history.back()}
          className="flex items-center gap-2 text-slate-500 mb-6 hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back
        </button>

        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Create Quotation
            </h1>
            <p className="text-slate-500 mt-2">
              Create a professional quotation for your customer.
            </p>
          </div>

          <span className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm">
            New Draft
          </span>
        </div>

        <form onSubmit={handleSave}>

          {/* Customer Details */}
          <section className="bg-white rounded-2xl p-6 border border-slate-200 mb-6">

            <h2 className="text-lg font-semibold mb-6">
              Customer Information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              <Input
                label="Customer Name *"
                placeholder="Enter customer name"
                value={customer.name}
                onChange={(v) => updateCustomer('name', v)}
                required
              />

              <Input
                label="Email Address *"
                type="email"
                placeholder="customer@example.com"
                value={customer.email}
                onChange={(v) => updateCustomer('email', v)}
                required
              />

              <Input
                label="Phone Number"
                placeholder="Enter phone number"
                value={customer.phone}
                onChange={(v) => updateCustomer('phone', v)}
              />

              <Input
                label="Address"
                placeholder="Enter customer address"
                value={customer.address}
                onChange={(v) => updateCustomer('address', v)}
              />

            </div>
          </section>

          {/* Items */}
          <section className="bg-white rounded-2xl p-6 border border-slate-200 mb-6">

            <div className="flex justify-between items-center mb-5">
              <div>
                <h2 className="text-lg font-semibold">
                  Quotation Items
                </h2>
                <p className="text-sm text-slate-500">
                  Add products or services.
                </p>
              </div>

              <button
                type="button"
                onClick={addItem}
                className="bg-blue-50 text-blue-600 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-100"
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
          <section className="bg-white rounded-2xl p-6 border border-slate-200 mb-6">

            <div className="max-w-md ml-auto space-y-4">

              <div className="flex justify-between">
                <span className="text-slate-500">Subtotal</span>
                <strong>{formatCurrency(subtotal)}</strong>
              </div>

              <div className="flex justify-between items-center">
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
                  className="w-24 border rounded-lg p-2 text-right"
                />
              </div>

              <div className="flex justify-between">
                <span className="text-slate-500">Tax Amount</span>
                <strong>{formatCurrency(taxAmount)}</strong>
              </div>

              <div className="border-t pt-4 flex justify-between items-center">
                <span className="font-bold text-lg">Grand Total</span>
                <strong className="text-2xl text-blue-600">
                  {formatCurrency(grandTotal)}
                </strong>
              </div>

            </div>
          </section>

          {/* Actions */}
          <div className="flex flex-wrap justify-end gap-3">

            <button
              type="button"
              onClick={() => window.print()}
              className="border border-slate-300 bg-white px-5 py-3 rounded-xl flex items-center gap-2"
            >
              <Printer size={18} />
              Print Preview
            </button>

            <button
              type="submit"
              disabled={saving}
              className="bg-blue-600 text-white px-6 py-3 rounded-xl flex items-center gap-2 hover:bg-blue-700 disabled:opacity-50"
            >
              <Save size={18} />
              {saving ? 'Saving...' : 'Save Quotation'}
            </button>

          </div>

        </form>
      </div>
    </div>
  )
}

function Input({ label, placeholder, value, onChange, type = 'text', required = false }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-600 mb-2">
        {label}
      </label>

      <input
        type={type}
        placeholder={placeholder}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-slate-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  )
}

export default CreateQuotation
