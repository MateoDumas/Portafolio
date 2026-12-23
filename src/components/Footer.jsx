import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

const letters = [...'MATEODUMAS']

function Footer() {
  const { t } = useTranslation()
  const [from, setFrom] = useState(-1)
  const timer = useRef(0)
  const row = useRef(null)

  const topple = (i) => {
    if (from >= 0) return
    setFrom(i)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setFrom(-1), 2200)
  }

  // The name falls once by itself when it comes into view.
  useEffect(() => {
    let start = 0
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        seen.disconnect()
        start = setTimeout(() => {
          setFrom(0)
          timer.current = setTimeout(() => setFrom(-1), 2200)
        }, 500)
      },
      { threshold: 0.8 },
    )
    seen.observe(row.current)
    return () => {
      seen.disconnect()
      clearTimeout(start)
      clearTimeout(timer.current)
    }
  }, [])

  return (
    <footer className="footer">
      <div ref={row} className="name-run" aria-hidden="true">
        {letters.map((letter, i) => (
          <span
            key={i}
            className={i === 5 ? 'gap' : undefined}
            data-down={from >= 0 && i >= from}
            data-last={i === letters.length - 1}
            style={{ '--i': from >= 0 ? i - from : letters.length - i }}
            onPointerEnter={() => topple(i)}
          >
            {letter}
          </span>
        ))}
      </div>
      <p className="wrap">{t('footer.text', { year: new Date().getFullYear() })}</p>
    </footer>
  )
}

export default Footer
