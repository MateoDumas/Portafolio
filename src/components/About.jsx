import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import Stand from './Stand'
import { asset } from '../data/projects'
import { easeOut } from '../lib/motion'
import { useTilt } from '../lib/useTilt'

function About() {
  const { t } = useTranslation()
  const studies = t('about.education.items', { returnObjects: true })
  const tilt = useTilt(11)

  return (
    <section id="sobre-mi" className="section about" aria-labelledby="sobre-mi-titulo">
      <motion.div className="wrap about-grid" initial="down" whileInView="up" viewport={{ once: true, amount: 0.15 }}>
        <motion.div
          className="portrait-hold"
          {...tilt.bind}
          variants={{
            down: { rotateX: 70, opacity: 0 },
            up: { rotateX: 0, opacity: 1, transition: { duration: 1, ease: easeOut } },
          }}
        >
          <motion.div className="portrait" style={{ rotateX: tilt.rotateX, rotateY: tilt.rotateY }}>
            <img src={asset('clips/mateo.webp')} alt="Mateo Dumas" width="720" height="720" loading="lazy" />
            <p>
              <strong>Mateo Dumas</strong>
              <br />
              Buenos Aires, Argentina
            </p>
          </motion.div>
        </motion.div>
        <div className="about-text">
          <Stand id="sobre-mi-titulo" text={t('about.title')} />
          <p className="lead">{t('hero.subtitle')}</p>
          <p>{t('about.body1')}</p>
          <p>{t('about.body2')}</p>
          <p>
            <strong>+2 {t('hero.years').toLowerCase()}.</strong>
          </p>
          <h3>{t('about.education.title')}</h3>
          <ul className="studies">
            {studies.map((item, i) => (
              <motion.li
                key={item.title}
                initial={{ rotateX: 80, opacity: 0 }}
                whileInView={{ rotateX: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, ease: easeOut, delay: i * 0.05 }}
              >
                <strong>{item.title}</strong>
                <span>{item.desc.split(' | ').join(', ')}</span>
              </motion.li>
            ))}
          </ul>
        </div>
      </motion.div>
    </section>
  )
}

export default About
