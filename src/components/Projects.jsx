import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform, useVelocity } from 'framer-motion'
import Stand from './Stand'
import { projects, stillFor } from '../data/projects'
import { easeFall, easeOut } from '../lib/motion'
import { remember, scrollMemory } from '../lib/scrollMemory'

// The list opens with the first eight; the rest is one click away.
const FIRST = 8
const areas = ['todos', 'fullstack', 'frontend', 'backend', 'data', 'cpp']

function Projects() {
  const { t } = useTranslation()
  const [area, setArea] = useState(scrollMemory.area)
  const [open, setOpen] = useState(scrollMemory.open)
  const [peek, setPeek] = useState(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 260, damping: 30 })
  const sy = useSpring(y, { stiffness: 260, damping: 30 })
  const tilt = useTransform(useVelocity(sx), [-1400, 1400], [-14, 14], { clamp: true })

  const matching = area === 'todos' ? projects : projects.filter((p) => p.type === area)
  const visible = open ? matching : matching.slice(0, FIRST)
  const count = (id) => (id === 'todos' ? projects.length : projects.filter((p) => p.type === id).length)
  const choose = (id) => {
    remember('area', id)
    setArea(id)
  }
  const expand = () => {
    remember('open', true)
    setOpen(true)
  }
  const label = (id) => t(`projects_section.filters.${id === 'todos' ? 'all' : id}`)
  const image = peek && stillFor(peek)

  return (
    <section id="proyectos" className="section" aria-labelledby="proyectos-titulo">
      <div className="wrap">
        <div className="index-head">
          <Stand id="proyectos-titulo" text={t('projects_section.title')} />
        </div>

        <div className="filters" role="group" aria-label={t('projects_section.filter_label')}>
          {areas.map((id) => (
            <button key={id} type="button" className="filter" aria-pressed={area === id} onClick={() => choose(id)}>
              {label(id)} <span>{count(id)}</span>
            </button>
          ))}
        </div>
        <p className="visually-hidden" role="status">
          {t('projects_section.showing', { count: matching.length })}
        </p>

        <ul
          className="index"
          onPointerMove={(e) => {
            x.set(e.clientX)
            y.set(e.clientY)
          }}
          onPointerLeave={() => setPeek(null)}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map((project, i) => (
              <motion.li
                key={project.id}
                layout="position"
                initial={{ rotateX: 90, opacity: 0 }}
                animate={{
                  rotateX: 0,
                  opacity: 1,
                  transition: { duration: 0.55, ease: easeOut, delay: Math.min(i, 12) * 0.035 },
                }}
                exit={{ rotateX: -90, opacity: 0, transition: { duration: 0.22, ease: easeFall } }}
                transition={{ layout: { duration: 0.5, ease: easeOut } }}
              >
                <Link
                  className="row"
                  to={`/project/${project.id}`}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== 'mouse') return
                    if (!peek) {
                      sx.jump(e.clientX)
                      sy.jump(e.clientY)
                    }
                    setPeek(project)
                  }}
                >
                  <span className="row-title">{t(`projects.${project.id}.title`)}</span>
                  <span className="row-text">
                    {t(`projects.${project.id}.description`)}
                    <span className="row-tags">{project.tags.join(', ')}</span>
                  </span>
                  <span className="row-area">{label(project.type)}</span>
                </Link>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        {matching.length > visible.length && (
          <button type="button" className="button line more" onClick={expand}>
            {t('projects_section.more', { count: matching.length })}
          </button>
        )}
      </div>

      <motion.div className="peek" style={{ x: sx, y: sy, rotate: tilt }} data-on={Boolean(image)} aria-hidden="true">
        {image && <img key={peek.id} src={image} alt="" />}
      </motion.div>
    </section>
  )
}

export default Projects
