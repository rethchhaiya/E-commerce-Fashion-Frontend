import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, Search, ShoppingBag, X } from 'lucide-react'
import { useAuth } from '../../../context/auth-context'
import { useCartDrawer } from '../../cart/cart-drawer-context'

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111]'

const desktopNav = [
  { label: 'Home', href: '/' },
  { label: 'Product', href: '/#products' },
  { label: 'About', href: '/#about' },
  { label: 'Contact', href: '/#contact' },
]

export default function Header() {
  const { pathname } = useLocation()
  const { customer, logout } = useAuth()
  const { bagCount, open: openCart } = useCartDrawer()
  const [menuOpen, setMenuOpen] = useState(false)
  const productActive = pathname.startsWith('/product')

  const isActive = (label: string) => label === 'Product' && productActive

  const linkClass = (active: boolean) =>
    `relative inline-flex items-center text-[13px] transition-colors ${focusRing} ${
      active
        ? "text-[#111] after:absolute after:inset-x-0 after:-bottom-2 after:h-[1.5px] after:bg-[#111] after:content-['']"
        : 'text-[#54524e] hover:text-[#111]'
    }`

  return (
    <header className="sticky top-0 z-40 border-b border-[#e3e2de] bg-linear-to-b from-[#f3f3f1] via-[#fafaf9] to-white">
      <div className="grid h-23 grid-cols-[1fr_auto_1fr] items-center max-[720px]:h-18 max-[720px]:grid-cols-[1fr_auto]">
        <Link
          className={`justify-self-start font-serif text-[26px] leading-none tracking-[-0.5px] text-[#111] max-[720px]:text-[23px] ${focusRing}`}
          to="/"
        >
          Fashion
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-10 min-[721px]:flex"
        >
          {desktopNav.map((item) =>
            item.href.startsWith('/#') ? (
              <a className={linkClass(isActive(item.label))} href={item.href} key={item.label}>
                {item.label}
              </a>
            ) : (
              <Link className={linkClass(isActive(item.label))} key={item.label} to={item.href}>
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="flex items-center justify-self-end gap-4.5">
          <button
            aria-label="Search"
            className={`grid cursor-pointer place-items-center border-0 bg-transparent p-1 text-[#111] transition-opacity hover:opacity-60 max-[480px]:hidden ${focusRing}`}
            type="button"
          >
            <Search aria-hidden="true" size={19} strokeWidth={1.5} />
          </button>

          <button
            aria-label={`Shopping bag, ${bagCount} ${bagCount === 1 ? 'item' : 'items'}`}
            className={`relative grid cursor-pointer place-items-center border-0 bg-transparent p-1 text-[#111] transition-opacity hover:opacity-60 ${focusRing}`}
            type="button"
            onClick={openCart}
          >
            <ShoppingBag aria-hidden="true" size={19} strokeWidth={1.5} />
            {bagCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 grid h-4.5 w-4.5 place-items-center rounded-full bg-[#111] text-[10px] leading-none text-white">
                {bagCount}
              </span>
            )}
          </button>

          {customer ? (
            <>
              <span className="hidden text-[11px] text-[#54524e] min-[721px]:inline">
                {customer.userName}
              </span>
              <button
                className={`hidden h-9.5 cursor-pointer items-center border border-[#1b1b1b] bg-transparent px-5 text-[12px] text-[#111] transition-colors hover:bg-[#111] hover:text-white min-[721px]:inline-flex ${focusRing}`}
                type="button"
                onClick={logout}
              >
                Sign Out
              </button>
            </>
          ) : (
            <Link
              className={`hidden h-9.5 items-center border border-[#1b1b1b] px-5 text-[12px] text-[#111] transition-colors hover:bg-[#111] hover:text-white min-[721px]:inline-flex ${focusRing}`}
              to="/login"
            >
              Sign In
            </Link>
          )}

          <button
            aria-controls="mobile-menu"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className={`grid cursor-pointer place-items-center border-0 bg-transparent p-1 text-[#111] min-[721px]:hidden ${focusRing}`}
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? (
              <X aria-hidden="true" size={22} strokeWidth={1.5} />
            ) : (
              <Menu aria-hidden="true" size={22} strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          className="border-t border-[#e7e6e2] py-3 min-[721px]:hidden"
          id="mobile-menu"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col">
            {desktopNav.map((item) =>
              item.href.startsWith('/#') ? (
                <a
                  className={`py-3 text-[13px] transition-colors ${
                    isActive(item.label) ? 'text-[#111] underline decoration-[#111] underline-offset-4' : 'text-[#54524e] hover:text-[#111]'
                  }`}
                  href={item.href}
                  key={item.label}
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  className={`py-3 text-[13px] transition-colors ${
                    isActive(item.label) ? 'text-[#111] underline decoration-[#111] underline-offset-4' : 'text-[#54524e] hover:text-[#111]'
                  }`}
                  key={item.label}
                  to={item.href}
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ),
            )}
          </nav>
          <div className="mt-2 flex items-center gap-4 border-t border-[#ecebe8] pt-4">
            <button
              aria-label="Search"
              className="grid cursor-pointer place-items-center border-0 bg-transparent p-1 text-[#111]"
              type="button"
            >
              <Search aria-hidden="true" size={19} strokeWidth={1.5} />
            </button>
            {customer ? (
              <>
                <span className="min-w-0 flex-1 truncate text-[12px] text-[#54524e]">
                  {customer.userName}
                </span>
                <button
                  className="inline-flex h-9.5 flex-1 cursor-pointer items-center justify-center border border-[#1b1b1b] bg-transparent px-5 text-[12px] text-[#111] transition-colors hover:bg-[#111] hover:text-white"
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
                    logout()
                  }}
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                className="inline-flex h-9.5 flex-1 items-center justify-center border border-[#1b1b1b] px-5 text-[12px] text-[#111] transition-colors hover:bg-[#111] hover:text-white"
                to="/login"
                onClick={() => setMenuOpen(false)}
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
