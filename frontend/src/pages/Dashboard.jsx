
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
const API_URL = import.meta.env.VITE_API_URL
import {
  FileText,
  CheckCircle,
  Clock,
  IndianRupee,
  Plus,
  RefreshCw,
  Eye,
} from 'lucide-react'

function formatMoney(paise) {
  return `₹${(Number(paise || 0) / 100).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function Dashboard() {
  const [quotations, setQuotations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchQuotations = async () => {
    try {
      setError('')
      const response = await axios.get(`${API_URL}/api/quotations`)
      setQuotations(response.data)
    } catch (err) {
      setError('Unable to load dashboard data. Please check the backend.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchQuotations()
  }, [])

  const totalQuotations = quotations.length

  const acceptedQuotations = quotations.filter(
    (q) => q.status === 'Accepted'
  ).length

  const draftQuotations = quotations.filter(
    (q) => q.status === 'Draft'
  ).length

  const totalValue = quotations.reduce(
    (sum, q) => sum + Number(q.grand_total_paise || 0),
    0
  )

  const recentQuotations = quotations.slice(0, 5)

  const stats = [
    {
      title: 'Total Quotations',
      value: totalQuotations,
      icon: FileText,
      color: 'bg-blue-100 text-blue-600',
    },
    {
      title: 'Accepted',
      value: acceptedQuotations,
      icon: CheckCircle,
      color: 'bg-green-100 text-green-600',
    },
    {
      title: 'Drafts',
      value: draftQuotations,
      icon: Clock,
      color: 'bg-orange-100 text-orange-600',
    },
    {
      title: 'Total Quotation Value',
      value: formatMoney(totalValue),
      icon: IndianRupee,
      color: 'bg-purple-100 text-purple-600',
    },
  ]

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Header */}
      <header className="border-b bg-white px-6 py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Quote.me
            </h1>
            <p className="text-sm text-slate-500">
              Quotation Management Dashboard
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={fetchQuotations}
              className="flex items-center gap-2 rounded-lg border px-4 py-2 text-slate-600 hover:bg-slate-50"
            >
              <RefreshCw size={17} />
              Refresh
            </button>

            <Link
              to="/quotations"
              className="rounded-lg border px-4 py-2 text-slate-700 hover:bg-slate-50"
            >
              All Quotations
            </Link>

            <Link
              to="/create-quotation"
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
            >
              <Plus size={18} />
              New Quotation
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-6 md:p-8">

        <div className="mb-8">
          <h2 className="text-xl font-semibold text-slate-900">
            Overview
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Here's an overview of your quotation activity.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {loading ? (
          <p className="py-10 text-center text-slate-500">
            Loading dashboard...
          </p>
        ) : (
          <>
            {/* Statistics */}
            <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {stats.map((stat) => {
                const Icon = stat.icon

                return (
                  <div
                    key={stat.title}
                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-slate-500">
                        {stat.title}
                      </p>

                      <div className={`rounded-lg p-3 ${stat.color}`}>
                        <Icon size={21} />
                      </div>
                    </div>

                    <p className="mt-4 text-2xl font-bold text-slate-900">
                      {stat.value}
                    </p>
                  </div>
                )
              })}
            </div>

            {/* Recent quotations */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b p-5">
                <div>
                  <h3 className="font-semibold text-slate-900">
                    Recent Quotations
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Your five most recent quotations
                  </p>
                </div>

                <Link
                  to="/quotations"
                  className="text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                  View all
                </Link>
              </div>

              {quotations.length === 0 ? (
                <div className="p-10 text-center">
                  <FileText
                    size={35}
                    className="mx-auto mb-3 text-slate-300"
                  />
                  <p className="font-medium text-slate-700">
                    No quotations yet
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Create your first quotation to get started.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 text-sm text-slate-500">
                      <tr>
                        <th className="p-4">Quotation No.</th>
                        <th className="p-4">Customer</th>
                        <th className="p-4">Date</th>
                        <th className="p-4">Amount</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {recentQuotations.map((quote) => (
                        <tr
                          key={quote.id}
                          className="border-t border-slate-100 text-sm"
                        >
                          <td className="p-4 font-medium text-slate-800">
                            {quote.quotation_number}
                          </td>

                          <td className="p-4 text-slate-600">
                            {quote.customer_name}
                          </td>

                          <td className="p-4 text-slate-600">
                            {quote.quotation_date}
                          </td>

                          <td className="p-4 font-medium text-slate-800">
                            {formatMoney(quote.grand_total_paise)}
                          </td>

                          <td className="p-4">
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                              {quote.status}
                            </span>
                          </td>

                          <td className="p-4">
                            <Link
                              to={`/quotations/${quote.id}`}
                              className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800"
                            >
                              <Eye size={16} />
                              View
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  )
}

export default Dashboard
