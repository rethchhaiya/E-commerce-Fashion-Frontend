import { useEffect } from 'react'
import { X } from 'lucide-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import type { ProductVariant } from '../../catalog/types/catalog'
import type { RestockInput } from '../api/inventory'

const quantityPattern = /^\d+$/

const restockSchema = z.object({
  variantId: z.string().min(1, 'Choose a variant'),
  changeQty: z
    .string()
    .trim()
    .min(1, 'Quantity is required')
    .refine(
      (value) => quantityPattern.test(value) && Number(value) > 0 && Number(value) <= 2147483647,
      'Quantity must be a whole number, 1 or more',
    ),
  note: z.string().trim().max(255, 'Note must be at most 255 characters'),
})

type RestockForm = z.infer<typeof restockSchema>

interface RestockModalProps {
  variants: ProductVariant[]
  isPending: boolean
  errorMessage: string | null
  onClose: () => void
  onSubmit: (input: RestockInput) => void
}

const labelClass = 'mb-2 block text-[10px] font-medium tracking-[1.2px] text-[#555] uppercase'
const inputClass =
  'w-full border border-[#e5e5e5] bg-white px-3.5 py-2.5 text-[12px] text-[#111] outline-none transition-colors placeholder:text-[#888] focus:border-[#111]'
const errorClass = 'mt-1.5 text-[11px] text-[#bc1c1c]'
const cancelButtonClass =
  'inline-flex h-10 cursor-pointer items-center border border-[#e5e5e5] bg-white px-5 text-[11px] font-medium tracking-[0.7px] text-[#111] uppercase transition-colors hover:border-[#111] disabled:cursor-not-allowed disabled:opacity-50'
const primaryButtonClass =
  'inline-flex h-10 cursor-pointer items-center border border-[#111] bg-[#111] px-5 text-[11px] font-medium tracking-[0.7px] text-white uppercase transition-colors hover:bg-white hover:text-[#111] disabled:cursor-not-allowed disabled:opacity-50'

export default function RestockModal({
  variants,
  isPending,
  errorMessage,
  onClose,
  onSubmit,
}: RestockModalProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RestockForm>({
    resolver: zodResolver(restockSchema),
    defaultValues: {
      variantId: '',
      changeQty: '',
      note: '',
    },
  })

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
    const note = values.note.trim()
    onSubmit({
      variantId: Number(values.variantId),
      changeQty: Number(values.changeQty),
      note: note.length > 0 ? note : null,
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
        aria-labelledby="restock-title"
        aria-modal="true"
        className="max-h-[calc(100vh-2rem)] w-full max-w-md overflow-y-auto border border-[#e5e5e5] bg-white"
        role="dialog"
      >
        <header className="flex items-start justify-between gap-4 border-b border-[#e5e5e5] px-6 py-5">
          <div>
            <p className="text-[9px] font-medium tracking-[1.6px] text-[#555] uppercase">
              Inventory adjustment
            </p>
            <h2
              className="mt-2 font-serif text-[24px] leading-none font-normal text-[#111]"
              id="restock-title"
            >
              Restock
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
              <label className={labelClass} htmlFor="restock-variant">
                Variant
              </label>
              <select
                autoFocus
                className={inputClass}
                id="restock-variant"
                aria-invalid={Boolean(errors.variantId)}
                {...register('variantId')}
              >
                <option value="">Select a variant</option>
                {variants.map((variant) => (
                  <option key={variant.id} value={String(variant.id)}>
                    {variant.sku} — {variant.variantName} ({variant.stockQuantity} in stock)
                  </option>
                ))}
              </select>
              {errors.variantId && <p className={errorClass}>{errors.variantId.message}</p>}
            </div>

            <div>
              <label className={labelClass} htmlFor="restock-quantity">
                Units to add
              </label>
              <input
                className={inputClass}
                id="restock-quantity"
                inputMode="numeric"
                min="1"
                placeholder="e.g. 10"
                step="1"
                type="number"
                aria-invalid={Boolean(errors.changeQty)}
                {...register('changeQty')}
              />
              {errors.changeQty && <p className={errorClass}>{errors.changeQty.message}</p>}
            </div>

            <div>
              <label className={labelClass} htmlFor="restock-note">
                Note
              </label>
              <input
                className={inputClass}
                id="restock-note"
                placeholder="e.g. Supplier delivery"
                type="text"
                aria-invalid={Boolean(errors.note)}
                {...register('note')}
              />
              {errors.note && <p className={errorClass}>{errors.note.message}</p>}
            </div>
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
              {isPending ? 'Restocking...' : 'Add stock'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
