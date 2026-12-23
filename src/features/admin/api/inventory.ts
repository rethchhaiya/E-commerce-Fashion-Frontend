import { http } from '../../../api/http'
import type { Customer } from '../../../types/auth'
import type { ProductVariant } from '../../catalog/types/catalog'
import { LOW_STOCK_THRESHOLD } from '../constants'

export type InventoryReason =
  | 'sale'
  | 'returned'
  | 'restock'
  | 'adjustment'
  | 'damage'
  | 'cancellation'

export interface InventoryTransaction {
  id: number
  variantId: number
  changeQty: number
  reason: InventoryReason
  orderId: number | null
  createdBy: number
  note: string | null
  createdAt: string
}

export interface AdminInventoryRow extends InventoryTransaction {
  variantLabel: string
  createdByName: string
}

export interface AdminInventoryData {
  rows: AdminInventoryRow[]
  variants: ProductVariant[]
  totalUnits: number
  lowStock: number
  outOfStock: number
}

export interface RestockInput {
  variantId: number
  changeQty: number
  note: string | null
}

function normalizeTransaction(transaction: InventoryTransaction): InventoryTransaction {
  return {
    ...transaction,
    variantId: Number(transaction.variantId),
    changeQty: Number(transaction.changeQty),
    orderId: transaction.orderId === null ? null : Number(transaction.orderId),
    createdBy: Number(transaction.createdBy),
  }
}

export async function fetchAdminInventory(): Promise<AdminInventoryData> {
  const [inventoryResponse, variantsResponse, customersResponse] = await Promise.all([
    http.get<InventoryTransaction[]>('/inventory'),
    http.get<ProductVariant[]>('/product-variants/admin'),
    http.get<Customer[]>('/customer'),
  ])

  const variants = variantsResponse.data.map((variant) => ({
    ...variant,
    stockQuantity: Number(variant.stockQuantity),
  }))
  const customers = customersResponse.data

  const variantLabelById = new Map<number, string>(
    variants.map((variant) => [variant.id, variant.sku]),
  )
  const customerNameById = new Map<number, string>(
    customers.map((customer) => [customer.id, customer.userName]),
  )

  const rows: AdminInventoryRow[] = inventoryResponse.data
    .map(normalizeTransaction)
    .map((transaction) => ({
      ...transaction,
      variantLabel:
        variantLabelById.get(transaction.variantId) ?? `Variant #${transaction.variantId}`,
      createdByName:
        customerNameById.get(transaction.createdBy) ?? `User #${transaction.createdBy}`,
    }))

  return {
    rows,
    variants,
    totalUnits: variants.reduce((sum, variant) => sum + variant.stockQuantity, 0),
    lowStock: variants.filter(
      (variant) => variant.stockQuantity > 0 && variant.stockQuantity <= LOW_STOCK_THRESHOLD,
    ).length,
    outOfStock: variants.filter((variant) => variant.stockQuantity === 0).length,
  }
}

export async function restockVariant(input: RestockInput) {
  const { data } = await http.post<InventoryTransaction>('/inventory/adjustments', {
    variantId: input.variantId,
    changeQty: input.changeQty,
    reason: 'restock',
    note: input.note,
  })
  return normalizeTransaction(data)
}
