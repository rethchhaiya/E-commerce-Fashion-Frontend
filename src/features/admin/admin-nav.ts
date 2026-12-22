import { Box, CreditCard, Layers, LayoutGrid, List, Receipt, Users, Warehouse } from 'lucide-react'

export type AdminIcon = typeof LayoutGrid

export interface AdminNavItem {
  label: string
  to: string
  icon: AdminIcon
}

export const adminNav: AdminNavItem[] = [
  { label: 'Overview', to: '/admin/overview', icon: LayoutGrid },
  { label: 'Products', to: '/admin/products', icon: Box },
  { label: 'Variants', to: '/admin/variants', icon: Layers },
  { label: 'Inventory', to: '/admin/inventory', icon: Warehouse },
  { label: 'Orders', to: '/admin/orders', icon: Receipt },
  { label: 'Order Items', to: '/admin/order-items', icon: List },
  { label: 'Payments', to: '/admin/payments', icon: CreditCard },
  { label: 'Customers', to: '/admin/customers', icon: Users },
]
