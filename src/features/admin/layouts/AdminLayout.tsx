import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Menu } from 'lucide-react'
import AdminSidebar from '../components/AdminSidebar'

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-white">
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="md:pl-50">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-[#e7e6e3] bg-white px-4 md:hidden">
          <button
            aria-controls="admin-sidebar"
            aria-expanded={sidebarOpen}
            aria-label="Open navigation"
            className="grid h-9 w-9 cursor-pointer place-items-center rounded-md border-0 bg-transparent text-[#111] transition-colors hover:bg-[#f2f1ee]"
            type="button"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu aria-hidden="true" size={20} strokeWidth={1.8} />
          </button>
          <span className="font-serif text-lg text-[#111]">Fashion Admin</span>
        </header>

        <main className="mx-auto w-full max-w-5xl px-5 py-8 md:px-8 md:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
