import { Navigate, Route, Routes, useLocation, type Location } from 'react-router-dom'
import ScrollToTop from '../components/ScrollToTop'
import { useAuth } from '../context/auth-context'
import CartDrawer from '../features/cart/CartDrawer'
import { CartDrawerProvider } from '../features/cart/CartDrawerProvider'
import HomePage from '../pages/HomePage'
import LoginPage from '../pages/LoginPage'
import ProductDetailPage from '../pages/ProductDetailPage'
import RegisterPage from '../pages/RegisterPage'

function CartBackground() {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <HomePage /> : <Navigate replace state={{ from: '/cart' }} to="/login" />
}

function AppRoutes() {
  const location = useLocation()
  const backgroundLocation = (location.state as { backgroundLocation?: Location } | null)
    ?.backgroundLocation

  return (
    <>
      <ScrollToTop />
      <Routes location={backgroundLocation ?? location}>
        <Route path="/" element={<HomePage />} />
        <Route path="/product/:productId" element={<ProductDetailPage />} />
        <Route path="/product" element={<Navigate replace to="/" />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/cart" element={<CartBackground />} />
      </Routes>
      <CartDrawer />
    </>
  )
}

export default function App() {
  return (
    <CartDrawerProvider>
      <AppRoutes />
    </CartDrawerProvider>
  )
}
