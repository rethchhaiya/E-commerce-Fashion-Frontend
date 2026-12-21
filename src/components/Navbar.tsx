import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, Search, ShoppingBag, UserRound, X } from 'lucide-react'
import { useAuth } from '../context/auth-context'
import { useCartDrawer } from '../features/cart/cart-drawer-context'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111]'

interface NavItem {
  label: string
  to?: string
  href?: string
}

const mainNav: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Men' },
  { label: 'Women' },
  { label: 'Baby Collection' },
  { label: 'Pages' },
  { label: 'Blog' },
  { label: 'Contact', href: '/#contact' },
]

const utilityLeft = ['About Us', 'Privacy', 'FAQ', 'Careers']
const utilityRight = ['My Wishlist', 'Track Your Order']

const socialLinks = [
  {
    label: 'Facebook',
    icon: (
      <svg aria-hidden="true" className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M13.5 21v-7h2.3l.4-3h-2.7V9c0-.9.3-1.5 1.6-1.5H16V4.8c-.3 0-1.2-.1-2.2-.1-2.2 0-3.8 1.4-3.8 3.9V11H7.5v3H10v7h3.5Z" />
      </svg>
    ),
  },
  {
    label: 'Instagram',
    icon: (
      <svg aria-hidden="true" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
        <rect height="18" rx="5" width="18" x="3" y="3" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.3" cy="6.7" fill="currentColor" r="1" stroke="none" />
      </svg>
    ),
  },
  {
    label: 'Twitter',
    icon: (
      <svg aria-hidden="true" className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M18.9 2H22l-7 8 7.8 12h-6.6l-5.2-8-6 8H2l7.5-8.6L2 2h6.8l4.7 7.2L18.9 2Zm-1.1 18h1.7L7.3 3.9H5.5L17.8 20Z" />
      </svg>
    ),
  },
  {
    label: 'LinkedIn',
    icon: (
      <svg aria-hidden="true" className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm7 0h3.8v1.7h.1c.5-1 1.8-2 3.7-2 4 0 4.7 2.6 4.7 6V21h-4v-5.6c0-1.3 0-3-1.9-3s-2.2 1.4-2.2 2.9V21h-4V9Z" />
      </svg>
    ),
  },
  {
    label: 'YouTube',
    icon: (
      <svg aria-hidden="true" className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M21.6 7.2a2.8 2.8 0 0 0-2-2C17.9 4.8 12 4.8 12 4.8s-5.9 0-7.6.4a2.8 2.8 0 0 0-2 2C2 8.9 2 12 2 12s0 3.1.4 4.8a2.8 2.8 0 0 0 2 2c1.7.4 7.6.4 7.6.4s5.9 0 7.6-.4a2.8 2.8 0 0 0 2-2c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8ZM10 15.5v-7l6 3.5-6 3.5Z" />
      </svg>
    ),
  },
]

function NavEntry({
  item,
  className,
  onNavigate,
}: {
  item: NavItem
  className: string
  onNavigate?: () => void
}) {
  if (item.to) {
    return (
      <Link className={className} to={item.to} onClick={onNavigate}>
        {item.label}
      </Link>
    )
  }
  if (item.href) {
    return (
      <a className={className} href={item.href} onClick={onNavigate}>
        {item.label}
      </a>
    )
  }
  return (
    <button className={className} type="button">
      {item.label}
    </button>
  )
}

export default function Navbar() {
  const { customer, logout } = useAuth()
  const { bagCount, open: openCart } = useCartDrawer()
  const [menuOpen, setMenuOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const accountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!accountOpen) return

    const handlePointerDown = (event: MouseEvent) => {
      if (!accountRef.current?.contains(event.target as Node)) setAccountOpen(false)
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAccountOpen(false)
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [accountOpen])

  const utilityClass =
    'cursor-pointer border-0 bg-transparent p-0 text-[10px] tracking-[0.3px] text-[#77736d] transition-colors hover:text-[#111]'
  const mainLinkClass = 'text-[15px] text-[#111] transition-opacity hover:opacity-60'
  const iconButtonClass = `grid cursor-pointer place-items-center border-0 bg-transparent p-0.5 text-[#111] transition-opacity hover:opacity-60 ${focusRing}`

  return (
    <>
      <div className="hidden border-b border-[#eceae6] min-[721px]:block">
        <div className="mx-auto flex h-8.75 w-[87%] items-center justify-between">
          <div className="flex items-center gap-5">
            {utilityLeft.map((label) => (
              <button className={utilityClass} key={label} type="button">
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-5">
            {utilityRight.map((label) => (
              <button className={utilityClass} key={label} type="button">
                {label}
              </button>
            ))}
            <div className="flex items-center gap-3 border-l border-[#eceae6] pl-5">
              {socialLinks.map((social) => (
                <button
                  aria-label={social.label}
                  className="cursor-pointer border-0 bg-transparent p-0 text-[#494744] transition-colors hover:text-[#111]"
                  key={social.label}
                  type="button"
                >
                  {social.icon}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 bg-white">
        <div className="mx-auto flex h-18 w-[87%] items-center justify-between min-[721px]:h-23.75">
        <Link aria-label="Fashion home" className="font-serif text-[30px] leading-none text-[#111] max-[720px]:text-[24px]" to="/">
          Fashion
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-6 min-[721px]:flex min-[1100px]:gap-8"
        >
          {mainNav.map((item) => (
            <NavEntry className={mainLinkClass} item={item} key={item.label} />
          ))}
        </nav>

        <div className="flex items-center gap-3 min-[721px]:gap-5">
          <button aria-label="Search" className={iconButtonClass} type="button">
            <Search aria-hidden="true" size={24} strokeWidth={1.8} />
          </button>

          <div className="relative" ref={accountRef}>
            <button
              aria-expanded={accountOpen}
              aria-haspopup="menu"
              aria-label="Account"
              className={iconButtonClass}
              type="button"
              onClick={() => setAccountOpen((open) => !open)}
            >
              <UserRound aria-hidden="true" size={24} strokeWidth={1.8} />
            </button>

            {accountOpen && (
              <div
                className="absolute top-full right-0 z-50 mt-3 w-56 border border-[#e9e7e3] bg-white p-4 shadow-[0_12px_30px_rgba(0,0,0,0.12)]"
                role="menu"
              >
                {customer ? (
                  <>
                    <p className="text-[10px] tracking-[1px] text-[#8f8c87] uppercase">Signed in as</p>
                    <p className="mt-1 truncate text-[13px] text-[#111]">{customer.userName}</p>
                    <button
                      className="mt-4 w-full cursor-pointer border border-[#111] bg-[#111] py-2 text-[10px] tracking-[1px] text-white uppercase transition-colors hover:bg-white hover:text-[#111]"
                      role="menuitem"
                      type="button"
                      onClick={() => {
                        setAccountOpen(false)
                        logout()
                      }}
                    >
                      Sign out
                    </button>
                  </>
                ) : (
                  <Link
                    className="block w-full border border-[#111] bg-[#111] py-2 text-center text-[10px] tracking-[1px] text-white uppercase transition-colors hover:bg-white hover:text-[#111]"
                    role="menuitem"
                    to="/login"
                    onClick={() => setAccountOpen(false)}
                  >
                    Sign in
                  </Link>
                )}
              </div>
            )}
          </div>

          <button
            aria-label={`Shopping bag, ${bagCount} ${bagCount === 1 ? 'item' : 'items'}`}
            className={`relative ${iconButtonClass}`}
            type="button"
            onClick={openCart}
          >
            <ShoppingBag aria-hidden="true" size={24} strokeWidth={1.8} />
            {bagCount > 0 && (
              <span className="absolute -top-1 -right-1 grid h-4 w-4 place-items-center rounded-full bg-[#111] text-[9px] leading-none text-white">
                {bagCount}
              </span>
            )}
          </button>

          <button
            aria-controls="mobile-menu"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className={`${iconButtonClass} min-[721px]:hidden`}
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? (
              <X aria-hidden="true" size={24} strokeWidth={1.8} />
            ) : (
              <Menu aria-hidden="true" size={24} strokeWidth={1.8} />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-[#eceae6] bg-white min-[721px]:hidden" id="mobile-menu">
          <nav aria-label="Mobile navigation" className="mx-auto flex w-[87%] flex-col py-1">
            {mainNav.map((item) => (
              <NavEntry
                className="border-b border-[#f2f1ee] py-3 text-left text-[13px] text-[#111] last:border-b-0"
                item={item}
                key={item.label}
                onNavigate={() => setMenuOpen(false)}
              />
            ))}
            <div className="flex items-center justify-between gap-3 py-3">
              {customer ? (
                <>
                  <span className="min-w-0 truncate text-[12px] text-[#67645f]">
                    {customer.userName}
                  </span>
                  <button
                    className="shrink-0 cursor-pointer border border-[#111] bg-[#111] px-4 py-1.5 text-[10px] tracking-[1px] text-white uppercase"
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      logout()
                    }}
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <Link
                  className="inline-flex border border-[#111] bg-[#111] px-4 py-1.5 text-[10px] tracking-[1px] text-white uppercase"
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                >
                  Sign in
                </Link>
              )}
            </div>
          </nav>
        </div>
      )}

      </header>

      <div className="bg-[#111]">
        <div className="mx-auto flex min-h-9.5 w-full flex-wrap items-center justify-center gap-x-2 gap-y-0.5 px-4 py-1.5 text-center">
          <p className="text-[11px] font-semibold tracking-[0.2px] text-white max-[720px]:text-[10px]">
            Sale Up To 50% Biggest Discounts. Hurry! Limited Period Offer
          </p>
          <a
            className="text-[11px] text-[#d4af37] underline underline-offset-2 transition-colors hover:text-[#e8c766] max-[720px]:text-[10px]"
            href="#products"
          >
            Shop Now
          </a>
        </div>
      </div>
    </>
  )
}
