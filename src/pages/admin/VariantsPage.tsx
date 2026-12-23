import { useMemo, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import {
  createVariant,
  deleteVariant,
  updateVariant,
  type AdminProductVariant,
  type VariantInput,
} from '../../features/admin/api/variants'
import DeleteVariantDialog from '../../features/admin/components/DeleteVariantDialog'
import VariantFormModal from '../../features/admin/components/VariantFormModal'
import { LOW_STOCK_THRESHOLD } from '../../features/admin/constants'
import { useAdminVariants } from '../../features/admin/hooks/useAdminVariants'
import { getApiErrorMessage } from '../../lib/api-error'
import { formatPriceFixed } from '../../lib/format-price'

type VariantFilter = 'all' | 'active' | 'inactive' | 'low-stock'

const filterTabs: { value: VariantFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'low-stock', label: 'Low Stock' },
]

const statusStyles = {
  active: {
    label: 'Active',
    className: 'border-transparent bg-[#efefef] text-[#111]',
  },
  inactive: {
    label: 'Inactive',
    className: 'border-[#d9d9d9] bg-white text-[#555]',
  },
}

const tabBase =
  'inline-flex h-9 cursor-pointer items-center border px-4 text-[11px] font-medium tracking-[0.7px] uppercase transition-colors'
const tabActive = 'border-[#111] bg-[#111] text-white'
const tabInactive = 'border-[#e5e5e5] bg-white text-[#555] hover:border-[#111] hover:text-[#111]'
const tableCell = 'px-5 py-4 align-middle'
const headerCell = 'px-5 py-3.5 font-medium'

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})

function formatCreatedAt(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : dateFormatter.format(date)
}

interface VariantRowProps {
  variant: AdminProductVariant
  onEdit: (variant: AdminProductVariant) => void
  onDelete: (variant: AdminProductVariant) => void
}

function VariantRow({ variant, onEdit, onDelete }: VariantRowProps) {
  const status = statusStyles[variant.isActive ? 'active' : 'inactive']
  const isLowStock = variant.stockQuantity <= LOW_STOCK_THRESHOLD

  return (
    <tr className="text-[12px] text-[#111] transition-colors hover:bg-[#faf9f7]">
      <td className={`${tableCell} font-medium`}>{variant.sku}</td>
      <td className={tableCell}>{variant.variantName}</td>
      <td className={`${tableCell} tabular-nums`}>{formatPriceFixed(variant.price)}</td>
      <td className={`${tableCell} tabular-nums text-[#555]`}>{formatPriceFixed(variant.cost)}</td>
      <td className={tableCell}>
        <span
          className={`tabular-nums ${isLowStock ? 'font-medium text-[#bc1c1c]' : 'text-[#111]'}`}
        >
          {variant.stockQuantity}
        </span>
      </td>
      <td className={tableCell}>
        <span
          className={`inline-flex items-center border px-2.5 py-1 text-[10px] leading-none font-medium whitespace-nowrap ${status.className}`}
        >
          {status.label}
        </span>
      </td>
      <td className={`${tableCell} whitespace-nowrap text-[#555]`}>
        {formatCreatedAt(variant.createdAt)}
      </td>
      <td className={tableCell}>
        <div className="flex items-center gap-1">
          <button
            aria-label={`Edit ${variant.sku}`}
            className="inline-flex size-8 cursor-pointer items-center justify-center border border-transparent text-[#555] transition-colors hover:border-[#e5e5e5] hover:text-[#111]"
            type="button"
            onClick={() => onEdit(variant)}
          >
            <Pencil aria-hidden="true" size={15} strokeWidth={1.7} />
          </button>
          <button
            aria-label={`Delete ${variant.sku}`}
            className="inline-flex size-8 cursor-pointer items-center justify-center border border-transparent text-[#555] transition-colors hover:border-[#f0caca] hover:text-[#bc1c1c]"
            type="button"
            onClick={() => onDelete(variant)}
          >
            <Trash2 aria-hidden="true" size={15} strokeWidth={1.7} />
          </button>
        </div>
      </td>
    </tr>
  )
}

function VariantsSkeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse">
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((key) => (
          <div className="h-29 border border-[#e5e5e5] bg-[#f7f5f3]" key={key} />
        ))}
      </div>
      <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="h-9 w-80 border border-[#e5e5e5] bg-[#f7f5f3]" />
        <div className="h-9 w-full border border-[#e5e5e5] bg-[#f7f5f3] md:w-72" />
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

function VariantsError({ message, onRetry }: { message: string; onRetry: () => void }) {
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

export default function VariantsPage() {
  const { data, error, isError, isPending, refetch } = useAdminVariants()
  const queryClient = useQueryClient()
  const [activeFilter, setActiveFilter] = useState<VariantFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [formTarget, setFormTarget] = useState<AdminProductVariant | 'new' | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<AdminProductVariant | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const invalidateVariantQueries = () => {
    void queryClient.invalidateQueries({ queryKey: ['admin-variants'] })
    void queryClient.invalidateQueries({ queryKey: ['admin-products'] })
    void queryClient.invalidateQueries({ queryKey: ['admin-overview'] })
    void queryClient.invalidateQueries({ queryKey: ['products'] })
    void queryClient.invalidateQueries({ queryKey: ['product-detail'] })
    void queryClient.invalidateQueries({ queryKey: ['product-variants'] })
  }

  const saveMutation = useMutation({
    mutationFn: ({ id, input }: { id: number | null; input: VariantInput }) =>
      id === null ? createVariant(input) : updateVariant(id, input),
    onMutate: () => setFormError(null),
    onSuccess: () => {
      invalidateVariantQueries()
      setFormTarget(null)
    },
    onError: (mutationError) => {
      setFormError(
        getApiErrorMessage(mutationError, 'Unable to save the variant. Please try again.'),
      )
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteVariant,
    onMutate: () => setDeleteError(null),
    onSuccess: () => {
      invalidateVariantQueries()
      setDeleteTarget(null)
    },
    onError: (mutationError) => {
      setDeleteError(
        getApiErrorMessage(mutationError, 'Unable to delete the variant. Please try again.'),
      )
    },
  })

  const openCreate = () => {
    setFormError(null)
    setFormTarget('new')
  }

  const openEdit = (variant: AdminProductVariant) => {
    setFormError(null)
    setFormTarget(variant)
  }

  const closeForm = () => {
    setFormTarget(null)
    setFormError(null)
  }

  const submitForm = (input: VariantInput) => {
    if (!formTarget) return
    saveMutation.mutate({
      id: formTarget === 'new' ? null : formTarget.id,
      input,
    })
  }

  const openDelete = (variant: AdminProductVariant) => {
    setDeleteError(null)
    setDeleteTarget(variant)
  }

  const closeDelete = () => {
    setDeleteTarget(null)
    setDeleteError(null)
  }

  const visibleVariants = useMemo(() => {
    if (!data) return []
    const query = searchQuery.trim().toLowerCase()

    return data.variants.filter((variant) => {
      const matchesFilter =
        activeFilter === 'all' ||
        (activeFilter === 'active' && variant.isActive) ||
        (activeFilter === 'inactive' && !variant.isActive) ||
        (activeFilter === 'low-stock' && variant.stockQuantity <= LOW_STOCK_THRESHOLD)
      const matchesSearch =
        query.length === 0 ||
        variant.sku.toLowerCase().includes(query) ||
        variant.variantName.toLowerCase().includes(query)
      return matchesFilter && matchesSearch
    })
  }, [activeFilter, data, searchQuery])

  return (
    <div>
      <header className="flex items-center justify-between gap-4 border-b border-[#e5e5e5] pb-6">
        <h1 className="font-serif text-[30px] leading-none font-normal tracking-[-0.4px] text-[#111] md:text-[34px]">
          Product Variants
        </h1>
        <button
          className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 border border-[#111] bg-[#111] px-5 text-[11px] font-medium tracking-[0.8px] text-white uppercase transition-colors hover:bg-white hover:text-[#111] disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!data}
          type="button"
          onClick={openCreate}
        >
          <Plus aria-hidden="true" size={15} strokeWidth={2} />
          Add Variant
        </button>
      </header>

      {isPending ? (
        <VariantsSkeleton />
      ) : isError ? (
        <VariantsError
          message={getApiErrorMessage(error, 'Unable to load variants. Please try again.')}
          onRetry={() => void refetch()}
        />
      ) : data ? (
        <>
          <section aria-label="Variant summary" className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { label: 'Total Variants', value: data.totalVariants },
              { label: 'Active', value: data.activeVariants },
              { label: 'Low Stock', value: data.lowStockVariants },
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
              <div aria-label="Filter variants" className="flex flex-wrap items-center gap-2" role="group">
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

              <label className="relative block w-full md:w-72">
                <span className="sr-only">Search variants</span>
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#555]"
                  size={15}
                  strokeWidth={1.7}
                />
                <input
                  className="h-9 w-full border border-[#e5e5e5] bg-white pr-3 pl-9 text-[12px] text-[#111] outline-none transition-colors placeholder:text-[#888] focus:border-[#111]"
                  placeholder="Search by SKU or variant name..."
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                />
              </label>
            </div>

            <div className="mt-5 overflow-x-auto border border-[#e5e5e5] bg-white">
              <table className="w-full min-w-240 border-collapse text-left">
                <thead>
                  <tr className="bg-[#f7f5f3] text-[10px] font-medium tracking-[1.4px] text-[#555] uppercase">
                    <th className={headerCell}>SKU</th>
                    <th className={headerCell}>Variant Name</th>
                    <th className={headerCell}>Price</th>
                    <th className={headerCell}>Cost</th>
                    <th className={headerCell}>Stock</th>
                    <th className={headerCell}>Status</th>
                    <th className={headerCell}>Created</th>
                    <th className={`${headerCell} w-16`}>Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e5e5]">
                  {visibleVariants.length === 0 ? (
                    <tr>
                      <td className="px-5 py-12 text-center text-[12px] text-[#555]" colSpan={8}>
                        {data.variants.length === 0
                          ? 'No variants yet.'
                          : 'No variants match your filters.'}
                      </td>
                    </tr>
                  ) : (
                    visibleVariants.map((variant) => (
                      <VariantRow
                        key={variant.id}
                        variant={variant}
                        onDelete={openDelete}
                        onEdit={openEdit}
                      />
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <p className="mt-3 text-[11px] text-[#555]">
              Showing {visibleVariants.length} of {data.variants.length} variants. Low stock means{' '}
              {LOW_STOCK_THRESHOLD} or fewer units.
            </p>
          </section>
        </>
      ) : null}

      {formTarget && (
        <VariantFormModal
          key={formTarget === 'new' ? 'new' : formTarget.id}
          errorMessage={formError}
          isPending={saveMutation.isPending}
          products={data?.products ?? []}
          variant={formTarget === 'new' ? null : formTarget}
          onClose={closeForm}
          onSubmit={submitForm}
        />
      )}

      {deleteTarget && (
        <DeleteVariantDialog
          errorMessage={deleteError}
          isPending={deleteMutation.isPending}
          variant={deleteTarget}
          onCancel={closeDelete}
          onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
        />
      )}
    </div>
  )
}
