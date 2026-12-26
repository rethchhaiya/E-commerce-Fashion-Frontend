import { useEffect, useMemo } from 'react'
import { X } from 'lucide-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import type { Product } from '../../catalog/types/catalog'
import { formatPriceFixed } from '../../../lib/format-price'
import type { AdminOrderItemInput, AdminOrderItemRow } from '../api/order-items'
import type { AdminProductVariant } from '../api/variants'
import type { AdminOrder } from '../types/admin'

const quantityPattern = /^\d+$/

const orderItemSchema = z.object({
  orderId: z.string().min(1, 'Choose an order'),
  variantId: z.string().min(1, 'Choose a variant'),
  quantity: z
    .string()
    .trim()
    .min(1, 'Quantity is required')
    .refine(
      (value) => quantityPattern.test(value) && Number(value) >= 1 && Number(value) <= 2147483647,
      'Quantity must be a whole number, 1 or more',
    ),
})

type OrderItemForm = z.infer<typeof orderItemSchema>

interface OrderItemFormModalProps {
  item: AdminOrderItemRow | null
  orders: AdminOrder[]
  variants: AdminProductVariant[]
  products: Product[]
  isPending: boolean
  errorMessage: string | null
  onClose: () => void
  onSubmit: (input: AdminOrderItemInput) => void
}

const labelClass = 'mb-2 block text-[10px] font-medium tracking-[1.2px] text-[#555] uppercase'
const inputClass =
  'w-full border border-[#e5e5e5] bg-white px-3.5 py-2.5 text-[12px] text-[#111] outline-none transition-colors placeholder:text-[#888] focus:border-[#111]'
const errorClass = 'mt-1.5 text-[11px] text-[#bc1c1c]'
const cancelButtonClass =
  'inline-flex h-10 cursor-pointer items-center border border-[#e5e5e5] bg-white px-5 text-[11px] font-medium tracking-[0.7px] text-[#111] uppercase transition-colors hover:border-[#111] disabled:cursor-not-allowed disabled:opacity-50'
const primaryButtonClass =
  'inline-flex h-10 cursor-pointer items-center border border-[#111] bg-[#111] px-5 text-[11px] font-medium tracking-[0.7px] text-white uppercase transition-colors hover:bg-white hover:text-[#111] disabled:cursor-not-allowed disabled:opacity-50'

export default function OrderItemFormModal({
  item,
  orders,
  variants,
  products,
  isPending,
  errorMessage,
  onClose,
  onSubmit,
}: OrderItemFormModalProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<OrderItemForm>({
    resolver: zodResolver(orderItemSchema),
    defaultValues: {
      orderId: item ? String(item.orderId) : '',
      variantId: item ? String(item.variantId) : '',
      quantity: item ? String(item.quantity) : '1',
    },
  })

  const productNameById = useMemo(
    () => new Map(products.map((product) => [product.id, product.name])),
    [products],
  )
  const sortedVariants = useMemo(
    () =>
      [...variants].sort((a, b) => {
        const productA = productNameById.get(a.productId) ?? ''
        const productB = productNameById.get(b.productId) ?? ''
        return productA.localeCompare(productB) || a.sku.localeCompare(b.sku)
      }),
    [productNameById, variants],
  )
  const sortedOrders = useMemo(
    () => [...orders].sort((a, b) => b.id - a.id),
    [orders],
  )

  const selectedVariantId = useWatch({ control, name: 'variantId' })
  const selectedVariant = variants.find((variant) => String(variant.id) === selectedVariantId)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isPending) onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = originalOverflow
    }
  }, [isPending, onClose])

  const submit = handleSubmit((values) => {
    onSubmit({
      orderId: Number(values.orderId),
      variantId: Number(values.variantId),
      quantity: Number(values.quantity),
    })
  })

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isPending) onClose()
      }}
    >
      <div
        aria-labelledby="order-item-form-title"
        aria-modal="true"
        className="max-h-[calc(100vh-2rem)] w-full max-w-lg overflow-y-auto border border-[#e5e5e5] bg-white"
        role="dialog"
      >
        <header className="flex items-start justify-between gap-4 border-b border-[#e5e5e5] px-6 py-5">
          <div>
            <p className="text-[9px] font-medium tracking-[1.6px] text-[#555] uppercase">
              {item ? 'Edit line item' : 'New line item'}
            </p>
            <h2
              className="mt-2 font-serif text-[24px] leading-none font-normal text-[#111]"
              id="order-item-form-title"
            >
              {item ? 'Edit Item' : 'Add Item'}
            </h2>
          </div>
          <button
            aria-label="Close"
            className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center text-[#555] transition-colors hover:text-[#111] disabled:cursor-not-allowed"
            disabled={isPending}
            type="button"
            onClick={onClose}
          >
            <X aria-hidden="true" size={18} strokeWidth={1.7} />
          </button>
        </header>

        <form className="px-6 py-5" noValidate onSubmit={submit}>
          {errorMessage && (
            <p
              className="mb-5 border border-[#bc1c1c] bg-[#fff5f5] px-4 py-3 text-[12px] text-[#bc1c1c]"
              role="alert"
            >
              {errorMessage}
            </p>
          )}

          <div className="space-y-5">
            <div>
              <label className={labelClass} htmlFor="order-item-order">
                Order
              </label>
              <select
                autoFocus
                className={inputClass}
                id="order-item-order"
                aria-invalid={Boolean(errors.orderId)}
                {...register('orderId')}
              >
                <option value="">Select an order</option>
                {sortedOrders.map((order) => (
                  <option key={order.id} value={String(order.id)}>
                    #{order.id} — {order.customer?.userName ?? `Customer #${order.customerId}`} (
                    {order.status})
                  </option>
                ))}
              </select>
              {errors.orderId && <p className={errorClass}>{errors.orderId.message}</p>}
            </div>

            <div>
              <label className={labelClass} htmlFor="order-item-variant">
                Variant
              </label>
              <select
                className={inputClass}
                id="order-item-variant"
                aria-invalid={Boolean(errors.variantId)}
                {...register('variantId')}
              >
                <option value="">Select a variant</option>
                {sortedVariants.map((variant) => (
                  <option key={variant.id} value={String(variant.id)}>
                    {variant.sku} — {variant.variantName} ·{' '}
                    {productNameById.get(variant.productId) ?? `Product #${variant.productId}`} ·
                    stock {variant.stockQuantity}
                  </option>
                ))}
              </select>
              {errors.variantId && <p className={errorClass}>{errors.variantId.message}</p>}
              {selectedVariant && (
                <p className="mt-1.5 text-[11px] text-[#555]">
                  Stock {selectedVariant.stockQuantity} · Current price{' '}
                  {formatPriceFixed(selectedVariant.price)}
                </p>
              )}
            </div>

            <div>
              <label className={labelClass} htmlFor="order-item-quantity">
                Quantity
              </label>
              <input
                className={inputClass}
                id="order-item-quantity"
                inputMode="numeric"
                min="1"
                step="1"
                type="number"
                aria-invalid={Boolean(errors.quantity)}
                {...register('quantity')}
              />
              {errors.quantity && <p className={errorClass}>{errors.quantity.message}</p>}
            </div>

            <p className="border border-[#e5e5e5] bg-[#f7f5f3] px-4 py-3 text-[11px] leading-relaxed text-[#555]">
              {item
                ? `Current unit price ${formatPriceFixed(item.unitPrice)} is a snapshot taken when the item was added. Changing the variant snapshots the new variant's price and updates the order totals.`
                : "The unit price is snapshotted from the variant's current price and the order totals are updated automatically."}
            </p>
          </div>

          <div className="mt-7 flex items-center justify-end gap-2 border-t border-[#e5e5e5] pt-5">
            <button
              className={cancelButtonClass}
              disabled={isPending}
              type="button"
              onClick={onClose}
            >
              Cancel
            </button>
            <button className={primaryButtonClass} disabled={isPending} type="submit">
              {isPending ? 'Saving...' : item ? 'Save changes' : 'Add item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
