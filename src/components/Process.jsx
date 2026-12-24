import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import Stand from './Stand'
import { easeOut } from '../lib/motion'

const steps = ['discovery', 'structure', 'development', 'delivery']

function Process() {
  const { t } = useTranslation()
  return (
    <section id="proceso" className="section" aria-labelledby="proceso-titulo">
      <div className="wrap">
        <Stand id="proceso-titulo" text={t('process.title')} />
        <motion.ol className="steps" initial="down" whileInView="up" viewport={{ once: true, amount: 0.4 }}>
          {steps.map((key, i) => (
            <li key={key}>
              {/* Each stretch of the line reaches the next step before that step stands up. */}
              <motion.span
                className="step-line"
                aria-hidden="true"
                variants={{ down: { scaleX: 0 }, up: { scaleX: 1, transition: { duration: 0.5, ease: easeOut, delay: i * 0.22 } } }}
              />
              <motion.div
                className="step-body"
                variants={{
                  down: { rotateX: 70, opacity: 0 },
                  up: { rotateX: 0, opacity: 1, transition: { duration: 0.7, ease: easeOut, delay: 0.12 + i * 0.22 } },
                }}
              >
                <h3>{t(`process.steps.${key}.title`)}</h3>
                <p>{t(`process.steps.${key}.description`)}</p>
              </motion.div>
            </li>
          ))}
        </motion.ol>
      </div>
    </section>
  )
}

export default Process
