import { useMemo, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Search } from 'lucide-react'
import {
  restockVariant,
  type AdminInventoryRow,
  type InventoryReason,
  type RestockInput,
} from '../../features/admin/api/inventory'
import RestockModal from '../../features/admin/components/RestockModal'
import { LOW_STOCK_THRESHOLD } from '../../features/admin/constants'
import { useAdminInventory } from '../../features/admin/hooks/useAdminInventory'
import { getApiErrorMessage } from '../../lib/api-error'

type InventoryFilter = 'all' | 'restock' | 'order' | 'adjustment'

const filterTabs: { value: InventoryFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'restock', label: 'Restock' },
  { value: 'order', label: 'Order' },
  { value: 'adjustment', label: 'Adjustment' },
]

const reasonLabels: Record<InventoryReason, string> = {
  sale: 'Order',
  returned: 'Returned',
  restock: 'Restock',
  adjustment: 'Adjustment',
  damage: 'Damage',
  cancellation: 'Cancellation',
}

function matchesFilter(reason: InventoryReason, filter: InventoryFilter) {
  if (filter === 'all') return true
  if (filter === 'order') return reason === 'sale'
  return reason === filter
}

function reasonBadgeClass(reason: InventoryReason) {
  return reason === 'restock'
    ? 'border-transparent bg-[#efefef] font-semibold text-[#111]'
    : 'border-[#d9d9d9] bg-white text-[#555]'
}

const tabBase =
  'inline-flex h-9 cursor-pointer items-center border px-4 text-[11px] font-medium tracking-[0.7px] uppercase transition-colors'
const tabActive = 'border-[#111] bg-[#111] text-white'
const tabInactive = 'border-[#e5e5e5] bg-white text-[#555] hover:border-[#111] hover:text-[#111]'
const tableCell = 'px-5 py-4 align-middle'
const headerCell = 'px-5 py-3.5 font-medium'

function formatCreatedAt(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  const pad = (part: number) => String(part).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function InventoryRow({ row }: { row: AdminInventoryRow }) {
  const isNegative = row.changeQty < 0

  return (
    <tr className="text-[12px] text-[#111] transition-colors hover:bg-[#faf9f7]">
      <td className={`${tableCell} font-medium`}>{row.variantLabel}</td>
      <td className={tableCell}>
        <span className={`font-medium tabular-nums ${isNegative ? 'text-[#bc1c1c]' : 'text-[#111]'}`}>
          {isNegative ? row.changeQty : `+${row.changeQty}`}
        </span>
      </td>
      <td className={tableCell}>
        <span
          className={`inline-flex items-center border px-2.5 py-1 text-[10px] leading-none font-medium whitespace-nowrap ${reasonBadgeClass(row.reason)}`}
        >
          {reasonLabels[row.reason] ?? row.reason}
        </span>
      </td>
      <td className={`${tableCell} tabular-nums`}>
        {row.orderId === null ? (
          <span className="text-[#555]">—</span>
        ) : (
          `#${row.orderId}`
        )}
      </td>
      <td className={`${tableCell} text-[#555]`}>{row.createdByName}</td>
      <td className={`${tableCell} text-[#555]`}>
        {row.note === null || row.note.length === 0 ? '—' : row.note}
      </td>
      <td className={`${tableCell} whitespace-nowrap tabular-nums text-[#555]`}>
        {formatCreatedAt(row.createdAt)}
      </td>
    </tr>
  )
}

function InventorySkeleton() {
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

function InventoryError({ message, onRetry }: { message: string; onRetry: () => void }) {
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

export default function InventoryPage() {
  const { data, error, isError, isPending, refetch } = useAdminInventory()
  const queryClient = useQueryClient()
  const [activeFilter, setActiveFilter] = useState<InventoryFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [restockOpen, setRestockOpen] = useState(false)
  const [restockError, setRestockError] = useState<string | null>(null)

  const restockMutation = useMutation({
    mutationFn: restockVariant,
    onMutate: () => setRestockError(null),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin-inventory'] })
      void queryClient.invalidateQueries({ queryKey: ['admin-variants'] })
      void queryClient.invalidateQueries({ queryKey: ['admin-products'] })
      void queryClient.invalidateQueries({ queryKey: ['admin-overview'] })
      void queryClient.invalidateQueries({ queryKey: ['products'] })
      void queryClient.invalidateQueries({ queryKey: ['product-detail'] })
      void queryClient.invalidateQueries({ queryKey: ['product-variants'] })
      setRestockOpen(false)
    },
    onError: (mutationError) => {
      setRestockError(
        getApiErrorMessage(mutationError, 'Unable to restock the variant. Please try again.'),
      )
    },
  })

  const openRestock = () => {
    setRestockError(null)
    setRestockOpen(true)
  }

  const closeRestock = () => {
    setRestockOpen(false)
    setRestockError(null)
  }

  const submitRestock = (input: RestockInput) => {
    restockMutation.mutate(input)
  }

  const visibleRows = useMemo(() => {
    if (!data) return []
    const query = searchQuery.trim().toLowerCase()

    return data.rows.filter((row) => {
      if (!matchesFilter(row.reason, activeFilter)) return false
      if (query.length === 0) return true

      const orderId = row.orderId === null ? '' : `#${row.orderId}`
      return (
        row.variantLabel.toLowerCase().includes(query) ||
        String(row.variantId).includes(query) ||
        orderId.includes(query) ||
        (row.orderId !== null && String(row.orderId).includes(query)) ||
        row.createdByName.toLowerCase().includes(query) ||
        String(row.createdBy).includes(query)
      )
    })
  }, [activeFilter, data, searchQuery])

  return (
    <div>
      <header className="-mx-5 -mt-8 flex items-center justify-between gap-4 border-b border-[#e5e5e5] bg-gradient-to-b from-[#f7f5f3] to-white px-5 pt-8 pb-6 md:-mx-8 md:-mt-10 md:px-8 md:pt-10">
        <h1 className="font-serif text-[30px] leading-none font-normal tracking-[-0.4px] text-[#111] md:text-[34px]">
          Inventory
        </h1>
        <button
          className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 border border-[#111] bg-[#111] px-5 text-[11px] font-medium tracking-[0.8px] text-white uppercase transition-colors hover:bg-white hover:text-[#111] disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!data}
          type="button"
          onClick={openRestock}
        >
          <Plus aria-hidden="true" size={15} strokeWidth={2} />
          Restock
        </button>
      </header>

      {isPending ? (
        <InventorySkeleton />
      ) : isError ? (
        <InventoryError
          message={getApiErrorMessage(error, 'Unable to load inventory. Please try again.')}
          onRetry={() => void refetch()}
        />
      ) : data ? (
        <>
          <section aria-label="Inventory summary" className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { label: 'Total Units', value: data.totalUnits },
              { label: 'Low Stock', value: data.lowStock },
              { label: 'Out of Stock', value: data.outOfStock },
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
              <div aria-label="Filter inventory" className="flex flex-wrap items-center gap-2" role="group">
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
                <span className="sr-only">Search inventory</span>
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#555]"
                  size={15}
                  strokeWidth={1.7}
                />
                <input
                  className="h-9 w-full border border-[#e5e5e5] bg-white pr-3 pl-9 text-[12px] text-[#111] outline-none transition-colors placeholder:text-[#888] focus:border-[#111]"
                  placeholder="Search variant, order, or user..."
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
                    <th className={headerCell}>Variant ID</th>
                    <th className={headerCell}>Change Qty</th>
                    <th className={headerCell}>Reason</th>
                    <th className={headerCell}>Order ID</th>
                    <th className={headerCell}>Created By</th>
                    <th className={headerCell}>Note</th>
                    <th className={headerCell}>Created At</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e5e5]">
                  {visibleRows.length === 0 ? (
                    <tr>
                      <td className="px-5 py-12 text-center text-[12px] text-[#555]" colSpan={7}>
                        {data.rows.length === 0
                          ? 'No inventory movements yet.'
                          : 'No inventory movements match your filters.'}
                      </td>
                    </tr>
                  ) : (
                    visibleRows.map((row) => <InventoryRow key={row.id} row={row} />)
                  )}
                </tbody>
              </table>
            </div>

            <p className="mt-3 text-[11px] text-[#555]">
              Showing {visibleRows.length} of {data.rows.length} movements. Low stock means{' '}
              {LOW_STOCK_THRESHOLD} or fewer units.
            </p>
          </section>
        </>
      ) : null}

      {restockOpen && (
        <RestockModal
          errorMessage={restockError}
          isPending={restockMutation.isPending}
          variants={data?.variants ?? []}
          onClose={closeRestock}
          onSubmit={submitRestock}
        />
      )}
    </div>
  )
}
