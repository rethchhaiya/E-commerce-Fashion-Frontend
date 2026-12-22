import { Plus } from 'lucide-react'
import { PRODUCT_IMAGE_PLACEHOLDER } from '../../features/catalog/constants'
import { useAdminOverview } from '../../features/admin/hooks/useAdminOverview'
import type { AdminOverview } from '../../features/admin/api/overview'
import { getApiErrorMessage } from '../../lib/api-error'

const statusStyles: Record<string, string> = {
  paid: 'border-[#111] bg-[#111] text-white',
  shipped: 'border-[#efeeeb] bg-[#efeeeb] text-[#3f3d3a]',
  pending: 'border-[#d9d6d0] bg-white text-[#6f6c66]',
  delivered: 'border-[#d7e3d3] bg-[#eef4ec] text-[#3d5a37]',
  cancelled: 'border-[#e6d6d4] bg-[#f8efee] text-[#8a3b33]',
  refunded: 'border-[#e3e0da] bg-[#f4f2ee] text-[#6f6c66]',
}

function StatusBadge({ status }: { status: string }) {
  const label = status.charAt(0).toUpperCase() + status.slice(1)
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] leading-4 tracking-[0.3px] ${
        statusStyles[status] ?? statusStyles.pending
      }`}
    >
      {label}
    </span>
  )
}

function OverviewContent({ data }: { data: AdminOverview }) {
  return (
    <>
      <section aria-label="Key metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {data.metrics.map((metric) => (
          <article className="rounded-lg border border-[#e8e6e2] bg-white p-5" key={metric.label}>
            <p className="text-[10px] font-medium tracking-[1.6px] text-[#8d8a84] uppercase">{metric.label}</p>
            <p className="mt-3 font-serif text-[26px] leading-none text-[#111]">{metric.value}</p>
            <p className="mt-2 text-[11px] text-[#6f6c66]">{metric.note}</p>
          </article>
        ))}
      </section>

      <section className="rounded-lg border border-[#e8e6e2] bg-white">
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <h2 className="font-serif text-[17px] text-[#111]">Recent Orders</h2>
          <span className="text-[11px] text-[#8d8a84]">{data.recentOrders.length} latest</span>
        </div>
        <div className="overflow-x-auto border-t border-[#e8e6e2]">
          {data.recentOrders.length === 0 ? (
            <p className="px-5 py-8 text-center text-[12px] text-[#8d8a84]">No orders yet.</p>
          ) : (
            <table className="w-full min-w-[560px] border-collapse text-left">
              <thead>
                <tr className="bg-[#f6f4f1] text-[10px] tracking-[1.2px] text-[#8d8a84] uppercase">
                  <th className="px-5 py-3 font-medium">Order</th>
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">Item</th>
                  <th className="px-5 py-3 font-medium">Total</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edece9]">
                {data.recentOrders.map((order) => (
                  <tr className="text-[12px] text-[#3f3d3a] transition-colors hover:bg-[#faf9f7]" key={order.id}>
                    <td className="px-5 py-3.5 font-medium text-[#111]">#{order.id}</td>
                    <td className="px-5 py-3.5">{order.customer}</td>
                    <td className="px-5 py-3.5">{order.item}</td>
                    <td className="px-5 py-3.5">{order.total}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={order.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <section>
        <h2 className="font-serif text-[20px] text-[#111]">Inventory</h2>
        {data.inventory.length === 0 ? (
          <p className="mt-4 rounded-lg border border-[#e8e6e2] bg-white px-5 py-8 text-center text-[12px] text-[#8d8a84]">
            No inventory yet.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data.inventory.map((item) => (
              <article
                className="flex items-center gap-3 rounded-lg border border-[#e8e6e2] bg-white p-3.5"
                key={item.id}
              >
                <img
                  alt={item.name}
                  className="h-14 w-14 shrink-0 rounded-md bg-[#f6f4f1] object-cover"
                  src={item.imageUrl ?? PRODUCT_IMAGE_PLACEHOLDER}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-medium text-[#111]">{item.name}</p>
                  <p className="mt-1 text-[11px] text-[#8d8a84]">{item.stock} in stock</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  )
}

function OverviewSkeleton() {
  return (
    <div className="animate-pulse space-y-10">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((key) => (
          <div className="h-28 rounded-lg border border-[#e8e6e2] bg-[#f6f4f1]" key={key} />
        ))}
      </div>
      <div className="h-72 rounded-lg border border-[#e8e6e2] bg-[#f6f4f1]" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((key) => (
          <div className="h-21 rounded-lg border border-[#e8e6e2] bg-[#f6f4f1]" key={key} />
        ))}
      </div>
    </div>
  )
}

function OverviewError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="rounded-lg border border-[#e8e6e2] bg-white px-5 py-10 text-center">
      <p className="text-[13px] text-[#6f6c66]">{message}</p>
      <button
        className="mt-4 inline-flex h-9 cursor-pointer items-center rounded-md border border-[#111] bg-[#111] px-4 text-[11px] tracking-[0.6px] text-white transition-colors hover:bg-white hover:text-[#111]"
        type="button"
        onClick={onRetry}
      >
        Try again
      </button>
    </div>
  )
}

export default function OverviewPage() {
  const { data, error, isError, isPending, refetch } = useAdminOverview()

  return (
    <div>
      <header className="flex items-center justify-between gap-4 border-b border-[#e8e6e2] pb-5 shadow-[0_14px_26px_-24px_rgba(0,0,0,0.55)]">
        <h1 className="font-serif text-[26px] leading-none text-[#111]">Overview</h1>
        <button
          className="inline-flex h-9 shrink-0 items-center gap-2 rounded-md border-0 bg-[#111] px-4 text-[11px] font-medium tracking-[0.6px] text-white transition-colors hover:bg-[#2c2c2c]"
          type="button"
        >
          <Plus aria-hidden="true" size={15} strokeWidth={2} />
          Add Product
        </button>
      </header>

      <div className="mt-8">
        {isPending ? (
          <OverviewSkeleton />
        ) : isError ? (
          <OverviewError
            message={getApiErrorMessage(error, 'Unable to load the overview. Please try again.')}
            onRetry={() => void refetch()}
          />
        ) : data ? (
          <OverviewContent data={data} />
        ) : null}
      </div>
    </div>
  )
}
