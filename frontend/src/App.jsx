
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import Dashboard from './pages/Dashboard'
import CreateQuotation from './pages/CreateQuotation'
import EditQuotation from './pages/EditQuotation'
import Quotations from './pages/Quotations'
import QuotationDetails from './pages/QuotationDetails'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />

        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/quotations" element={<Quotations />} />

        <Route
          path="/create-quotation"
          element={<CreateQuotation />}
        />

        <Route
          path="/quotations/:id"
          element={<QuotationDetails />}
        />

        <Route
          path="/quotations/:id/edit"
          element={<EditQuotation />}
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
