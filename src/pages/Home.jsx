import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Header from '../components/Header.jsx'
import Hero from '../components/Hero.jsx'
import Featured from '../components/Featured.jsx'
import Projects from '../components/Projects.jsx'
import About from '../components/About.jsx'
import Experience from '../components/Experience.jsx'
import Skills from '../components/Skills.jsx'
import Process from '../components/Process.jsx'
import Contact from '../components/Contact.jsx'
import Footer from '../components/Footer.jsx'
import PageTransition from '../components/PageTransition.jsx'
import { prefersReducedMotion } from '../lib/motion'
import { scrollMemory } from '../lib/scrollMemory'

const sections = ['inicio', 'destacados', 'proyectos', 'sobre-mi', 'experiencia', 'habilidades', 'proceso', 'contacto']

function Home() {
  const { t } = useTranslation()
  const { state } = useLocation()
  const [active, setActive] = useState('inicio')
  const section = state?.section

  useLayoutEffect(() => {
    const target = section && document.getElementById(section)
    if (target) target.scrollIntoView({ behavior: 'instant' })
    else window.scrollTo({ top: scrollMemory.home, behavior: 'instant' })
  }, [section])

  useEffect(() => {
    const remember = () => {
      if (document.getElementById('inicio')) scrollMemory.home = window.scrollY
    }
    window.addEventListener('scroll', remember, { passive: true })
    // A section is current while it crosses the middle of the screen.
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -54% 0px' },
    )
    sections.forEach((id) => observer.observe(document.getElementById(id)))
    return () => {
      window.removeEventListener('scroll', remember)
      observer.disconnect()
    }
  }, [])

  const navigateTo = useCallback((id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }, [])

  return (
    <PageTransition>
      <a
        href="#main"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('main').focus()
        }}
      >
        {t('nav.skip')}
      </a>
      <Header activeSection={active === 'destacados' ? 'proyectos' : active} onNavigate={navigateTo} />
      <main id="main" tabIndex={-1}>
        <Hero onNavigate={navigateTo} />
        <Featured />
        <Projects />
        <About />
        <Experience />
        <Skills />
        <Process />
        <Contact />
      </main>
      <Footer />
    </PageTransition>
  )
}

export default Home
