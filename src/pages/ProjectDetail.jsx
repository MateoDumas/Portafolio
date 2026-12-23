import { useLayoutEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import Header from '../components/Header'
import Footer from '../components/Footer'
import Domino from '../components/Domino'
import PageTransition from '../components/PageTransition'
import Stand from '../components/Stand'
import { areaPips, asset, projects, stillFor } from '../data/projects'
import { easeOut } from '../lib/motion'

const pips = (project) => ({ a: areaPips[project.type], b: Math.min(7, project.tags.length) })

function ProjectDetail() {
  const { t } = useTranslation()
  const { id } = useParams()
  const navigate = useNavigate()
  const [colour, setColour] = useState(false)
  const index = projects.findIndex((p) => p.id === id)
  const project = projects[index]
  const toSection = (section) => navigate('/', { state: { section } })

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [id])

  if (!project) {
    return (
      <PageTransition>
        <Header onNavigate={toSection} />
        <main className="wrap detail missing">
          <h1>{t('project_detail.not_found')}</h1>
          <p>{t('project_detail.not_found_desc', { id })}</p>
          <Link to="/" className="button">
            {t('project_detail.back_home')}
          </Link>
        </main>
      </PageTransition>
    )
  }

  const text = (key, options) => t(`projects.${project.id}.${key}`, options)
  const title = text('title')
  const features = text('features', { returnObjects: true })
  const next = projects[(index + 1) % projects.length]
  const video = project.videoUrl && asset(project.videoUrl)
  const hasMedia = video || project.imageUrl

  return (
    <PageTransition>
      <Header activeSection="proyectos" onNavigate={toSection} />
      <main className="detail">
        <div className="wrap">
          <Link to="/" state={{ section: 'proyectos' }} className="text-link back">
            {t('project_detail.back_label')}
          </Link>

          <div className="detail-head">
            <div>
              <Stand as="h1" text={title} />
              <p className="lead">{text('description')}</p>
              <div className="actions">
                {project.demoUrl && (
                  <a href={project.demoUrl} target="_blank" rel="noreferrer" className="button">
                    {t('project_detail.demo')}
                  </a>
                )}
                <a href={project.repoUrl} target="_blank" rel="noreferrer" className={project.demoUrl ? 'button line' : 'button'}>
                  {t('project_detail.repo')}
                </a>
              </div>
            </div>
            <motion.div
              className="detail-tile"
              initial={{ rotate: 88 }}
              animate={{ rotate: 0 }}
              transition={{ type: 'spring', stiffness: 80, damping: 10, delay: 0.35 }}
            >
              <Domino vertical {...pips(project)} />
            </motion.div>
          </div>

          {hasMedia && (
            <motion.figure
              className="detail-media"
              data-colour={colour}
              initial={{ rotateX: 50, opacity: 0 }}
              animate={{ rotateX: 0, opacity: 1 }}
              transition={{ duration: 0.95, ease: easeOut, delay: 0.3 }}
            >
              {video ? (
                <video key={video} controls playsInline preload="metadata" poster={stillFor(project) || undefined}>
                  <source src={video} type="video/mp4" />
                  <a href={video}>{t('project_detail.video_fallback')}</a>
                </video>
              ) : (
                <img src={asset(project.imageUrl)} alt={text('imageAlt')} />
              )}
              <figcaption>
                <button type="button" className="text-link" aria-pressed={colour} onClick={() => setColour((v) => !v)}>
                  {colour ? t('project_detail.mono') : t('project_detail.color')}
                </button>
              </figcaption>
            </motion.figure>
          )}

          <div className="detail-body">
            <div>
              <h2>{t('project_detail.about')}</h2>
              <p>{text('fullDescription')}</p>
              <h2>{t('project_detail.features')}</h2>
              <ul className="features">
                {features.map((feature, i) => (
                  <motion.li
                    key={feature}
                    initial={{ rotateX: 80, opacity: 0 }}
                    whileInView={{ rotateX: 0, opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, ease: easeOut, delay: i * 0.06 }}
                  >
                    {feature}
                  </motion.li>
                ))}
              </ul>
            </div>
            <dl className="facts">
              <dt>{t('project_detail.role')}</dt>
              <dd>{text('role')}</dd>
              <dt>{t('project_detail.area')}</dt>
              <dd>{t(`projects_section.filters.${project.type}`)}</dd>
              <dt>{t('project_detail.technologies')}</dt>
              <dd>
                <ul>
                  {project.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              </dd>
            </dl>
          </div>
        </div>

        <Link to={`/project/${next.id}`} className="next">
          <span className="wrap">
            <Domino {...pips(next)} />
            <span>
              <small>{t('project_detail.next')}</small>
              {t(`projects.${next.id}.title`)}
            </span>
          </span>
        </Link>
      </main>
      <Footer />
    </PageTransition>
  )
}

export default ProjectDetail
