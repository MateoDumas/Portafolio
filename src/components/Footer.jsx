import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

const letters = [...'MATEODUMAS']

function Footer() {
  const { t } = useTranslation()
  const [typed, setTyped] = useState(false)
  const row = useRef(null)

  // The name is typed once when it comes into view.
  useEffect(() => {
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        seen.disconnect()
        setTyped(true)
      },
      { threshold: 0.8 },
    )
    seen.observe(row.current)
    return () => seen.disconnect()
  }, [])

  return (
    <footer className="footer">
      <div className="wrap">
        <div ref={row} className="keys" data-typed={typed} aria-hidden="true">
          {letters.map((letter, i) => (
            <span key={i} className={i === 5 ? 'gap' : undefined} style={{ '--i': i }}>
              <b>{letter}</b>
            </span>
          ))}
        </div>
        <p>{t('footer.text', { year: new Date().getFullYear() })}</p>
      </div>
    </footer>
  )
}

export default Footer
