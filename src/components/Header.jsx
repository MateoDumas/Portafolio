import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import ThemeToggle from './ThemeToggle'
import LanguageSelector from './LanguageSelector'
import Domino from './Domino'
import { useCv } from '../lib/useCv'

const links = [
  ['proyectos', 'projects'],
  ['sobre-mi', 'about'],
  ['experiencia', 'experience'],
  ['habilidades', 'skills'],
  ['proceso', 'process'],
  ['contacto', 'contact'],
]

function Header({ activeSection, onNavigate }) {
  const [open, setOpen] = useState(false)
  const toggleRef = useRef(null)
  const { t } = useTranslation()
  const cv = useCv()

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const go = (id) => {
    document.body.style.overflow = ''
    setOpen(false)
    onNavigate(id)
  }

  return (
    <header className="header" data-open={open}>
      <div className="header-row">
        <button type="button" className="brand" onClick={() => go('inicio')}>
          <Domino a={1} b={2} className="brand-tile" />
          Mateo Dumas
        </button>
        <nav id="menu" className="nav" aria-label={t('nav.main')}>
          {links.map(([id, key], i) => (
            <button
              key={id}
              type="button"
              className="nav-link"
              style={{ '--i': i }}
              aria-current={activeSection === id ? 'true' : undefined}
              onClick={() => go(id)}
            >
              {t(`nav.${key}`)}
            </button>
          ))}
          <a className="nav-link" style={{ '--i': links.length }} href={cv} target="_blank" rel="noreferrer">
            CV
          </a>
        </nav>
        <div className="header-tools">
          <LanguageSelector />
          <ThemeToggle />
          <button
            ref={toggleRef}
            type="button"
            className="icon-button menu-toggle"
            aria-label={open ? t('nav.toggle_close') : t('nav.toggle_open')}
            aria-expanded={open}
            aria-controls="menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  )
}

export default Header
