import { useMemo, useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { PRODUCT_IMAGE_PLACEHOLDER } from '../../features/catalog/constants'
import { formatPrice } from '../../lib/format-price'

type OrderItemStatus = 'Paid' | 'Shipped' | 'Pending'
type OrderItemFilter = 'all' | 'paid' | 'shipped' | 'pending'

interface OrderItemMock {
  orderId: string
  productName: string
  variantId: string
  qty: number
  unitPrice: number
  discount: number
  total: number
  status: OrderItemStatus
  image: string
}

const orderItems: OrderItemMock[] = [
  {
    orderId: '#1048',
    productName: 'Tailored Wool Coat',
    variantId: 'VAR-COAT-M',
    qty: 1,
    unitPrice: 300,
    discount: 20,
    total: 240,
    status: 'Paid',
    image: PRODUCT_IMAGE_PLACEHOLDER,
  },
  {
    orderId: '#1047',
    productName: 'Leather Chelsea Boots',
    variantId: 'VAR-BOOTS-42',
    qty: 1,
    unitPrice: 245,
    discount: 15,
    total: 210,
    status: 'Shipped',
    image: PRODUCT_IMAGE_PLACEHOLDER,
  },
  {
    orderId: '#1046',
    productName: 'Structured Leather Tote',
    variantId: 'VAR-TOTE-OS',
    qty: 1,
    unitPrice: 240,
    discount: 25,
    total: 180,
    status: 'Paid',
    image: PRODUCT_IMAGE_PLACEHOLDER,
  },
  {
    orderId: '#1045',
    productName: 'Silk Button Shirt',
    variantId: 'VAR-SHIRT-S',
    qty: 1,
    unitPrice: 160,
    discount: 15,
    total: 136,
    status: 'Pending',
    image: PRODUCT_IMAGE_PLACEHOLDER,
  },
  {
    orderId: '#1044',
    productName: 'Ivory Cashmere Knit',
    variantId: 'VAR-KNIT-M',
    qty: 1,
    unitPrice: 250,
    discount: 30,
    total: 175,
    status: 'Shipped',
    image: PRODUCT_IMAGE_PLACEHOLDER,
  },
  {
    orderId: '#1043',
    productName: 'Pleated Wool Trousers',
    variantId: 'VAR-BT-04',
    qty: 2,
    unitPrice: 185,
    discount: 10,
    total: 333,
    status: 'Paid',
    image: PRODUCT_IMAGE_PLACEHOLDER,
  },
]

const filterTabs: { value: OrderItemFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'paid', label: 'Paid' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'pending', label: 'Pending' },
]

const statusBadgeStyles: Record<OrderItemStatus, string> = {
  Paid: 'border-transparent bg-[#efefef] text-[#111]',
  Shipped: 'border-transparent bg-[#efefef] text-[#111]',
  Pending: 'border-[#d9d9d9] bg-white text-[#555]',
}

const tabBase =
  'inline-flex h-9 cursor-pointer items-center border px-4 text-[11px] font-medium tracking-[0.7px] uppercase transition-colors'
const tabActive = 'border-[#111] bg-[#111] text-white'
const tabInactive = 'border-[#e5e5e5] bg-white text-[#555] hover:border-[#111] hover:text-[#111]'
const headerCell = 'px-5 py-3.5 font-medium'
const tableCell = 'px-5 py-4 align-middle'

function OrderItemRow({ item }: { item: OrderItemMock }) {
  return (
    <tr className="text-[12px] text-[#111] transition-colors hover:bg-[#faf9f7]">
      <td className={`${tableCell} font-medium whitespace-nowrap`}>{item.orderId}</td>
      <td className={tableCell}>
        <div className="flex items-center gap-3.5">
          <img
            alt={item.productName}
            className="h-11 w-11 shrink-0 border border-[#e5e5e5] bg-[#f7f5f3] object-cover"
            decoding="async"
            src={item.image}
          />
          <span className="font-medium">{item.productName}</span>
        </div>
      </td>
      <td className={`${tableCell} whitespace-nowrap text-[#555]`}>{item.variantId}</td>
      <td className={`${tableCell} tabular-nums`}>{item.qty}</td>
      <td className={`${tableCell} whitespace-nowrap tabular-nums`}>{formatPrice(item.unitPrice)}</td>
      <td className={tableCell}>
        <span className="inline-flex items-center border border-transparent bg-[#bc1c1c] px-2.5 py-1 text-[10px] leading-none font-bold text-white">
          -{item.discount}%
        </span>
      </td>
      <td className={`${tableCell} whitespace-nowrap tabular-nums font-medium`}>
        {formatPrice(item.total)}
      </td>
      <td className={tableCell}>
        <span
          className={`inline-flex items-center border px-2.5 py-1 text-[10px] leading-none font-medium whitespace-nowrap ${statusBadgeStyles[item.status]}`}
        >
          {item.status}
        </span>
      </td>
    </tr>
  )
}

export default function OrderItemsPage() {
  const [activeFilter, setActiveFilter] = useState<OrderItemFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')

  const visibleItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    return orderItems.filter((item) => {
      const matchesFilter = activeFilter === 'all' || item.status.toLowerCase() === activeFilter
      if (!matchesFilter) return false
      if (query.length === 0) return true

      const orderId = item.orderId.replace(/^#/, '').toLowerCase()
      return (
        orderId.includes(query) ||
        item.orderId.toLowerCase().includes(query) ||
        item.variantId.toLowerCase().includes(query) ||
        item.productName.toLowerCase().includes(query)
      )
    })
  }, [activeFilter, searchQuery])

  return (
    <div>
      <header className="-mx-5 -mt-8 flex items-center justify-between gap-4 border-b border-[#e5e5e5] bg-linear-to-b from-[#f7f5f3] to-white px-5 pt-8 pb-6 md:-mx-8 md:-mt-10 md:px-8 md:pt-10">
        <h1 className="font-serif text-[30px] leading-none font-normal tracking-[-0.4px] text-[#111] md:text-[34px]">
          Order Items
        </h1>
        <button
          className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 border border-[#111] bg-[#111] px-5 text-[11px] font-medium tracking-[0.8px] text-white uppercase transition-colors hover:bg-white hover:text-[#111]"
          type="button"
        >
          <Plus aria-hidden="true" size={15} strokeWidth={2} />
          Add Item
        </button>
      </header>

      <section aria-label="Order items summary" className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: 'Line Items', value: '246' },
          { label: 'Units Sold', value: '312' },
          { label: 'Gross Total', value: formatPrice(24860) },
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
                  onClick={() => setActiveFilter(tab.value)}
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
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </label>
        </div>

        <div className="mt-5 overflow-x-auto border border-[#e5e5e5] bg-white">
          <table className="w-full min-w-200 border-collapse text-left">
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
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e5e5]">
              {visibleItems.length === 0 ? (
                <tr>
                  <td className="px-5 py-12 text-center text-[12px] text-[#555]" colSpan={8}>
                    No order items match your filters.
                  </td>
                </tr>
              ) : (
                visibleItems.map((item) => (
                  <OrderItemRow item={item} key={`${item.orderId}-${item.variantId}`} />
                ))
              )}
            </tbody>
          </table>
        </div>

        <p className="mt-3 text-[11px] text-[#555]">
          Showing {visibleItems.length} of {orderItems.length} line items.
        </p>
      </section>
    </div>
  )
}
