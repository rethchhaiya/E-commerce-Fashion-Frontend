import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react'
import { X } from 'lucide-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { PRODUCT_IMAGE_PLACEHOLDER } from '../../catalog/constants'
import type { Category } from '../../catalog/types/catalog'
import type { AdminProductRow, ProductInput } from '../api/products'

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024

const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Product name is required')
    .max(255, 'Product name must be at most 255 characters'),
  categoryId: z.string().min(1, 'Choose a category'),
  description: z.string().max(2000, 'Description must be at most 2000 characters'),
  discountPercentage: z
    .string()
    .trim()
    .min(1, 'Enter a discount from 0 to 100')
    .refine(
      (value) =>
        /^\d+(\.\d{1,2})?$/.test(value) && Number(value) >= 0 && Number(value) <= 100,
      'Discount must be 0-100 with up to 2 decimals',
    ),
  isActive: z.boolean(),
})

type ProductForm = z.infer<typeof productSchema>

interface ProductFormModalProps {
  product: AdminProductRow | null
  categories: Category[]
  isPending: boolean
  errorMessage: string | null
  onClose: () => void
  onSubmit: (input: ProductInput, imageFile: File | null) => void
}

const labelClass = 'mb-2 block text-[10px] font-medium tracking-[1.2px] text-[#555] uppercase'
const inputClass =
  'w-full border border-[#e5e5e5] bg-white px-3.5 py-2.5 text-[12px] text-[#111] outline-none transition-colors placeholder:text-[#888] focus:border-[#111]'
const errorClass = 'mt-1.5 text-[11px] text-[#bc1c1c]'
const cancelButtonClass =
  'inline-flex h-10 cursor-pointer items-center border border-[#e5e5e5] bg-white px-5 text-[11px] font-medium tracking-[0.7px] text-[#111] uppercase transition-colors hover:border-[#111] disabled:cursor-not-allowed disabled:opacity-50'
const primaryButtonClass =
  'inline-flex h-10 cursor-pointer items-center border border-[#111] bg-[#111] px-5 text-[11px] font-medium tracking-[0.7px] text-white uppercase transition-colors hover:bg-white hover:text-[#111] disabled:cursor-not-allowed disabled:opacity-50'

export default function ProductFormModal({
  product,
  categories,
  isPending,
  errorMessage,
  onClose,
  onSubmit,
}: ProductFormModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imageError, setImageError] = useState<string | null>(null)
  const imagePreview = useMemo(
    () => (imageFile ? URL.createObjectURL(imageFile) : null),
    [imageFile],
  )
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProductForm>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product?.name ?? '',
      categoryId: product ? String(product.categoryId) : '',
      description: product?.description ?? '',
      discountPercentage: String(product?.discountPercentage ?? 0),
      isActive: product?.isActive ?? true,
    },
  })

  useEffect(() => {
    if (!imagePreview) return
    return () => URL.revokeObjectURL(imagePreview)
  }, [imagePreview])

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

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null
    if (!file) {
      setImageFile(null)
      setImageError(null)
      return
    }
    if (!file.type.startsWith('image/')) {
      setImageError('Only image files are allowed')
      event.target.value = ''
      return
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setImageError('Image file is too large (maximum 5 MB)')
      event.target.value = ''
      return
    }
    setImageError(null)
    setImageFile(file)
  }

  const clearImage = () => {
    setImageFile(null)
    setImageError(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const submit = handleSubmit((values) => {
    if (imageError) return
    const description = values.description.trim()
    onSubmit(
      {
        categoryId: Number(values.categoryId),
        name: values.name,
        description: description.length > 0 ? description : null,
        imageUrl: product?.imageUrl ?? null,
        isActive: values.isActive,
        discountPercentage: Number(values.discountPercentage),
      },
      imageFile,
    )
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
        aria-labelledby="product-form-title"
        aria-modal="true"
        className="max-h-[calc(100vh-2rem)] w-full max-w-lg overflow-y-auto border border-[#e5e5e5] bg-white"
        role="dialog"
      >
        <header className="flex items-start justify-between gap-4 border-b border-[#e5e5e5] px-6 py-5">
          <div>
            <p className="text-[9px] font-medium tracking-[1.6px] text-[#555] uppercase">
              {product ? 'Edit catalog item' : 'New catalog item'}
            </p>
            <h2
              className="mt-2 font-serif text-[24px] leading-none font-normal text-[#111]"
              id="product-form-title"
            >
              {product ? 'Edit Product' : 'Add Product'}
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
              <label className={labelClass} htmlFor="product-name">
                Product name
              </label>
              <input
                autoFocus
                className={inputClass}
                id="product-name"
                placeholder="e.g. Tailored Wool Coat"
                type="text"
                aria-invalid={Boolean(errors.name)}
                {...register('name')}
              />
              {errors.name && <p className={errorClass}>{errors.name.message}</p>}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="product-category">
                  Category
                </label>
                <select
                  className={inputClass}
                  id="product-category"
                  aria-invalid={Boolean(errors.categoryId)}
                  {...register('categoryId')}
                >
                  <option value="">Select a category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={String(category.id)}>
                      {category.name}
                    </option>
                  ))}
                </select>
                {errors.categoryId && <p className={errorClass}>{errors.categoryId.message}</p>}
              </div>

              <div>
                <label className={labelClass} htmlFor="product-discount">
                  Discount (%)
                </label>
                <input
                  className={inputClass}
                  id="product-discount"
                  inputMode="decimal"
                  max="100"
                  min="0"
                  step="0.01"
                  type="number"
                  aria-invalid={Boolean(errors.discountPercentage)}
                  {...register('discountPercentage')}
                />
                {errors.discountPercentage && (
                  <p className={errorClass}>{errors.discountPercentage.message}</p>
                )}
              </div>
            </div>

            <div>
              <label className={labelClass} htmlFor="product-description">
                Description
              </label>
              <textarea
                className={`${inputClass} min-h-21 resize-y`}
                id="product-description"
                placeholder="Short product description"
                rows={3}
                aria-invalid={Boolean(errors.description)}
                {...register('description')}
              />
              {errors.description && <p className={errorClass}>{errors.description.message}</p>}
            </div>

            <div>
              <label className={labelClass} htmlFor="product-image-file">
                Product image
              </label>
              <div className="flex items-start gap-4">
                <img
                  alt={product ? product.name : 'Product preview'}
                  className="size-24 shrink-0 border border-[#e5e5e5] bg-[#f7f5f3] object-cover"
                  src={imagePreview ?? product?.imageUrl ?? PRODUCT_IMAGE_PLACEHOLDER}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      className="inline-flex h-9 cursor-pointer items-center border border-[#e5e5e5] bg-white px-4 text-[11px] font-medium tracking-[0.7px] text-[#111] uppercase transition-colors hover:border-[#111] disabled:cursor-not-allowed disabled:opacity-50"
                      disabled={isPending}
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {imageFile ? 'Change image' : 'Choose image'}
                    </button>
                    {imageFile && (
                      <button
                        className="cursor-pointer text-[11px] text-[#555] underline transition-colors hover:text-[#111] disabled:cursor-not-allowed"
                        disabled={isPending}
                        type="button"
                        onClick={clearImage}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <p className="mt-2 truncate text-[11px] text-[#555]">
                    {imageFile
                      ? imageFile.name
                      : product?.imageUrl
                        ? 'Current image'
                        : 'No image selected'}
                  </p>
                  <p className="mt-1 text-[11px] text-[#555]">
                    JPG, PNG or WebP up to 5 MB. Uploaded to Cloudinary when you save.
                  </p>
                </div>
              </div>
              <input
                accept="image/*"
                className="sr-only"
                id="product-image-file"
                ref={fileInputRef}
                type="file"
                onChange={handleFileChange}
              />
              {imageError && (
                <p className={errorClass} role="alert">
                  {imageError}
                </p>
              )}
            </div>

            <label className="flex cursor-pointer items-center gap-3 text-[12px] text-[#111]">
              <input
                className="size-4 accent-[#111]"
                type="checkbox"
                {...register('isActive')}
              />
              Active — visible on the storefront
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
              {isPending ? 'Saving...' : product ? 'Save changes' : 'Create product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
