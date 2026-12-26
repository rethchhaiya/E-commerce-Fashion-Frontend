import { useMemo, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { PRODUCT_IMAGE_PLACEHOLDER } from '../../features/catalog/constants'
import {
  createOrderItem,
  deleteOrderItem,
  updateOrderItem,
  type AdminOrderItemInput,
  type AdminOrderItemRow,
} from '../../features/admin/api/order-items'
import DeleteOrderItemDialog from '../../features/admin/components/DeleteOrderItemDialog'
import OrderItemFormModal from '../../features/admin/components/OrderItemFormModal'
import { useAdminOrderItems } from '../../features/admin/hooks/useAdminOrderItems'
import type { OrderStatus } from '../../features/admin/types/admin'
import { getApiErrorMessage } from '../../lib/api-error'
import { formatPrice } from '../../lib/format-price'

type OrderItemFilter = 'all' | 'paid' | 'shipped' | 'pending'

const filterTabs: { value: OrderItemFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'paid', label: 'Paid' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'pending', label: 'Pending' },
]

const PAGE_SIZE = 5

const statusBadgeStyles: Record<string, string> = {
  paid: 'border-transparent bg-[#efefef] text-[#111]',
  shipped: 'border-transparent bg-[#efefef] text-[#111]',
  pending: 'border-[#d9d9d9] bg-white text-[#555]',
}

const tabBase =
  'inline-flex h-9 cursor-pointer items-center border px-4 text-[11px] font-medium tracking-[0.7px] uppercase transition-colors'
const tabActive = 'border-[#111] bg-[#111] text-white'
const tabInactive = 'border-[#e5e5e5] bg-white text-[#555] hover:border-[#111] hover:text-[#111]'
const pagerBase =
  'inline-flex h-8 min-w-8 cursor-pointer items-center justify-center border px-2 text-[11px] font-medium tabular-nums transition-colors disabled:cursor-not-allowed disabled:opacity-40'
const pagerActive = 'border-[#111] bg-[#111] text-white'
const pagerInactive = 'border-[#e5e5e5] bg-white text-[#555] hover:border-[#111] hover:text-[#111]'
const headerCell = 'px-5 py-3.5 font-medium'
const tableCell = 'px-5 py-4 align-middle'

function getPageNumbers(currentPage: number, totalPages: number): (number | 'ellipsis')[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1)

  const pages: (number | 'ellipsis')[] = [1]
  const start = Math.max(2, currentPage - 1)
  const end = Math.min(totalPages - 1, currentPage + 1)

  if (start > 2) pages.push('ellipsis')
  for (let page = start; page <= end; page += 1) pages.push(page)
  if (end < totalPages - 1) pages.push('ellipsis')
  pages.push(totalPages)

  return pages
}

function statusLabel(status: OrderStatus) {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex items-center border px-2.5 py-1 text-[10px] leading-none font-medium whitespace-nowrap ${
        statusBadgeStyles[status] ?? 'border-[#d9d9d9] bg-white text-[#555]'
      }`}
    >
      {statusLabel(status)}
    </span>
  )
}

interface OrderItemRowProps {
  item: AdminOrderItemRow
  onEdit: (item: AdminOrderItemRow) => void
  onDelete: (item: AdminOrderItemRow) => void
}

function OrderItemRow({ item, onEdit, onDelete }: OrderItemRowProps) {
  return (
    <tr className="text-[12px] text-[#111] transition-colors hover:bg-[#faf9f7]">
      <td className={`${tableCell} font-medium whitespace-nowrap`}>#{item.orderId}</td>
      <td className={tableCell}>
        <div className="flex items-center gap-3.5">
          <img
            alt={item.productName}
            className="h-11 w-11 shrink-0 border border-[#e5e5e5] bg-[#f7f5f3] object-cover"
            decoding="async"
            src={item.imageUrl ?? PRODUCT_IMAGE_PLACEHOLDER}
          />
          <div className="min-w-0">
            <p className="font-medium">{item.productName}</p>
            {item.variantName.length > 0 && (
              <p className="mt-0.5 text-[11px] text-[#555]">{item.variantName}</p>
            )}
          </div>
        </div>
      </td>
      <td className={tableCell}>
        <p className="whitespace-nowrap text-[#111]">{item.sku}</p>
        <p className="mt-0.5 text-[11px] text-[#555]">#{item.variantId}</p>
      </td>
      <td className={`${tableCell} tabular-nums`}>{item.quantity}</td>
      <td className={`${tableCell} whitespace-nowrap tabular-nums`}>
        {formatPrice(item.unitPrice)}
      </td>
      <td className={tableCell}>
        {item.discountPercentage > 0 ? (
          <span className="inline-flex items-center border border-transparent bg-[#bc1c1c] px-2.5 py-1 text-[10px] leading-none font-bold text-white">
            -{item.discountPercentage}%
          </span>
        ) : (
          <span className="text-[#555]">—</span>
        )}
      </td>
      <td className={`${tableCell} whitespace-nowrap tabular-nums font-medium`}>
        {formatPrice(item.lineTotal)}
      </td>
      <td className={tableCell}>
        {item.status ? (
          <StatusBadge status={item.status} />
        ) : (
          <span className="text-[#555]">—</span>
        )}
      </td>
      <td className={tableCell}>
        <div className="flex items-center gap-1">
          <button
            aria-label={`Edit item ${item.id} on order ${item.orderId}`}
            className="inline-flex size-8 cursor-pointer items-center justify-center border border-transparent text-[#555] transition-colors hover:border-[#e5e5e5] hover:text-[#111]"
            type="button"
            onClick={() => onEdit(item)}
          >
            <Pencil aria-hidden="true" size={15} strokeWidth={1.7} />
          </button>
          <button
            aria-label={`Delete item ${item.id} on order ${item.orderId}`}
            className="inline-flex size-8 cursor-pointer items-center justify-center border border-transparent text-[#555] transition-colors hover:border-[#f0caca] hover:text-[#bc1c1c]"
            type="button"
            onClick={() => onDelete(item)}
          >
            <Trash2 aria-hidden="true" size={15} strokeWidth={1.7} />
          </button>
        </div>
      </td>
    </tr>
  )
}

function OrderItemsSkeleton() {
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
          <div className="h-19 border-t border-[#e5e5e5] bg-white" key={key} />
        ))}
      </div>
    </div>
  )
}

function OrderItemsError({ message, onRetry }: { message: string; onRetry: () => void }) {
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

export default function OrderItemsPage() {
  const { data, error, isError, isPending, refetch } = useAdminOrderItems()
  const queryClient = useQueryClient()
  const [activeFilter, setActiveFilter] = useState<OrderItemFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [page, setPage] = useState(1)
  const [formTarget, setFormTarget] = useState<AdminOrderItemRow | 'new' | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<AdminOrderItemRow | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const invalidateOrderItemQueries = () => {
    void queryClient.invalidateQueries({ queryKey: ['admin-order-items'] })
    void queryClient.invalidateQueries({ queryKey: ['admin-orders'] })
    void queryClient.invalidateQueries({ queryKey: ['admin-overview'] })
    void queryClient.invalidateQueries({ queryKey: ['admin-inventory'] })
    void queryClient.invalidateQueries({ queryKey: ['admin-variants'] })
    void queryClient.invalidateQueries({ queryKey: ['admin-products'] })
    void queryClient.invalidateQueries({ queryKey: ['products'] })
    void queryClient.invalidateQueries({ queryKey: ['product-detail'] })
    void queryClient.invalidateQueries({ queryKey: ['product-variants'] })
  }

  const saveMutation = useMutation({
    mutationFn: ({ id, input }: { id: number | null; input: AdminOrderItemInput }) =>
      id === null ? createOrderItem(input) : updateOrderItem(id, input),
    onMutate: () => setFormError(null),
    onSuccess: () => {
      invalidateOrderItemQueries()
      setFormTarget(null)
    },
    onError: (mutationError) => {
      setFormError(
        getApiErrorMessage(mutationError, 'Unable to save the order item. Please try again.'),
      )
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteOrderItem,
    onMutate: () => setDeleteError(null),
    onSuccess: () => {
      invalidateOrderItemQueries()
      setDeleteTarget(null)
    },
    onError: (mutationError) => {
      setDeleteError(
        getApiErrorMessage(mutationError, 'Unable to delete the order item. Please try again.'),
      )
    },
  })

  const openCreate = () => {
    setFormError(null)
    setFormTarget('new')
  }

  const openEdit = (item: AdminOrderItemRow) => {
    setFormError(null)
    setFormTarget(item)
  }

  const closeForm = () => {
    setFormTarget(null)
    setFormError(null)
  }

  const submitForm = (input: AdminOrderItemInput) => {
    if (!formTarget) return
    saveMutation.mutate({
      id: formTarget === 'new' ? null : formTarget.id,
      input,
    })
  }

  const openDelete = (item: AdminOrderItemRow) => {
    setDeleteError(null)
    setDeleteTarget(item)
  }

  const closeDelete = () => {
    setDeleteTarget(null)
    setDeleteError(null)
  }

  const visibleItems = useMemo(() => {
    if (!data) return []
    const query = searchQuery.trim().toLowerCase()

    return data.items.filter((item) => {
      const matchesFilter = activeFilter === 'all' || item.status === activeFilter
      if (!matchesFilter) return false
      if (query.length === 0) return true

      return (
        `#${item.orderId}`.includes(query) ||
        String(item.orderId).includes(query) ||
        String(item.variantId).includes(query) ||
        item.sku.toLowerCase().includes(query) ||
        item.variantName.toLowerCase().includes(query) ||
        item.productName.toLowerCase().includes(query)
      )
    })
  }, [activeFilter, data, searchQuery])

  const totalPages = Math.max(1, Math.ceil(visibleItems.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const startIndex = (currentPage - 1) * PAGE_SIZE
  const paginatedItems = visibleItems.slice(startIndex, startIndex + PAGE_SIZE)
  const rangeStart = visibleItems.length === 0 ? 0 : startIndex + 1
  const rangeEnd = Math.min(startIndex + PAGE_SIZE, visibleItems.length)

  return (
    <div>
      <header className="-mx-5 -mt-8 flex items-center justify-between gap-4 border-b border-[#e5e5e5] bg-linear-to-b from-[#f7f5f3] to-white px-5 pt-8 pb-6 md:-mx-8 md:-mt-10 md:px-8 md:pt-10">
        <h1 className="font-serif text-[30px] leading-none font-normal tracking-[-0.4px] text-[#111] md:text-[34px]">
          Order Items
        </h1>
        <button
          className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 border border-[#111] bg-[#111] px-5 text-[11px] font-medium tracking-[0.8px] text-white uppercase transition-colors hover:bg-white hover:text-[#111] disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!data}
          type="button"
          onClick={openCreate}
        >
          <Plus aria-hidden="true" size={15} strokeWidth={2} />
          Add Item
        </button>
      </header>

      {isPending ? (
        <OrderItemsSkeleton />
      ) : isError ? (
        <OrderItemsError
          message={getApiErrorMessage(error, 'Unable to load order items. Please try again.')}
          onRetry={() => void refetch()}
        />
      ) : data ? (
        <>
          <section aria-label="Order items summary" className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { label: 'Line Items', value: data.totalLineItems },
              { label: 'Units Sold', value: data.totalUnits },
              { label: 'Gross Total', value: formatPrice(data.grossTotal) },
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
              <div aria-label="Filter order items" className="flex flex-wrap items-center gap-2" role="group">
                {filterTabs.map((tab) => {
                  const isActive = activeFilter === tab.value
                  return (
                    <button
                      aria-pressed={isActive}
                      className={`${tabBase} ${isActive ? tabActive : tabInactive}`}
                      key={tab.value}
                      type="button"
                      onClick={() => {
                        setActiveFilter(tab.value)
                        setPage(1)
                      }}
                    >
                      {tab.label}
                    </button>
                  )
                })}
              </div>

              <label className="relative block w-full md:w-72">
                <span className="sr-only">Search order items</span>
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#555]"
                  size={15}
                  strokeWidth={1.7}
                />
                <input
                  className="h-9 w-full border border-[#e5e5e5] bg-white pr-3 pl-9 text-[12px] text-[#111] outline-none transition-colors placeholder:text-[#888] focus:border-[#111]"
                  placeholder="Search order, variant, or product..."
                  type="search"
                  value={searchQuery}
                  onChange={(event) => {
                    setSearchQuery(event.target.value)
                    setPage(1)
                  }}
                />
              </label>
            </div>

            <div className="mt-5 overflow-x-auto border border-[#e5e5e5] bg-white">
              <table className="w-full min-w-220 border-collapse text-left">
                <thead>
                  <tr className="bg-[#f7f5f3] text-[10px] font-medium tracking-[1.4px] text-[#555] uppercase">
                    <th className={headerCell}>Order ID</th>
                    <th className={headerCell}>Product</th>
                    <th className={headerCell}>Variant ID</th>
                    <th className={headerCell}>Qty</th>
                    <th className={headerCell}>Unit Price</th>
                    <th className={headerCell}>Discount</th>
                    <th className={headerCell}>Total</th>
                    <th className={headerCell}>Status</th>
                    <th className={`${headerCell} w-16`}>Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e5e5]">
                  {visibleItems.length === 0 ? (
                    <tr>
                      <td className="px-5 py-12 text-center text-[12px] text-[#555]" colSpan={9}>
                        {data.items.length === 0
                          ? 'No order items yet.'
                          : 'No order items match your filters.'}
                      </td>
                    </tr>
                  ) : (
                    paginatedItems.map((item) => (
                      <OrderItemRow
                        item={item}
                        key={item.id}
                        onDelete={openDelete}
                        onEdit={openEdit}
                      />
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-3 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <p className="text-[11px] text-[#555]">
                Showing {rangeStart}–{rangeEnd} of {visibleItems.length} line items ({data.items.length}{' '}
                total). Discount shows the product's current discount percentage.
              </p>

              {totalPages > 1 && (
                <nav aria-label="Order items pagination" className="flex flex-wrap items-center gap-1">
                  <button
                    className={`${pagerBase} ${pagerInactive} px-3 tracking-[0.7px] uppercase`}
                    disabled={currentPage === 1}
                    type="button"
                    onClick={() => setPage(currentPage - 1)}
                  >
                    Previous
                  </button>
                  {getPageNumbers(currentPage, totalPages).map((pageNumber, index) =>
                    pageNumber === 'ellipsis' ? (
                      <span
                        className="inline-flex h-8 min-w-8 items-center justify-center px-1 text-[11px] text-[#555]"
                        key={`ellipsis-${index}`}
                      >
                        …
                      </span>
                    ) : (
                      <button
                        aria-current={pageNumber === currentPage ? 'page' : undefined}
                        aria-label={`Page ${pageNumber}`}
                        className={`${pagerBase} ${
                          pageNumber === currentPage ? pagerActive : pagerInactive
                        }`}
                        key={pageNumber}
                        type="button"
                        onClick={() => setPage(pageNumber)}
                      >
                        {pageNumber}
                      </button>
                    ),
                  )}
                  <button
                    className={`${pagerBase} ${pagerInactive} px-3 tracking-[0.7px] uppercase`}
                    disabled={currentPage === totalPages}
                    type="button"
                    onClick={() => setPage(currentPage + 1)}
                  >
                    Next
                  </button>
                </nav>
              )}
            </div>
          </section>
        </>
      ) : null}

      {formTarget && data && (
        <OrderItemFormModal
          key={formTarget === 'new' ? 'new' : formTarget.id}
          errorMessage={formError}
          isPending={saveMutation.isPending}
          item={formTarget === 'new' ? null : formTarget}
          orders={data.orders}
          products={data.products}
          variants={data.variants}
          onClose={closeForm}
          onSubmit={submitForm}
        />
      )}

      {deleteTarget && (
        <DeleteOrderItemDialog
          errorMessage={deleteError}
          isPending={deleteMutation.isPending}
          item={deleteTarget}
          onCancel={closeDelete}
          onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
        />
      )}
    </div>
  )
}
