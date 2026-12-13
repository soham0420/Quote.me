
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import {
  Search,
  Plus,
  FileText,
  Eye,
  RefreshCw,
  ArrowLeft
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL

function Quotations() {
  const navigate = useNavigate()

  const [quotations, setQuotations] = useState([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchQuotations = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await axios.get(
        `${API_URL}/api/quotations`
      )

      setQuotations(response.data)
    } catch (err) {
      console.error(err)
      setError('Unable to load quotations. Check your backend.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchQuotations()
  }, [])

  const formatCurrency = (paise) => {
    return `₹${(paise / 100).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`
  }

  const filteredQuotations = quotations.filter((quote) => {
    const matchesSearch =
      quote.quotation_number.toLowerCase().includes(search.toLowerCase()) ||
      quote.customer_name.toLowerCase().includes(search.toLowerCase())

    const matchesStatus =
      status === 'All' || quote.status === status

    return matchesSearch && matchesStatus
  })

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="max-w-7xl mx-auto">

        {/* Back to Dashboard */}
        <div className="mb-6">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-slate-600 hover:text-blue-600 transition"
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </button>
        </div>

        {/* Header */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              All Quotations
            </h1>
            <p className="text-slate-500 mt-2">
              View and manage your saved quotations.
            </p>
          </div>

          <button
            onClick={() => navigate('/create-quotation')}
            className="bg-blue-600 text-white px-5 py-3 rounded-xl flex items-center gap-2 hover:bg-blue-700"
          >
            <Plus size={18} />
            New Quotation
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          <Stat
            title="Total Quotations"
            value={quotations.length}
          />

          <Stat
            title="Accepted"
            value={quotations.filter(q => q.status === 'Accepted').length}
          />

          <Stat
            title="Drafts"
            value={quotations.filter(q => q.status === 'Draft').length}
          />
        </div>

        {/* Main Table */}
        <section className="bg-white rounded-2xl border border-slate-200">

          <div className="p-6 flex flex-wrap justify-between gap-4">
            <div>
              <h2 className="font-semibold text-lg">
                Quotation Records
              </h2>
              <p className="text-sm text-slate-500">
                {filteredQuotations.length} records found
              </p>
            </div>

            <button
              onClick={fetchQuotations}
              className="border rounded-lg p-2 text-slate-600 hover:bg-slate-50"
              title="Refresh"
            >
              <RefreshCw size={18} />
            </button>
          </div>

          {/* Search and Filter */}
          <div className="px-6 pb-5 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-3 text-slate-400"
              />

              <input
                type="text"
                placeholder="Search quotation or customer..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full border rounded-lg pl-10 pr-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="border rounded-lg px-4 py-2.5"
            >
              <option value="All">All Statuses</option>
              <option value="Draft">Draft</option>
              <option value="Pending">Pending</option>
              <option value="Accepted">Accepted</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="p-4">QUOTATION ID</th>
                  <th className="p-4">CUSTOMER</th>
                  <th className="p-4">DATE</th>
                  <th className="p-4">AMOUNT</th>
                  <th className="p-4">STATUS</th>
                  <th className="p-4">ACTION</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="p-10 text-center text-slate-500">
                      Loading quotations...
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan="6" className="p-10 text-center text-red-500">
                      {error}
                    </td>
                  </tr>
                ) : filteredQuotations.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="p-10 text-center text-slate-500">
                      <FileText className="mx-auto mb-2" />
                      No quotations found.
                    </td>
                  </tr>
                ) : (
                  filteredQuotations.map((quote) => (
                    <tr
                      key={quote.id}
                      className="border-t border-slate-100 hover:bg-slate-50"
                    >
                      <td className="p-4 font-semibold text-blue-600">
                        {quote.quotation_number}
                      </td>

                      <td className="p-4 font-medium">
                        {quote.customer_name}
                        <p className="text-xs text-slate-400 mt-1">
                          {quote.customer_email}
                        </p>
                      </td>

                      <td className="p-4 text-slate-500">
                        {quote.quotation_date}
                      </td>

                      <td className="p-4 font-semibold">
                        {formatCurrency(quote.grand_total_paise)}
                      </td>

                      <td className="p-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          quote.status === 'Accepted'
                            ? 'bg-green-100 text-green-700'
                            : quote.status === 'Rejected'
                            ? 'bg-red-100 text-red-700'
                            : quote.status === 'Pending'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}>
                          {quote.status}
                        </span>
                      </td>

                      <td className="p-4">
                        <button
                          onClick={() => navigate(`/quotations/${quote.id}`)}
                          className="text-blue-600 hover:bg-blue-50 p-2 rounded-lg"
                          title="View quotation"
                        >
                          <Eye size={18} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  )
}

function Stat({ title, value }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6">
      <p className="text-sm text-slate-500">{title}</p>
      <h2 className="text-3xl font-bold mt-2">{value}</h2>
    </div>
  )
}

export default Quotations
