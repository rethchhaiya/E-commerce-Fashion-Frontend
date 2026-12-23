import { useMemo, useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { isStockApplied } from '../../features/admin/api/orders'
import { useAdminOrders } from '../../features/admin/hooks/useAdminOrders'
import type { AdminOrder, OrderStatus } from '../../features/admin/types/admin'
import { getApiErrorMessage } from '../../lib/api-error'
import { formatPrice } from '../../lib/format-price'

type OrderFilter = 'all' | 'paid' | 'shipped' | 'pending'

const filterTabs: { value: OrderFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'paid', label: 'Paid' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'pending', label: 'Pending' },
]

const statusBadgeStyles: Record<string, string> = {
  paid: 'border-transparent bg-[#efefef] text-[#111]',
  shipped: 'border-transparent bg-[#efefef] text-[#111]',
  pending: 'border-[#d9d9d9] bg-white text-[#555]',
}

const tabBase =
  'inline-flex h-9 cursor-pointer items-center border px-4 text-[11px] font-medium tracking-[0.7px] uppercase transition-colors'
const tabActive = 'border-[#111] bg-[#111] text-white'
const tabInactive = 'border-[#e5e5e5] bg-white text-[#555] hover:border-[#111] hover:text-[#111]'
const headerCell = 'px-5 py-3.5 font-medium'
const labelClass = 'text-[10px] font-medium tracking-[1.2px] text-[#555] uppercase'
const valueClass = 'mt-1.5 text-[12px] break-words text-[#111]'

function pad(part: number) {
  return String(part).padStart(2, '0')
}

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function formatDateTime(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return `${formatDate(value)} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function statusLabel(status: string) {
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

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className={labelClass}>{label}</p>
      <p className={valueClass}>{value}</p>
    </div>
  )
}

interface OrderRowProps {
  order: AdminOrder
  isSelected: boolean
  onSelect: (id: number) => void
}

function OrderRow({ order, isSelected, onSelect }: OrderRowProps) {
  return (
    <tr
      aria-selected={isSelected}
      className={`cursor-pointer text-[12px] text-[#111] transition-colors ${
        isSelected ? 'bg-[#f7f5f3]' : 'hover:bg-[#faf9f7]'
      }`}
      tabIndex={0}
      onClick={() => onSelect(order.id)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect(order.id)
        }
      }}
    >
      <td className="px-5 py-4 align-middle font-medium">
        {order.customer?.userName ?? `Customer #${order.customerId}`}
      </td>
      <td className="px-5 py-4 align-middle">
        <StatusBadge status={order.status} />
      </td>
      <td className="px-5 py-4 align-middle tabular-nums">{formatPrice(order.total)}</td>
      <td className="px-5 py-4 align-middle">{isStockApplied(order) ? 'Yes' : 'No'}</td>
      <td className="px-5 py-4 align-middle whitespace-nowrap tabular-nums text-[#555]">
        {formatDate(order.createdAt)}
      </td>
    </tr>
  )
}

function OrderDetailPanel({ order }: { order: AdminOrder }) {
  const discount = Number(order.discount ?? 0)

  return (
    <aside aria-label="Order details" className="border border-[#e5e5e5] bg-white">
      <header className="flex items-center justify-between gap-4 border-b border-[#e5e5e5] px-6 py-5">
        <h2 className="font-serif text-[20px] leading-none font-normal text-[#111]">
          Order Details
        </h2>
        <StatusBadge status={order.status} />
      </header>

      <section className="grid grid-cols-2 gap-x-6 gap-y-5 border-b border-[#e5e5e5] px-6 py-5">
        <DetailField
          label="Customer"
          value={order.customer?.userName ?? `Customer #${order.customerId}`}
        />
        <DetailField
          label="Address ID"
          value={order.shippingAddressId === null ? '—' : `ADDR-${order.shippingAddressId}`}
        />
        <DetailField label="Recipient" value={order.shippingRecipientName || '—'} />
        <DetailField label="Phone" value={order.shippingPhone || '—'} />
        <div className="col-span-2">
          <DetailField label="Address Line" value={order.shippingAddressLine || '—'} />
        </div>
        <DetailField label="City" value={order.shippingCity || '—'} />
        <DetailField label="Province" value={order.shippingProvince || '—'} />
      </section>

      <section className="border-b border-[#e5e5e5] px-6 py-5">
        <div className="flex items-center justify-between gap-4 text-[12px]">
          <span className="text-[#555]">Subtotal</span>
          <span className="tabular-nums text-[#111]">{formatPrice(order.subtotal)}</span>
        </div>
        <div className="mt-3 flex items-center justify-between gap-4 text-[12px]">
          <span className="text-[#555]">Discount</span>
          <span
            className={`tabular-nums ${discount > 0 ? 'text-[#bc1c1c]' : 'text-[#555]'}`}
          >
            {discount > 0 ? `-${formatPrice(discount)}` : formatPrice(discount)}
          </span>
        </div>
        <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-[#e5e5e5] pt-4">
          <span className="text-[10px] font-medium tracking-[1.2px] text-[#555] uppercase">
            Total
          </span>
          <span className="text-[17px] font-medium tabular-nums text-[#111]">
            {formatPrice(order.total)}
          </span>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-x-6 gap-y-5 px-6 py-5">
        <DetailField label="Stock Applied" value={isStockApplied(order) ? 'Yes' : 'No'} />
        <DetailField label="Created At" value={formatDateTime(order.createdAt)} />
        <DetailField label="Updated At" value={formatDateTime(order.updatedAt)} />
      </section>
    </aside>
  )
}

function OrdersSkeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse">
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((key) => (
          <div className="h-29 border border-[#e5e5e5] bg-[#f7f5f3]" key={key} />
        ))}
      </div>
      <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="h-9 w-64 border border-[#e5e5e5] bg-[#f7f5f3]" />
        <div className="h-9 w-full border border-[#e5e5e5] bg-[#f7f5f3] md:w-72" />
      </div>
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="h-80 border border-[#e5e5e5] bg-[#f7f5f3] lg:col-span-7" />
        <div className="h-96 border border-[#e5e5e5] bg-[#f7f5f3] lg:col-span-5" />
      </div>
    </div>
  )
}

function OrdersError({ message, onRetry }: { message: string; onRetry: () => void }) {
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

export default function OrdersPage() {
  const { data, error, isError, isPending, refetch } = useAdminOrders()
  const [activeFilter, setActiveFilter] = useState<OrderFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null)

  const visibleOrders = useMemo(() => {
    if (!data) return []
    const query = searchQuery.trim().toLowerCase()

    return data.orders.filter((order) => {
      const matchesFilter = activeFilter === 'all' || order.status === activeFilter
      if (!matchesFilter) return false
      if (query.length === 0) return true

      const customer = order.customer?.userName ?? ''
      return (
        customer.toLowerCase().includes(query) || order.shippingCity.toLowerCase().includes(query)
      )
    })
  }, [activeFilter, data, searchQuery])

  const selectedOrder = useMemo(() => {
    const selected = visibleOrders.find((order) => order.id === selectedOrderId)
    return selected ?? visibleOrders[0] ?? null
  }, [selectedOrderId, visibleOrders])

  return (
    <div>
      <header className="-mx-5 -mt-8 flex items-center justify-between gap-4 border-b border-[#e5e5e5] bg-linear-to-b from-[#f7f5f3] to-white px-5 pt-8 pb-6 md:-mx-8 md:-mt-10 md:px-8 md:pt-10">
        <h1 className="font-serif text-[30px] leading-none font-normal tracking-[-0.4px] text-[#111] md:text-[34px]">
          Orders
        </h1>
        <button
          className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 border border-[#111] bg-[#111] px-5 text-[11px] font-medium tracking-[0.8px] text-white uppercase transition-colors hover:bg-white hover:text-[#111] disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!data}
          type="button"
        >
          <Plus aria-hidden="true" size={15} strokeWidth={2} />
          New Order
        </button>
      </header>

      {isPending ? (
        <OrdersSkeleton />
      ) : isError ? (
        <OrdersError
          message={getApiErrorMessage(error, 'Unable to load orders. Please try again.')}
          onRetry={() => void refetch()}
        />
      ) : data ? (
        <>
          <section aria-label="Order summary" className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { label: 'Total Orders', value: data.totalOrders },
              { label: 'Pending', value: data.pendingOrders },
              { label: 'Stock Applied', value: data.stockAppliedOrders },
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
              <div aria-label="Filter orders" className="flex flex-wrap items-center gap-2" role="group">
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
                <span className="sr-only">Search orders</span>
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#555]"
                  size={15}
                  strokeWidth={1.7}
                />
                <input
                  className="h-9 w-full border border-[#e5e5e5] bg-white pr-3 pl-9 text-[12px] text-[#111] outline-none transition-colors placeholder:text-[#888] focus:border-[#111]"
                  placeholder="Search customer or city..."
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                />
              </label>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="overflow-x-auto border border-[#e5e5e5] bg-white lg:col-span-7">
                <table className="w-full min-w-120 border-collapse text-left">
                  <thead>
                    <tr className="bg-[#f7f5f3] text-[10px] font-medium tracking-[1.4px] text-[#555] uppercase">
                      <th className={headerCell}>Customer</th>
                      <th className={headerCell}>Status</th>
                      <th className={headerCell}>Total</th>
                      <th className={headerCell}>Stock</th>
                      <th className={headerCell}>Created</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e5e5e5]">
                    {visibleOrders.length === 0 ? (
                      <tr>
                        <td className="px-5 py-12 text-center text-[12px] text-[#555]" colSpan={5}>
                          {data.orders.length === 0
                            ? 'No orders yet.'
                            : 'No orders match your filters.'}
                        </td>
                      </tr>
                    ) : (
                      visibleOrders.map((order) => (
                        <OrderRow
                          isSelected={selectedOrder?.id === order.id}
                          key={order.id}
                          order={order}
                          onSelect={setSelectedOrderId}
                        />
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="lg:col-span-5">
                {selectedOrder ? (
                  <OrderDetailPanel order={selectedOrder} />
                ) : (
                  <div className="border border-[#e5e5e5] bg-white px-5 py-12 text-center text-[12px] text-[#555]">
                    Select an order to see its details.
                  </div>
                )}
              </div>
            </div>

            <p className="mt-3 text-[11px] text-[#555]">
              Showing {visibleOrders.length} of {data.orders.length} orders.
            </p>
          </section>
        </>
      ) : null}
    </div>
  )
}
