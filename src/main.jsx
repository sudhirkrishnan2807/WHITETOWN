import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import AdminLogin from './admin/AdminLogin.jsx'
import AdminLayout from './admin/AdminLayout.jsx'
import RequireAuth from './admin/RequireAuth.jsx'
import Dashboard from './admin/Dashboard.jsx'
import BookingsList from './admin/BookingsList.jsx'
import RoomsManage from './admin/RoomsManage.jsx'
import CalendarView from './admin/CalendarView.jsx'
import InvoicePage from './admin/InvoicePage.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route
          path="/admin/invoice/:id"
          element={
            <RequireAuth>
              <InvoicePage />
            </RequireAuth>
          }
        />
        <Route
          path="/admin"
          element={
            <RequireAuth>
              <AdminLayout />
            </RequireAuth>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="bookings" element={<BookingsList />} />
          <Route path="rooms" element={<RoomsManage />} />
          <Route path="calendar" element={<CalendarView />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
