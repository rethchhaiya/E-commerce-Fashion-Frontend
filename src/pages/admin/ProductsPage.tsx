import { useMemo, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import {
  createProduct,
  deleteProduct,
  updateProduct,
  uploadProductImage,
  type AdminProductRow,
  type AdminProductStatus,
  type ProductInput,
} from '../../features/admin/api/products'
import DeleteProductDialog from '../../features/admin/components/DeleteProductDialog'
import ProductFormModal from '../../features/admin/components/ProductFormModal'
import { LOW_STOCK_THRESHOLD } from '../../features/admin/constants'
import { useAdminProducts } from '../../features/admin/hooks/useAdminProducts'
import { PRODUCT_IMAGE_PLACEHOLDER } from '../../features/catalog/constants'
import { getApiErrorMessage } from '../../lib/api-error'
import { formatPrice } from '../../lib/format-price'

type ProductFilter = 'all' | 'in-stock' | 'low-stock'

const filterTabs: { value: ProductFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'in-stock', label: 'In Stock' },
  { value: 'low-stock', label: 'Low Stock' },
]

const statusStyles: Record<AdminProductStatus, { label: string; className: string }> = {
  active: {
    label: 'Active',
    className: 'border-transparent bg-[#efefef] text-[#111]',
  },
  'low-stock': {
    label: 'Low Stock',
    className: 'border-[#d9d9d9] bg-white text-[#555]',
  },
  inactive: {
    label: 'Inactive',
    className: 'border-[#e5e5e5] bg-white text-[#888]',
  },
}

const tabBase =
  'inline-flex h-9 cursor-pointer items-center border px-4 text-[11px] font-medium tracking-[0.7px] uppercase transition-colors'
const tabActive = 'border-[#111] bg-[#111] text-white'
const tabInactive = 'border-[#e5e5e5] bg-white text-[#555] hover:border-[#111] hover:text-[#111]'
const tableCell = 'px-5 py-4 align-middle'
const headerCell = 'px-5 py-3.5 font-medium'

function formatDiscount(value: number) {
  return `-${Number(value.toFixed(2))}%`
}

interface ProductRowProps {
  row: AdminProductRow
  onEdit: (product: AdminProductRow) => void
  onDelete: (product: AdminProductRow) => void
}

function ProductRow({ row, onEdit, onDelete }: ProductRowProps) {
  const status = statusStyles[row.status]

  return (
    <tr className="text-[12px] text-[#111] transition-colors hover:bg-[#faf9f7]">
      <td className={tableCell}>
        <div className="flex items-center gap-3">
          <img
            alt={row.name}
            className="size-12 shrink-0 bg-[#ebe8e4] object-cover"
            src={row.imageUrl ?? PRODUCT_IMAGE_PLACEHOLDER}
          />
          <span className="text-[12px] leading-snug font-medium text-[#111]">{row.name}</span>
        </div>
      </td>
      <td className={`${tableCell} text-[#555]`}>{row.category}</td>
      <td className={tableCell}>
        {row.price === null ? (
          <span className="text-[#555]">—</span>
        ) : (
          <span className="tabular-nums">{formatPrice(row.price)}</span>
        )}
      </td>
      <td className={tableCell}>
        {row.discountPercentage > 0 ? (
          <span className="inline-flex min-w-11 items-center justify-center bg-[#bc1c1c] px-2 py-1 text-[10px] leading-none font-bold tracking-[0.3px] text-white">
            {formatDiscount(row.discountPercentage)}
          </span>
        ) : (
          <span className="text-[#555]">—</span>
        )}
      </td>
      <td className={`${tableCell} tabular-nums`}>{row.stock}</td>
      <td className={tableCell}>
        <span
          className={`inline-flex items-center border px-2.5 py-1 text-[10px] leading-none font-medium whitespace-nowrap ${status.className}`}
        >
          {status.label}
        </span>
      </td>
      <td className={tableCell}>
        <div className="flex items-center gap-1">
          <button
            aria-label={`Edit ${row.name}`}
            className="inline-flex size-8 cursor-pointer items-center justify-center border border-transparent text-[#555] transition-colors hover:border-[#e5e5e5] hover:text-[#111]"
            type="button"
            onClick={() => onEdit(row)}
          >
            <Pencil aria-hidden="true" size={15} strokeWidth={1.7} />
          </button>
          <button
            aria-label={`Delete ${row.name}`}
            className="inline-flex size-8 cursor-pointer items-center justify-center border border-transparent text-[#555] transition-colors hover:border-[#f0caca] hover:text-[#bc1c1c]"
            type="button"
            onClick={() => onDelete(row)}
          >
            <Trash2 aria-hidden="true" size={15} strokeWidth={1.7} />
          </button>
        </div>
      </td>
    </tr>
  )
}

function ProductsSkeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse">
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((key) => (
          <div className="h-29 border border-[#e5e5e5] bg-[#f7f5f3]" key={key} />
        ))}
      </div>
      <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="h-9 w-64 border border-[#e5e5e5] bg-[#f7f5f3]" />
        <div className="h-9 w-full border border-[#e5e5e5] bg-[#f7f5f3] md:w-64" />
      </div>
      <div className="mt-5 border border-[#e5e5e5]">
        <div className="h-11 bg-[#f7f5f3]" />
        {[0, 1, 2, 3, 4, 5].map((key) => (
          <div className="h-17 border-t border-[#e5e5e5] bg-white" key={key} />
        ))}
      </div>
    </div>
  )
}

function ProductsError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="mt-8 border border-[#e5e5e5] bg-white px-5 py-12 text-center">
      <p className="text-[13px] text-[#555]">{message}</p>
      <button
        className="mt-4 inline-flex h-9 cursor-pointer items-center border border-[#111] bg-[#111] px-5 text-[11px] font-medium tracking-[0.7px] text-white uppercase transition-colors hover:bg-white hover:text-[#111]"
        type="button"
        onClick={onRetry}
      >
        Try again
      </button>
    </div>
  )
}

export default function ProductsPage() {
  const { data, error, isError, isPending, refetch } = useAdminProducts()
  const queryClient = useQueryClient()
  const [activeFilter, setActiveFilter] = useState<ProductFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [formTarget, setFormTarget] = useState<AdminProductRow | 'new' | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<AdminProductRow | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const invalidateProductQueries = () => {
    void queryClient.invalidateQueries({ queryKey: ['admin-products'] })
    void queryClient.invalidateQueries({ queryKey: ['admin-overview'] })
    void queryClient.invalidateQueries({ queryKey: ['products'] })
    void queryClient.invalidateQueries({ queryKey: ['product-detail'] })
    void queryClient.invalidateQueries({ queryKey: ['product-variants'] })
  }

  const saveMutation = useMutation({
    mutationFn: async ({
      id,
      input,
      imageFile,
    }: {
      id: number | null
      input: ProductInput
      imageFile: File | null
    }) => {
      const saved = id === null ? await createProduct(input) : await updateProduct(id, input)
      if (!imageFile) return { imageError: null as string | null }
      try {
        await uploadProductImage(saved.id, imageFile)
        return { imageError: null as string | null }
      } catch (uploadError) {
        return {
          imageError: `The product was saved, but the image upload failed. ${getApiErrorMessage(
            uploadError,
            'Please try again.',
          )}`,
        }
      }
    },
    onMutate: () => {
      setFormError(null)
      setActionError(null)
    },
    onSuccess: (result) => {
      invalidateProductQueries()
      setFormTarget(null)
      if (result.imageError) setActionError(result.imageError)
    },
    onError: (mutationError) => {
      setFormError(
        getApiErrorMessage(mutationError, 'Unable to save the product. Please try again.'),
      )
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteProduct,
    onMutate: () => setDeleteError(null),
    onSuccess: () => {
      invalidateProductQueries()
      setDeleteTarget(null)
    },
    onError: (mutationError) => {
      setDeleteError(
        getApiErrorMessage(mutationError, 'Unable to delete the product. Please try again.'),
      )
    },
  })

  const openCreate = () => {
    setFormError(null)
    setFormTarget('new')
  }

  const openEdit = (product: AdminProductRow) => {
    setFormError(null)
    setFormTarget(product)
  }

  const closeForm = () => {
    setFormTarget(null)
    setFormError(null)
  }

  const submitForm = (input: ProductInput, imageFile: File | null) => {
    if (!formTarget) return
    saveMutation.mutate({
      id: formTarget === 'new' ? null : formTarget.id,
      input,
      imageFile,
    })
  }

  const openDelete = (product: AdminProductRow) => {
    setDeleteError(null)
    setDeleteTarget(product)
  }

  const closeDelete = () => {
    setDeleteTarget(null)
    setDeleteError(null)
  }

  const visibleProducts = useMemo(() => {
    if (!data) return []
    const query = searchQuery.trim().toLowerCase()

    return data.products.filter((product) => {
      const matchesFilter =
        activeFilter === 'all' ||
        (activeFilter === 'in-stock' && product.status === 'active') ||
        (activeFilter === 'low-stock' && product.status === 'low-stock')
      const matchesSearch =
        query.length === 0 ||
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query)
      return matchesFilter && matchesSearch
    })
  }, [activeFilter, data, searchQuery])

  return (
    <div>
      <header className="flex items-center justify-between gap-4 border-b border-[#e5e5e5] pb-6">
        <h1 className="font-serif text-[30px] leading-none font-normal tracking-[-0.4px] text-[#111] md:text-[34px]">
          Products
        </h1>
        <button
          className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 border border-[#111] bg-[#111] px-5 text-[11px] font-medium tracking-[0.8px] text-white uppercase transition-colors hover:bg-white hover:text-[#111] disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!data}
          type="button"
          onClick={openCreate}
        >
          <Plus aria-hidden="true" size={15} strokeWidth={2} />
          Add Product
        </button>
      </header>

      {actionError && (
        <div
          className="mt-5 flex items-start justify-between gap-4 border border-[#bc1c1c] bg-[#fff5f5] px-4 py-3 text-[12px] text-[#bc1c1c]"
          role="alert"
        >
          <p>{actionError}</p>
          <button
            aria-label="Dismiss error"
            className="inline-flex size-5 shrink-0 cursor-pointer items-center justify-center transition-opacity hover:opacity-70"
            type="button"
            onClick={() => setActionError(null)}
          >
            <X aria-hidden="true" size={14} strokeWidth={1.8} />
          </button>
        </div>
      )}

      {isPending ? (
        <ProductsSkeleton />
      ) : isError ? (
        <ProductsError
          message={getApiErrorMessage(error, 'Unable to load products. Please try again.')}
          onRetry={() => void refetch()}
        />
      ) : data ? (
        <>
          <section aria-label="Product summary" className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { label: 'Total Products', value: data.totalProducts },
              { label: 'Discounted', value: data.discountedProducts },
              { label: 'Low Stock', value: data.lowStockProducts },
            ].map((stat) => (
              <article className="border border-[#e5e5e5] bg-white px-6 py-5" key={stat.label}>
                <p className="text-[10px] font-medium tracking-[1.6px] text-[#555] uppercase">
                  {stat.label}
                </p>
                <p className="mt-4 font-serif text-[34px] leading-none text-[#111]">{stat.value}</p>
              </article>
            ))}
          </section>

          <section className="mt-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div aria-label="Filter products" className="flex flex-wrap items-center gap-2" role="group">
                {filterTabs.map((tab) => {
                  const isActive = activeFilter === tab.value
                  return (
                    <button
                      aria-pressed={isActive}
                      className={`${tabBase} ${isActive ? tabActive : tabInactive}`}
                      key={tab.value}
                      type="button"
                      onClick={() => setActiveFilter(tab.value)}
                    >
                      {tab.label}
                    </button>
                  )
                })}
              </div>

              <label className="relative block w-full md:w-64">
                <span className="sr-only">Search products</span>
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#555]"
                  size={15}
                  strokeWidth={1.7}
                />
                <input
                  className="h-9 w-full border border-[#e5e5e5] bg-white pr-3 pl-9 text-[12px] text-[#111] outline-none transition-colors placeholder:text-[#888] focus:border-[#111]"
                  placeholder="Search products..."
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                />
              </label>
            </div>

            <div className="mt-5 overflow-x-auto border border-[#e5e5e5] bg-white">
              <table className="w-full min-w-215 border-collapse text-left">
                <thead>
                  <tr className="bg-[#f7f5f3] text-[10px] font-medium tracking-[1.4px] text-[#555] uppercase">
                    <th className={headerCell}>Product</th>
                    <th className={headerCell}>Category</th>
                    <th className={headerCell}>Price</th>
                    <th className={headerCell}>Discount</th>
                    <th className={headerCell}>Stock</th>
                    <th className={headerCell}>Status</th>
                    <th className={`${headerCell} w-24`}>Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e5e5]">
                  {visibleProducts.length === 0 ? (
                    <tr>
                      <td className="px-5 py-12 text-center text-[12px] text-[#555]" colSpan={7}>
                        {data.products.length === 0
                          ? 'No products yet.'
                          : 'No products match your filters.'}
                      </td>
                    </tr>
                  ) : (
                    visibleProducts.map((row) => (
                      <ProductRow
                        key={row.id}
                        row={row}
                        onDelete={openDelete}
                        onEdit={openEdit}
                      />
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <p className="mt-3 text-[11px] text-[#555]">
              Showing {visibleProducts.length} of {data.products.length} products. Low stock means{' '}
              {LOW_STOCK_THRESHOLD} or fewer units.
            </p>
          </section>
        </>
      ) : null}

      {formTarget && (
        <ProductFormModal
          key={formTarget === 'new' ? 'new' : formTarget.id}
          categories={data?.categories ?? []}
          errorMessage={formError}
          isPending={saveMutation.isPending}
          product={formTarget === 'new' ? null : formTarget}
          onClose={closeForm}
          onSubmit={submitForm}
        />
      )}

      {deleteTarget && (
        <DeleteProductDialog
          errorMessage={deleteError}
          isPending={deleteMutation.isPending}
          product={deleteTarget}
          onCancel={closeDelete}
          onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
        />
      )}
    </div>
  )
}
