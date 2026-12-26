import { useEffect } from 'react'
import { X } from 'lucide-react'
import type { AdminOrderItemRow } from '../api/order-items'

interface DeleteOrderItemDialogProps {
  item: AdminOrderItemRow
  isPending: boolean
  errorMessage: string | null
  onCancel: () => void
  onConfirm: () => void
}

export default function DeleteOrderItemDialog({
  item,
  isPending,
  errorMessage,
  onCancel,
  onConfirm,
}: DeleteOrderItemDialogProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isPending) onCancel()
    }
    document.addEventListener('keydown', handleKeyDown)
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = originalOverflow
    }
  }, [isPending, onCancel])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isPending) onCancel()
      }}
    >
      <div
        aria-labelledby="delete-order-item-title"
        aria-modal="true"
        className="w-full max-w-md border border-[#e5e5e5] bg-white"
        role="dialog"
      >
        <header className="flex items-start justify-between gap-4 border-b border-[#e5e5e5] px-6 py-5">
          <div>
            <p className="text-[9px] font-medium tracking-[1.6px] text-[#bc1c1c] uppercase">
              Delete order item
            </p>
            <h2
              className="mt-2 font-serif text-[22px] leading-tight font-normal text-[#111]"
              id="delete-order-item-title"
            >
              Remove item from order #{item.orderId}?
            </h2>
          </div>
          <button
            aria-label="Close"
            className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center text-[#555] transition-colors hover:text-[#111] disabled:cursor-not-allowed"
            disabled={isPending}
            type="button"
            onClick={onCancel}
          >
            <X aria-hidden="true" size={18} strokeWidth={1.7} />
          </button>
        </header>

        <div className="px-6 py-5">
          <p className="text-[12px] leading-relaxed text-[#555]">
            This will remove “{item.productName}” ({item.sku}) × {item.quantity} from order #
            {item.orderId} and recalculate the order totals. Stock is restored automatically when
            the order is already paid. This action cannot be undone.
          </p>

          {errorMessage && (
            <p
              className="mt-4 border border-[#bc1c1c] bg-[#fff5f5] px-4 py-3 text-[12px] text-[#bc1c1c]"
              role="alert"
            >
              {errorMessage}
            </p>
          )}

          <div className="mt-6 flex items-center justify-end gap-2 border-t border-[#e5e5e5] pt-5">
            <button
              className="inline-flex h-10 cursor-pointer items-center border border-[#e5e5e5] bg-white px-5 text-[11px] font-medium tracking-[0.7px] text-[#111] uppercase transition-colors hover:border-[#111] disabled:cursor-not-allowed disabled:opacity-50"
              disabled={isPending}
              type="button"
              onClick={onCancel}
            >
              Cancel
            </button>
            <button
              className="inline-flex h-10 cursor-pointer items-center border border-[#bc1c1c] bg-[#bc1c1c] px-5 text-[11px] font-medium tracking-[0.7px] text-white uppercase transition-colors hover:bg-white hover:text-[#bc1c1c] disabled:cursor-not-allowed disabled:opacity-50"
              disabled={isPending}
              type="button"
              onClick={onConfirm}
            >
              {isPending ? 'Deleting...' : 'Delete item'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
