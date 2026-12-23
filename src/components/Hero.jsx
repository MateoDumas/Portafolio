import { useCallback, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import DominoChain from './DominoChain'
import Stand from './Stand'
import { useCv } from '../lib/useCv'
import { projects } from '../data/projects'

function Hero({ onNavigate }) {
  const { t } = useTranslation()
  const chain = useRef(null)
  const cv = useCv()
  const settled = useCallback(() => onNavigate('destacados'), [onNavigate])

  return (
    <section id="inicio" className="hero">
      <DominoChain ref={chain} onSettled={settled} />
      <Stand as="h1" className="hero-title" text={t('hero.headline')} />
      <div className="hero-side">
        <p className="hero-who">
          <strong>Mateo Dumas</strong>, {t('hero.title')}. {t('hero.count', { count: projects.length })}
        </p>
        <div className="actions">
          <button type="button" className="button" onClick={() => chain.current?.push()}>
            {t('hero.push')}
          </button>
          <a className="button line" href={cv} target="_blank" rel="noreferrer">
            {t('hero.cta_cv')}
          </a>
        </div>
      </div>
    </section>
  )
}

export default Hero
