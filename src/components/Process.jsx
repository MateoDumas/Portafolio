import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import Domino from './Domino'
import Stand from './Stand'

const steps = ['discovery', 'structure', 'development', 'delivery']

function Process() {
  const { t } = useTranslation()
  return (
    <section id="proceso" className="section" aria-labelledby="proceso-titulo">
      <div className="wrap">
        <Stand id="proceso-titulo" text={t('process.title')} />
        <ol className="steps">
          {steps.map((key, i) => (
            <li key={key}>
              <motion.div
                className="step-tile"
                initial={{ y: -160, rotate: i % 2 ? 38 : -38, opacity: 0 }}
                whileInView={{ y: 0, rotate: 0, opacity: 1 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ type: 'spring', stiffness: 120, damping: 13, delay: i * 0.12 }}
              >
                <Domino half a={i + 1} />
              </motion.div>
              <h3>{t(`process.steps.${key}.title`).replace(/^\d+\.\s*/, '')}</h3>
              <p>{t(`process.steps.${key}.description`)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export default Process
