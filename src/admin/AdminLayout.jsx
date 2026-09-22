import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { clearToken } from './adminApi'
import './AdminLayout.css'

export default function AdminLayout() {
  const navigate = useNavigate()

  const handleLogout = () => {
    clearToken()
    navigate('/admin/login')
  }

  return (
    <div className="admin-layout">
      <aside className="admin-layout__sidebar">
        <h2 className="admin-layout__brand">White Town<span>Admin</span></h2>
        <nav>
          <NavLink to="/admin" end className={({ isActive }) => isActive ? 'active' : ''}>Dashboard</NavLink>
          <NavLink to="/admin/bookings" className={({ isActive }) => isActive ? 'active' : ''}>Bookings</NavLink>
          <NavLink to="/admin/calendar" className={({ isActive }) => isActive ? 'active' : ''}>Calendar</NavLink>
          <NavLink to="/admin/rooms" className={({ isActive }) => isActive ? 'active' : ''}>Rooms</NavLink>
        </nav>
        <button className="admin-layout__logout" onClick={handleLogout}>Log Out</button>
      </aside>
      <main className="admin-layout__content">
        <Outlet />
      </main>
    </div>
  )
}
