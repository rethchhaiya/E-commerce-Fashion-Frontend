import { Link } from 'react-router-dom'

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111]'

const footerNav = [
  { label: 'Home', href: '/' },
  { label: 'Product', href: '/#products' },
  { label: 'About', href: '/#about' },
  { label: 'Contact', href: '/#contact' },
]

const linkClass = `text-[12px] text-[#5b5955] transition-colors hover:text-[#111] ${focusRing}`

export default function Footer() {
  return (
    <footer className="grid grid-cols-3 items-center border-t border-[#e3e2de] py-8 max-[720px]:grid-cols-1 max-[720px]:gap-5 max-[720px]:py-7 max-[720px]:text-center">
      <Link
        className={`justify-self-start font-serif text-[22px] leading-none tracking-[-0.4px] text-[#111] max-[720px]:justify-self-center ${focusRing}`}
        to="/"
      >
        Fashion
      </Link>

      <nav
        aria-label="Footer navigation"
        className="flex items-center justify-center gap-8"
      >
        {footerNav.map((item) =>
          item.href.startsWith('/#') ? (
            <a className={linkClass} href={item.href} key={item.label}>
              {item.label}
            </a>
          ) : (
            <Link className={linkClass} key={item.label} to={item.href}>
              {item.label}
            </Link>
          ),
        )}
      </nav>

      <p className="justify-self-end text-[12px] text-[#77736d] max-[720px]:justify-self-center">
        © 2026 Fashion
      </p>
    </footer>
  )
}
