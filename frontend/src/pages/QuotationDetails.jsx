
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import { ArrowLeft, Printer, Pencil, Trash2 } from 'lucide-react'
const API_URL = import.meta.env.VITE_API_URL

function formatMoney(paise) {
  return `₹${(Number(paise || 0) / 100).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function QuotationDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [quotation, setQuotation] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const fetchQuotation = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/api/quotations/${id}`
        )
        setQuotation(response.data)
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load quotation.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchQuotation()
  }, [id])

  // Delete quotation
  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete quotation ${quotation.quotation_number}?`
    )

    if (!confirmed) return

    try {
      setDeleting(true)

      await axios.delete(
        `${API_URL}/api/quotations/${id}`
      )

      alert('Quotation deleted successfully!')
      navigate('/quotations')

    } catch (err) {
      alert(
        err.response?.data?.message || 'Unable to delete quotation.'
      )
      setDeleting(false)
    }
  }

  if (loading) {
    return <div className="p-10 text-center">Loading quotation...</div>
  }

  if (error || !quotation) {
    return (
      <div className="p-10">
        <p className="mb-4 text-red-600">
          {error || 'Quotation not found.'}
        </p>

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
    <div className="min-h-screen bg-slate-50 p-6 md:p-10 print:bg-white print:p-0">
      <div className="mx-auto max-w-5xl">

        {/* Navigation and action buttons */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 print:hidden">

          <button
            onClick={() => navigate('/quotations')}
            className="flex items-center gap-2 text-slate-600 hover:text-blue-600"
          >
            <ArrowLeft size={18} />
            Back to quotations
          </button>

          <div className="flex flex-wrap gap-3">

            <button
              onClick={() => navigate(`/quotations/${id}/edit`)}
              className="flex items-center gap-2 rounded-lg border border-blue-600 px-5 py-3 text-blue-600 hover:bg-blue-50"
            >
              <Pencil size={18} />
              Edit Quotation
            </button>

            <button
              onClick={handleDelete}
              disabled={deleting}
              className="flex items-center gap-2 rounded-lg border border-red-600 px-5 py-3 text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              <Trash2 size={18} />
              {deleting ? 'Deleting...' : 'Delete Quotation'}
            </button>

            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
            >
              <Printer size={18} />
              Print quotation
            </button>

          </div>
        </div>

        {/* Main quotation document */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm md:p-10 print:border-0 print:p-0 print:shadow-none">

          {/* Header */}
          <div className="mb-6 flex flex-wrap justify-between gap-4 border-b pb-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">
                QUOTATION
              </h1>

              <p className="mt-2 text-slate-500">
                Quotation #{quotation.quotation_number}
              </p>
            </div>

            <div className="text-left md:text-right">
              <p className="font-semibold text-slate-800">Quote.me</p>
              <p className="text-sm text-slate-500">Quotation Builder</p>

              <span className="mt-2 inline-block rounded-full bg-slate-100 px-3 py-1 text-sm">
                {quotation.status}
              </span>
            </div>
          </div>

          {/* Customer and quotation details */}
          <div className="mb-6 grid gap-6 md:grid-cols-2">
            <div>
              <h2 className="mb-2 font-semibold text-slate-800">
                Quotation For
              </h2>

              <p className="font-medium">{quotation.customer_name}</p>
              <p className="text-slate-600">{quotation.customer_email}</p>
              <p className="text-slate-600">{quotation.customer_phone}</p>

              <p className="whitespace-pre-wrap text-slate-600">
                {quotation.customer_address}
              </p>
            </div>

            <div className="md:text-right">
              <h2 className="mb-2 font-semibold text-slate-800">
                Quotation Details
              </h2>

              <p className="text-slate-600">
                <span className="font-medium text-slate-800">Number: </span>
                {quotation.quotation_number}
              </p>

              <p className="text-slate-600">
                <span className="font-medium text-slate-800">Date: </span>
                {quotation.quotation_date}
              </p>
            </div>
          </div>

          {/* Items table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-y bg-slate-50 text-sm text-slate-600">
                  <th className="p-3">Description</th>
                  <th className="p-3 text-right">Quantity</th>
                  <th className="p-3 text-right">Unit Price</th>
                  <th className="p-3 text-right">Amount</th>
                </tr>
              </thead>

              <tbody>
                {(quotation.items || []).map((item) => (
                  <tr key={item.id} className="border-b">
                    <td className="p-3">{item.description}</td>
                    <td className="p-3 text-right">{item.quantity}</td>

                    <td className="p-3 text-right">
                      {formatMoney(item.unit_price_paise)}
                    </td>

                    <td className="p-3 text-right font-medium">
                      {formatMoney(item.amount_paise)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="ml-auto mt-6 max-w-sm space-y-3">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatMoney(quotation.subtotal_paise)}</span>
            </div>

            <div className="flex justify-between text-slate-600">
              <span>Tax ({quotation.tax_rate}%)</span>
              <span>{formatMoney(quotation.tax_amount_paise)}</span>
            </div>

            <div className="flex justify-between border-t pt-3 text-lg font-bold">
              <span>Grand Total</span>
              <span>{formatMoney(quotation.grand_total_paise)}</span>
            </div>
          </div>

          {/* Validity, terms and signature */}
          <div className="mt-6 border-t border-slate-200 pt-4">

            <div className="mb-3">
              <h3 className="mb-1 font-semibold text-slate-800">
                Quotation Validity
              </h3>

              <p className="text-sm text-slate-600">
                This quotation is valid for 15 days from the date of issue.
              </p>
            </div>

            <div className="mb-4">
              <h3 className="mb-2 font-semibold text-slate-800">
                Terms and Conditions
              </h3>

              <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">
                <li>Prices are based on the items and quantities listed above.</li>
                <li>Any additional work or changes may be quoted separately.</li>
                <li>Work will begin after quotation approval.</li>
              </ul>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="mb-1 text-sm font-semibold text-slate-800">
                  Thank you for your business!
                </p>

                <p className="text-sm text-slate-500">
                  We appreciate the opportunity to work with you.
                </p>
              </div>

              <div className="w-56 text-center">
                <div className="mb-2 h-10 border-b border-slate-400"></div>

                <p className="text-sm font-medium text-slate-700">
                  Authorized Signature
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}

export default QuotationDetails
