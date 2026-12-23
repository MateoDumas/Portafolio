import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import Stand from './Stand'

const rise = {
  down: { rotate: -78, opacity: 0 },
  up: (i) => ({
    rotate: 0,
    opacity: 1,
    transition: { type: 'spring', stiffness: 150, damping: 15, delay: i * 0.05 },
  }),
}

function Skills() {
  const { t } = useTranslation()
  const item = (key) => t(`skills.items.${key}`)
  const groups = [
    ['frontend', ['React', 'Next.js', 'TypeScript', 'JavaScript', 'Tailwind', 'Three.js', 'Zustand', 'HTML5/CSS3']],
    ['backend', ['Node.js', 'NestJS', 'GraphQL', 'Prisma', 'PostgreSQL', 'MongoDB', 'WebRTC', 'Socket.io']],
    ['tools', ['Git/GitHub', 'Docker', 'AWS', 'Vercel', 'Postman', 'Linux']],
    ['soft', ['communication', 'teamwork', 'problem_solving', 'time_management', 'self_management'].map(item)],
    ['languages', ['spanish_native', 'english_b2'].map(item)],
  ]

  return (
    <section id="habilidades" className="section skills" aria-labelledby="habilidades-titulo">
      <div className="wrap">
        <Stand id="habilidades-titulo" text={t('skills.title')} />
        {groups.map(([key, items]) => (
          <div key={key} className="skill-row">
            <h3>{t(`skills.categories.${key}`)}</h3>
            <motion.ul initial="down" whileInView="up" viewport={{ once: true, amount: 0.3 }}>
              {items.map((name, i) => (
                <motion.li key={name} variants={rise} custom={i}>
                  <span className="chip" style={{ '--i': i }}>
                    {name}
                  </span>
                </motion.li>
              ))}
            </motion.ul>
          </div>
        ))}
      </div>
    </section>
  )
}

export default Skills
