import { Navigate, Route, Routes, useLocation, type Location } from 'react-router-dom'
import ScrollToTop from '../components/ScrollToTop'
import { useAuth } from '../context/auth-context'
import AdminGuard from '../features/admin/components/AdminGuard'
import AdminLayout from '../features/admin/layouts/AdminLayout'
import CartDrawer from '../features/cart/CartDrawer'
import { CartDrawerProvider } from '../features/cart/CartDrawerProvider'
import AdminSectionPage from '../pages/admin/AdminSectionPage'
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
        <Route element={<AdminGuard />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate replace to="overview" />} />
            <Route
              path="overview"
              element={<AdminSectionPage description="Store performance and key metrics at a glance." title="Overview" />}
            />
            <Route
              path="products"
              element={<AdminSectionPage description="Manage the product catalog, images and details." title="Products" />}
            />
            <Route
              path="inventory"
              element={<AdminSectionPage description="Track stock levels and variant availability." title="Inventory" />}
            />
            <Route
              path="orders"
              element={<AdminSectionPage description="Review and process customer orders." title="Orders" />}
            />
            <Route
              path="order-items"
              element={<AdminSectionPage description="Inspect the line items of every order." title="Order Items" />}
            />
            <Route
              path="payments"
              element={<AdminSectionPage description="Monitor payments and PayWay transactions." title="Payments" />}
            />
            <Route
              path="customers"
              element={<AdminSectionPage description="Browse registered customers and their accounts." title="Customers" />}
            />
          </Route>
        </Route>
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
