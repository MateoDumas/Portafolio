import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform, useVelocity } from 'framer-motion'
import Domino from './Domino'
import Stand from './Stand'
import { areaPips, projects, stillFor } from '../data/projects'
import { easeFall, easeOut } from '../lib/motion'

const areas = ['todos', 'fullstack', 'frontend', 'backend', 'data', 'cpp']

function Projects() {
  const { t } = useTranslation()
  const [area, setArea] = useState('todos')
  const [peek, setPeek] = useState(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 260, damping: 30 })
  const sy = useSpring(y, { stiffness: 260, damping: 30 })
  const tilt = useTransform(useVelocity(sx), [-1400, 1400], [-14, 14], { clamp: true })

  const visible = area === 'todos' ? projects : projects.filter((p) => p.type === area)
  const label = (id) => t(`projects_section.filters.${id === 'todos' ? 'all' : id}`)
  const image = peek && stillFor(peek)

  return (
    <section id="proyectos" className="section" aria-labelledby="proyectos-titulo">
      <div className="wrap">
        <div className="index-head">
          <Stand id="proyectos-titulo" text={t('projects_section.title')} />
          <p>{t('projects_section.legend')}</p>
        </div>

        <div className="filters" role="group" aria-label={t('projects_section.filter_label')}>
          {areas.map((id) => (
            <button key={id} type="button" className="filter" aria-pressed={area === id} onClick={() => setArea(id)}>
              {id !== 'todos' && <Domino half a={areaPips[id]} />}
              {label(id)}
            </button>
          ))}
        </div>
        <p className="visually-hidden" role="status">
          {t('projects_section.showing', { count: visible.length })}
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
                  <Domino a={areaPips[project.type]} b={Math.min(7, project.tags.length)} />
                  <span className="row-title">{t(`projects.${project.id}.title`)}</span>
                  <span className="row-text">{t(`projects.${project.id}.description`)}</span>
                  <span className="row-area">{label(project.type)}</span>
                </Link>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>

      <motion.div className="peek" style={{ x: sx, y: sy, rotate: tilt }} data-on={Boolean(image)} aria-hidden="true">
        {image && <img key={peek.id} src={image} alt="" />}
      </motion.div>
    </section>
  )
}

export default Projects
