import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/auth-context'
import { useCartDrawer } from '../features/cart/cart-drawer-context'

export default function Navbar() {
  const { pathname } = useLocation()
  const { customer, logout } = useAuth()
  const { bagCount, open: openCart } = useCartDrawer()
  const onHome = pathname === '/'

  return (
    <header className="sticky top-0 z-40 grid h-18.5 grid-cols-3 items-center border-b border-[#e9e7e3] bg-white max-[720px]:h-16 max-[720px]:grid-cols-[1fr_auto]">
      <Link className="font-serif text-[22px] tracking-[-0.5px]" to="/">Fashion</Link>
      <nav
        aria-label="Main navigation"
        className="flex h-full items-center justify-center gap-8 max-[720px]:col-span-full max-[720px]:row-start-2 max-[720px]:h-10 max-[720px]:justify-between max-[720px]:gap-0 max-[720px]:border-t max-[720px]:border-[#eee]"
      >
        <a
          className={`relative flex h-full items-center text-xs text-[#494744] ${
            onHome
              ? "after:absolute after:inset-x-0 after:bottom-5 after:h-px after:bg-[#111] after:content-[''] max-[720px]:after:bottom-1.75"
              : ''
          }`}
          href="/#home"
        >
          Home
        </a>
        <a className="relative flex h-full items-center text-xs text-[#494744]" href="/#products">Product</a>
        <a className="relative flex h-full items-center text-xs text-[#494744]" href="/#about">About</a>
        <a className="relative flex h-full items-center text-xs text-[#494744]" href="/#contact">Contact</a>
      </nav>
      <div className="flex items-center justify-end gap-4.5 max-[720px]:absolute max-[720px]:right-4.5 max-[720px]:top-5.5">
        {customer ? (
          <>
            <span className="text-[11px] text-[#494744] max-[720px]:hidden">{customer.userName}</span>
            <button
              className="inline-flex min-h-8.5 cursor-pointer items-center border border-[#111] px-4 text-[11px] font-medium text-[#111] transition-colors hover:bg-[#111] hover:text-white"
              type="button"
              onClick={logout}
            >
              Sign out
            </button>
          </>
        ) : (
          <Link
            className="inline-flex min-h-8.5 items-center border border-[#111] px-4 text-[11px] font-medium text-[#111] transition-colors hover:bg-[#111] hover:text-white"
            to="/login"
          >
            Sign in
          </Link>
        )}
        <button aria-label="Search" className="grid cursor-pointer place-items-center border-0 bg-transparent p-1">
          <svg className="h-4.25 w-4.25 fill-none stroke-current stroke-[1.5]" viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="5.8"/><path d="m15.2 15.2 4 4"/></svg>
        </button>
        <button
          aria-label={`Shopping bag, ${bagCount} ${bagCount === 1 ? 'item' : 'items'}`}
          className="relative grid cursor-pointer place-items-center border-0 bg-transparent p-1"
          type="button"
          onClick={openCart}
        >
          <svg className="h-4.25 w-4.25 fill-none stroke-current stroke-[1.5]" viewBox="0 0 24 24"><path d="M5.5 8h13l1 12h-15l1-12Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg>
          {bagCount > 0 && (
            <span className="absolute -top-1 -right-1 grid h-4 w-4 place-items-center rounded-full bg-[#111] text-[9px] leading-none text-white">
              {bagCount}
            </span>
          )}
        </button>
      </div>
    </header>
  )
}
