import './lib/axiosConfig'

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet
} from 'react-router-dom'

import { AuthProvider, useAuth } from './context/AuthContext'

import Dashboard from './pages/Dashboard'
import CreateQuotation from './pages/CreateQuotation'
import EditQuotation from './pages/EditQuotation'
import Quotations from './pages/Quotations'
import QuotationDetails from './pages/QuotationDetails'
import Login from './pages/Login'
import Register from './pages/Register'

function ProtectedLayout() {
  const { user, loading, logout } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Loading your workspace...
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return (
    <>
      <div className="print:hidden flex items-center justify-end gap-4 border-b bg-white px-6 py-3">
        <span className="text-sm text-slate-600">
          Signed in as <strong>{user.name}</strong>
        </span>

        <button
          onClick={logout}
          className="rounded-lg border px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
        >
          Logout
        </button>
      </div>

      <Outlet />
    </>
  )
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<ProtectedLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/quotations" element={<Quotations />} />
            <Route path="/create-quotation" element={<CreateQuotation />} />
            <Route path="/quotations/:id" element={<QuotationDetails />} />
            <Route path="/quotations/:id/edit" element={<EditQuotation />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App