import { useEffect } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { adminNav } from '../admin-nav'

interface AdminSidebarProps {
  open: boolean
  onClose: () => void
}

export default function AdminSidebar({ open, onClose }: AdminSidebarProps) {
  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  return (
    <>
      {open && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-black/30 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        id="admin-sidebar"
        aria-label="Admin navigation"
        className={`fixed inset-y-0 left-0 z-50 flex w-50 flex-col border-r border-[#e7e6e3] bg-linear-to-b from-[#efeeec] via-white via-45% to-white transition-transform duration-300 ease-out md:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 pt-6 pb-7">
          <span className="font-serif text-[21px] leading-none text-[#111]">Fashion</span>
          <span className="text-[9px] font-medium tracking-[2px] text-[#8b8984] uppercase">Admin</span>
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3">
          {adminNav.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex h-10 items-center gap-3 rounded-md px-3 text-[13px] transition-colors duration-200 ${
                  isActive
                    ? 'bg-[#111] font-semibold text-white'
                    : 'font-normal text-[#55524d] hover:bg-[#f2f1ee]'
                }`
              }
            >
              <Icon aria-hidden="true" className="shrink-0" size={17} strokeWidth={1.7} />
              <span className="truncate">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="px-3 pt-4 pb-6">
          <Link
            to="/"
            className="flex h-10 items-center gap-2 rounded-md px-3 text-[12px] text-[#6b6862] transition-colors duration-200 hover:bg-[#f2f1ee] hover:text-[#111]"
          >
            <ArrowLeft aria-hidden="true" size={15} strokeWidth={1.8} />
            Storefront
          </Link>
        </div>
      </aside>
    </>
  )
}
