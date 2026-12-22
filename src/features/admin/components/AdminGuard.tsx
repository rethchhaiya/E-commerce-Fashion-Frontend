import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../../context/auth-context'

export default function AdminGuard() {
  const { customer, isAuthenticated } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate replace state={{ from: location.pathname }} to="/login" />
  }

  if (customer?.role !== 'ADMIN') {
    return <Navigate replace to="/" />
  }

  return <Outlet />
}
