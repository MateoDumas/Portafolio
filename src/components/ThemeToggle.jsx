import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { prefersReducedMotion } from '../lib/motion'

const KEY = 'mesa'
const apply = (theme) => {
  document.documentElement.dataset.theme = theme
}

function ThemeToggle() {
  const { t } = useTranslation()
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light')

  useEffect(() => {
    apply(theme)
  }, [theme])

  const toggle = (e) => {
    const next = theme === 'light' ? 'dark' : 'light'
    try {
      localStorage.setItem(KEY, next)
    } catch {
      // Private mode: the choice lasts for this visit only.
    }
    const change = () => {
      flushSync(() => setTheme(next))
      apply(next)
    }
    if (!document.startViewTransition || prefersReducedMotion()) {
      change()
      return
    }
    const r = e.currentTarget.getBoundingClientRect()
    document.documentElement.style.setProperty('--tx', `${r.left + r.width / 2}px`)
    document.documentElement.style.setProperty('--ty', `${r.top + r.height / 2}px`)
    document.startViewTransition(change)
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="icon-button theme-toggle"
      aria-label={theme === 'light' ? t('nav.to_dark') : t('nav.to_light')}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" />
      </svg>
    </button>
  )
}

export default ThemeToggle
