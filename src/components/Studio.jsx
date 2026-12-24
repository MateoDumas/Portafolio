import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Stand from './Stand'
import { featuredIds, projects, stillFor } from '../data/projects'
import { prefersReducedMotion } from '../lib/motion'
import { useCv } from '../lib/useCv'

const items = featuredIds.map((id) => projects.find((p) => p.id === id))

// The cover and the featured projects share one set: the text changes, the laptop stays.
function Studio({ onNavigate }) {
  const { t } = useTranslation()
  const cv = useCv()
  const track = useRef(null)
  const canvas = useRef(null)
  const [stop, setStop] = useState(0)
  const [mode, setMode] = useState('loading') // 'loading' | 'ready' | 'flat'

  const position = useCallback(() => {
    if (!track.current) return 0
    const { top, height } = track.current.getBoundingClientRect()
    const travel = height - window.innerHeight
    const p = (-top / travel) * items.length
    // Past the last stop the scale is one screen per unit, for the way out.
    return -top > travel ? items.length + (-top - travel) / window.innerHeight : Math.max(0, p || 0)
  }, [])

  useEffect(() => {
    let dispose
    let gone = false
    import('../lib/studio')
      .then(({ createStudio }) => {
        if (gone) return
        dispose = createStudio(canvas.current, {
          items,
          reduced: prefersReducedMotion(),
          position,
          onStop: setStop,
          onReady: () => setMode('ready'),
        })
      })
      // No WebGL, or the scene did not load: the still images take over.
      .catch(() => !gone && setMode('flat'))
    return () => {
      gone = true
      dispose?.()
    }
  }, [position])

  useEffect(() => {
    if (mode === 'ready') return undefined
    const follow = () => setStop(Math.min(items.length, Math.round(position())))
    follow()
    window.addEventListener('scroll', follow, { passive: true })
    return () => window.removeEventListener('scroll', follow)
  }, [mode, position])

  // Keyboard users reach every stop: focusing one scrolls to it.
  const bring = (index) => {
    if (index === stop) return
    const box = track.current.getBoundingClientRect()
    window.scrollTo({ top: window.scrollY + box.top + ((box.height - window.innerHeight) * index) / items.length })
  }

  const still = items[Math.max(0, stop - 1)]
  return (
    <div ref={track} className="studio" style={{ '--n': items.length }}>
      <div id="inicio" className="studio-mark" />
      <div id="destacados" className="studio-mark rest" />
      <div className="studio-stage" data-mode={mode}>
        <canvas ref={canvas} role="img" aria-label={t('hero.laptop')} />
        {mode === 'flat' && <img className="studio-flat" src={stillFor(still)} alt="" />}

        <section className="stop cover" data-on={stop === 0} onFocus={() => bring(0)}>
          <Stand as="h1" text="Mateo Dumas" />
          <p className="role">{t('hero.title')}</p>
          <p>{t('hero.pitch')}</p>
          <div className="actions">
            <button type="button" className="button" onClick={() => onNavigate('destacados')}>
              {t('hero.cta_projects')}
            </button>
            <a className="button line" href={cv} target="_blank" rel="noreferrer">
              {t('hero.cta_cv')}
            </a>
          </div>
        </section>

        {items.map((project, i) => {
          const title = t(`projects.${project.id}.title`)
          return (
            <article key={project.id} className="stop" data-on={stop === i + 1} onFocus={() => bring(i + 1)}>
              <h2>{title}</h2>
              <p>{t(`projects.${project.id}.description`)}</p>
              <p className="stop-tags">{project.tags.join(', ')}</p>
              <div className="actions">
                <Link className="button" to={`/project/${project.id}`} aria-label={`${t('projects_section.view_project')}: ${title}`}>
                  {t('projects_section.view_project')}
                </Link>
                {project.demoUrl && (
                  <a className="text-link" href={project.demoUrl} target="_blank" rel="noreferrer">
                    {t('project_detail.demo')}
                  </a>
                )}
                <a className="text-link" href={project.repoUrl} target="_blank" rel="noreferrer">
                  {t('project_detail.repo')}
                </a>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}

export default Studio
