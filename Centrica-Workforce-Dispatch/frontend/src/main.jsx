import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './customer_page/index.css'
import App from './customer_page/App.jsx'
import AdminDashboard from './admin_page/AdminDashboard.jsx'
import EmployeeLogin from './employee_page/EmployeeLogin.jsx'
import EmployeeProfile from './employee_page/EmployeeProfile.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/employee" element={<EmployeeLogin />} />
      <Route path="/employee/login" element={<EmployeeLogin />} />
      <Route path="/employee/profile" element={<EmployeeProfile />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
