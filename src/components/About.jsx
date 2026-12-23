import { useTranslation } from 'react-i18next'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import Domino from './Domino'
import Stand from './Stand'
import { asset } from '../data/projects'
import { easeOut } from '../lib/motion'

function About() {
  const { t } = useTranslation()
  const studies = t('about.education.items', { returnObjects: true })
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const spring = { stiffness: 160, damping: 16 }
  const rotateX = useSpring(rx, spring)
  const rotateY = useSpring(ry, spring)

  const lean = (e) => {
    if (e.pointerType === 'touch') return
    const r = e.currentTarget.getBoundingClientRect()
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 22)
    rx.set(((e.clientY - r.top) / r.height - 0.5) * -16)
  }
  const rest = () => {
    rx.set(0)
    ry.set(0)
  }

  return (
    <section id="sobre-mi" className="section about" aria-labelledby="sobre-mi-titulo">
      <motion.div className="wrap about-grid" initial="down" whileInView="up" viewport={{ once: true, amount: 0.15 }}>
        <motion.div
          className="portrait-hold"
          onPointerMove={lean}
          onPointerLeave={rest}
          variants={{
            down: { rotate: -82 },
            up: { rotate: 0, transition: { type: 'spring', stiffness: 70, damping: 11 } },
          }}
        >
          <motion.div className="portrait" style={{ rotateX, rotateY }}>
            <img src={asset('clips/mateo.webp')} alt="Mateo Dumas" width="720" height="720" loading="lazy" />
            <Domino half a={studies.length} />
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
