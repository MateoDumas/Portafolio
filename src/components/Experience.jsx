import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import Stand from './Stand'
import { easeOut } from '../lib/motion'

const sheet = {
  down: { rotateX: 78, opacity: 0 },
  up: { rotateX: 0, opacity: 1, transition: { duration: 0.95, ease: easeOut } },
}
// The points land one by one once the sheet is up.
const point = {
  down: { scale: 0 },
  up: (i) => ({ scale: 1, transition: { type: 'spring', stiffness: 320, damping: 16, delay: 0.55 + i * 0.12 } }),
}

function Experience() {
  const { t } = useTranslation()
  const tasks = t('experience.tasks', { returnObjects: true })

  return (
    <section id="experiencia" className="section experience" aria-labelledby="experiencia-titulo">
      <div className="wrap">
        <Stand id="experiencia-titulo" text={t('experience.title')} />
        <motion.div className="job-hold" initial="down" whileInView="up" viewport={{ once: true, amount: 0.25 }}>
          <motion.article className="job" variants={sheet}>
            <div className="job-head">
              <h3>Vera Shoes</h3>
              <p className="lead">{t('experience.role')}</p>
              <p>
                {t('experience.dates')}
                <br />
                Buenos Aires, Argentina
              </p>
            </div>
            <ul className="job-tasks">
              {tasks.map((task, i) => (
                <li key={i}>
                  <motion.span className="job-point" variants={point} custom={i} aria-hidden="true" />
                  {task}
                </li>
              ))}
            </ul>
          </motion.article>
        </motion.div>
      </div>
    </section>
  )
}

export default Experience
