import { useEffect } from 'react'
import { X } from 'lucide-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import type { Product } from '../../catalog/types/catalog'
import type { AdminProductVariant, VariantInput } from '../api/variants'

const amountPattern = /^\d{1,8}(\.\d{1,2})?$/
const stockPattern = /^\d+$/

const variantSchema = z.object({
  productId: z.string().min(1, 'Choose a product'),
  sku: z
    .string()
    .trim()
    .min(1, 'SKU is required')
    .max(100, 'SKU must be at most 100 characters'),
  variantName: z
    .string()
    .trim()
    .min(1, 'Variant name is required')
    .max(255, 'Variant name must be at most 255 characters'),
  price: z
    .string()
    .trim()
    .min(1, 'Price is required')
    .refine(
      (value) => amountPattern.test(value) && Number(value) >= 0,
      'Price must be 0 or more with up to 2 decimals',
    ),
  cost: z
    .string()
    .trim()
    .min(1, 'Cost is required')
    .refine(
      (value) => amountPattern.test(value) && Number(value) >= 0,
      'Cost must be 0 or more with up to 2 decimals',
    ),
  stockQuantity: z
    .string()
    .trim()
    .min(1, 'Stock quantity is required')
    .refine(
      (value) => stockPattern.test(value) && Number(value) <= 2147483647,
      'Stock must be a whole number, 0 or more',
    ),
  isActive: z.boolean(),
})

type VariantForm = z.infer<typeof variantSchema>

interface VariantFormModalProps {
  variant: AdminProductVariant | null
  products: Product[]
  isPending: boolean
  errorMessage: string | null
  onClose: () => void
  onSubmit: (input: VariantInput) => void
}

const labelClass = 'mb-2 block text-[10px] font-medium tracking-[1.2px] text-[#555] uppercase'
const inputClass =
  'w-full border border-[#e5e5e5] bg-white px-3.5 py-2.5 text-[12px] text-[#111] outline-none transition-colors placeholder:text-[#888] focus:border-[#111]'
const errorClass = 'mt-1.5 text-[11px] text-[#bc1c1c]'
const cancelButtonClass =
  'inline-flex h-10 cursor-pointer items-center border border-[#e5e5e5] bg-white px-5 text-[11px] font-medium tracking-[0.7px] text-[#111] uppercase transition-colors hover:border-[#111] disabled:cursor-not-allowed disabled:opacity-50'
const primaryButtonClass =
  'inline-flex h-10 cursor-pointer items-center border border-[#111] bg-[#111] px-5 text-[11px] font-medium tracking-[0.7px] text-white uppercase transition-colors hover:bg-white hover:text-[#111] disabled:cursor-not-allowed disabled:opacity-50'

export default function VariantFormModal({
  variant,
  products,
  isPending,
  errorMessage,
  onClose,
  onSubmit,
}: VariantFormModalProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VariantForm>({
    resolver: zodResolver(variantSchema),
    defaultValues: {
      productId: variant ? String(variant.productId) : '',
      sku: variant?.sku ?? '',
      variantName: variant?.variantName ?? '',
      price: variant ? String(variant.price) : '',
      cost: variant ? String(variant.cost) : '',
      stockQuantity: variant ? String(variant.stockQuantity) : '0',
      isActive: variant?.isActive ?? true,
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
    onSubmit({
      productId: Number(values.productId),
      sku: values.sku,
      variantName: values.variantName,
      price: Number(values.price),
      cost: Number(values.cost),
      stockQuantity: Number(values.stockQuantity),
      isActive: values.isActive,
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
        aria-labelledby="variant-form-title"
        aria-modal="true"
        className="max-h-[calc(100vh-2rem)] w-full max-w-lg overflow-y-auto border border-[#e5e5e5] bg-white"
        role="dialog"
      >
        <header className="flex items-start justify-between gap-4 border-b border-[#e5e5e5] px-6 py-5">
          <div>
            <p className="text-[9px] font-medium tracking-[1.6px] text-[#555] uppercase">
              {variant ? 'Edit product variant' : 'New product variant'}
            </p>
            <h2
              className="mt-2 font-serif text-[24px] leading-none font-normal text-[#111]"
              id="variant-form-title"
            >
              {variant ? 'Edit Variant' : 'Add Variant'}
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
              <label className={labelClass} htmlFor="variant-product">
                Product
              </label>
              <select
                className={inputClass}
                id="variant-product"
                aria-invalid={Boolean(errors.productId)}
                {...register('productId')}
              >
                <option value="">Select a product</option>
                {products.map((product) => (
                  <option key={product.id} value={String(product.id)}>
                    {product.name}
                  </option>
                ))}
              </select>
              {errors.productId && <p className={errorClass}>{errors.productId.message}</p>}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="variant-sku">
                  SKU
                </label>
                <input
                  autoFocus
                  className={inputClass}
                  id="variant-sku"
                  placeholder="e.g. TSHIRT-BLK-M"
                  type="text"
                  aria-invalid={Boolean(errors.sku)}
                  {...register('sku')}
                />
                {errors.sku && <p className={errorClass}>{errors.sku.message}</p>}
              </div>

              <div>
                <label className={labelClass} htmlFor="variant-name">
                  Variant name
                </label>
                <input
                  className={inputClass}
                  id="variant-name"
                  placeholder="e.g. Black / Medium"
                  type="text"
                  aria-invalid={Boolean(errors.variantName)}
                  {...register('variantName')}
                />
                {errors.variantName && <p className={errorClass}>{errors.variantName.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="variant-price">
                  Price ($)
                </label>
                <input
                  className={inputClass}
                  id="variant-price"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  type="number"
                  aria-invalid={Boolean(errors.price)}
                  {...register('price')}
                />
                {errors.price && <p className={errorClass}>{errors.price.message}</p>}
              </div>

              <div>
                <label className={labelClass} htmlFor="variant-cost">
                  Cost ($)
                </label>
                <input
                  className={inputClass}
                  id="variant-cost"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  type="number"
                  aria-invalid={Boolean(errors.cost)}
                  {...register('cost')}
                />
                {errors.cost && <p className={errorClass}>{errors.cost.message}</p>}
              </div>
            </div>

            <div>
              <label className={labelClass} htmlFor="variant-stock">
                Stock quantity
              </label>
              <input
                className={inputClass}
                id="variant-stock"
                inputMode="numeric"
                min="0"
                step="1"
                type="number"
                aria-invalid={Boolean(errors.stockQuantity)}
                {...register('stockQuantity')}
              />
              {errors.stockQuantity && <p className={errorClass}>{errors.stockQuantity.message}</p>}
            </div>

            <label className="flex cursor-pointer items-center gap-3 text-[12px] text-[#111]">
              <input
                className="size-4 accent-[#111]"
                type="checkbox"
                {...register('isActive')}
              />
              Active — available on the storefront
            </label>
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
              {isPending ? 'Saving...' : variant ? 'Save changes' : 'Create variant'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
