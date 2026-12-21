import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { z } from 'zod'

interface FooterLink {
  label: string
  to?: string
  href?: string
}

const headingClass = 'text-[16px] font-bold text-[#1b1b1b]'
const currentYear = new Date().getFullYear()
const linkClass =
  'cursor-pointer border-0 bg-transparent p-0 text-left text-[13px] text-[#77736d] transition-colors hover:text-[#d62828]'

const shopLinks: FooterLink[] = [{ label: 'Men' }, { label: 'Women' }, { label: 'Baby Collection' }]
const informationLinks: FooterLink[] = [
  { label: 'About Us' },
  { label: 'Blog' },
  { label: 'Careers' },
  { label: 'Contact', href: '/#contact' },
]
const helpLinks: FooterLink[] = [
  { label: 'FAQ' },
  { label: 'Privacy' },
  { label: 'Track Your Order' },
  { label: 'My Wishlist' },
]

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

function FooterColumn({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <div>
      <h3 className={headingClass}>{title}</h3>
      <ul className="mt-4 space-y-2.5">
        {links.map((item) => (
          <li key={item.label}>
            {item.to ? (
              <Link className={linkClass} to={item.to}>
                {item.label}
              </Link>
            ) : item.href ? (
              <a className={linkClass} href={item.href}>
                {item.label}
              </a>
            ) : (
              <button className={linkClass} type="button">
                {item.label}
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Footer() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [isError, setIsError] = useState(false)

  const handleSubscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const result = z.email().safeParse(email.trim())
    if (!result.success) {
      setIsError(true)
      setMessage('Enter a valid email address.')
      return
    }
    setIsError(false)
    setMessage('Thanks for subscribing!')
    setEmail('')
  }

  return (
    <footer className="border-t border-[#eceae6] bg-white" id="contact">
      <div className="mx-auto grid w-[87%] grid-cols-5 gap-x-8 gap-y-10 py-15 max-[1024px]:grid-cols-2 max-[720px]:grid-cols-1 max-[720px]:py-10">
        <div>
          <Link className="font-serif text-[30px] leading-none text-[#111]" to="/">
            Fashion
          </Link>
          <p className="mt-4 max-w-60 text-[12px] leading-[1.7] text-[#77736d]">
            Considered essentials in monochrome. Clean silhouettes crafted in white and black.
          </p>
          <div className="mt-5 flex items-center gap-3">
            {socialLinks.map((social) => (
              <button
                aria-label={social.label}
                className="cursor-pointer border-0 bg-transparent p-0 text-[#1b1b1b] transition-colors hover:text-[#d62828]"
                key={social.label}
                type="button"
              >
                {social.icon}
              </button>
            ))}
          </div>
        </div>

        <FooterColumn links={shopLinks} title="Shop" />
        <FooterColumn links={informationLinks} title="Information" />
        <FooterColumn links={helpLinks} title="Help" />

        <div>
          <h3 className={headingClass}>Newsletter</h3>
          <p className="mt-4 text-[12px] leading-[1.7] text-[#77736d]">
            Sign up for new arrivals and limited offers.
          </p>
          <form className="mt-4" noValidate onSubmit={handleSubscribe}>
            <label className="sr-only" htmlFor="newsletter-email">
              Email
            </label>
            <input
              className="h-10 w-full border border-[#d5d3ce] bg-white px-3 text-[12px] text-[#111] outline-none transition-colors placeholder:text-[#a39f99] focus:border-[#111]"
              id="newsletter-email"
              placeholder="Your email address"
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                setMessage(null)
              }}
            />
            <button
              className="mt-2 h-10 w-full cursor-pointer border border-[#111] bg-[#111] text-[10px] tracking-[1px] text-white uppercase transition-colors hover:border-[#d4af37] hover:bg-[#d4af37] hover:text-[#111]"
              type="submit"
            >
              Subscribe
            </button>
          </form>
          {message && (
            <p
              className={`mt-2 text-[11px] ${isError ? 'text-[#b21e1e]' : 'text-[#5b5955]'}`}
              role={isError ? 'alert' : 'status'}
            >
              {message}
            </p>
          )}
        </div>
      </div>

      <div className="bg-[#111]">
        <div className="flex h-12.5 items-center justify-center px-4 text-center text-[10px] tracking-[0.3px] text-white">
          © {currentYear} Fashion. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
