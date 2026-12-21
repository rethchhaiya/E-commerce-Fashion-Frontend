import { useEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import { scrollToTop } from '../lib/scroll-to-top'

export default function ScrollToTop() {
  const { pathname } = useLocation()
  const navigationType = useNavigationType()

  useEffect(() => {
    if (pathname === '/cart') return
    if (navigationType === 'POP') return
    scrollToTop()
  }, [pathname, navigationType])

  return null
}
