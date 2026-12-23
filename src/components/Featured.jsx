import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import Domino from './Domino'
import Stand from './Stand'
import { areaPips, clipFor, featuredIds, projects, stillFor } from '../data/projects'

const items = featuredIds.map((id) => projects.find((p) => p.id === id))
const last = items.length - 1

function Media({ project, playing }) {
  const { t } = useTranslation()
  const ref = useRef(null)
  const clip = clipFor(project.id)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (playing) video.play().catch(() => {})
    else video.pause()
  }, [playing])

  if (clip) {
    return (
      <video
        ref={ref}
        className={`media-${project.id}`}
        src={clip}
        poster={stillFor(project)}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
      />
    )
  }
  return <img className={`media-${project.id}`} src={stillFor(project)} alt={t(`projects.${project.id}.imageAlt`)} loading="lazy" />
}

function Slab({ project, index, position, active, still, onFocus }) {
  const { t } = useTranslation()
  // Accelerates like a falling tile, from upright to flat on the table.
  const fall = useTransform(position, (p) => {
    const k = Math.min(1, Math.max(0, (p - index - 0.28) / 0.62))
    return index === last ? 0 : k ** 2.2
  })
  const depth = useTransform(position, (p) => Math.min(3, Math.max(0, index - p)))
  const rotateX = useTransform(fall, [0, 1], [0, -91])
  const y = useTransform(depth, (d) => -d * 17)
  const scale = useTransform(depth, (d) => 1 - d * 0.045)
  const visibility = useTransform(fall, (f) => (f > 0.995 ? 'hidden' : 'visible'))
  const title = t(`projects.${project.id}.title`)

  return (
    <motion.article
      className="slab"
      style={still ? undefined : { rotateX, y, scale, zIndex: items.length - index }}
      onFocus={() => onFocus(index)}
    >
      <motion.div className="slab-inner" style={still ? undefined : { visibility }}>
        <div className="slab-text">
          <Domino a={areaPips[project.type]} b={Math.min(7, project.tags.length)} className="slab-tile" />
          <h3>{title}</h3>
          <p>{t(`projects.${project.id}.description`)}</p>
          <p className="slab-tags">{project.tags.join(', ')}</p>
          <div className="actions">
            <Link className="button inverse" to={`/project/${project.id}`} aria-label={`${t('projects_section.view_project')}: ${title}`}>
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
        </div>
        <div className="slab-media">
          <Media project={project} playing={active && !still} />
        </div>
      </motion.div>
    </motion.article>
  )
}

function Featured() {
  const { t } = useTranslation()
  const track = useRef(null)
  const still = useReducedMotion()
  const [active, setActive] = useState(-1)
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] })
  const position = useTransform(scrollYProgress, [0, 1], [0, last])
  const { scrollYProgress: near } = useScroll({ target: track, offset: ['start end', 'end start'] })

  // Both values arrive in the same frame but in no fixed order, so either one updates the clip.
  const update = () => {
    const n = near.get()
    setActive(n > 0.02 && n < 0.98 ? Math.min(last, Math.floor(scrollYProgress.get() * last + 0.3)) : -1)
  }
  useMotionValueEvent(near, 'change', update)
  useMotionValueEvent(scrollYProgress, 'change', update)

  // Keyboard users reach every slab: focusing one scrolls it to the front.
  const bring = (index) => {
    if (still || !track.current || Math.abs(position.get() - index) < 0.3) return
    const box = track.current.getBoundingClientRect()
    const travel = box.height - window.innerHeight
    window.scrollTo({ top: window.scrollY + box.top + (travel * index) / last })
  }

  return (
    <section id="destacados" className="featured" aria-labelledby="destacados-titulo">
      <div className="wrap featured-head">
        <Stand id="destacados-titulo" text={t('featured.title')} />
        {!still && <p>{t('featured.body')}</p>}
      </div>
      <div ref={track} className="featured-track" data-still={Boolean(still)} style={{ '--n': last }}>
        <div className="featured-stage">
          {items.map((project, i) => (
            <Slab
              key={project.id}
              project={project}
              index={i}
              position={position}
              active={i === active}
              still={Boolean(still)}
              onFocus={bring}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export default Featured
