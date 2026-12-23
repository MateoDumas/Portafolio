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
    ['code', ['JavaScript', 'TypeScript', 'Python', 'SQL', 'C++', 'HTML5', 'CSS3']],
    ['frontend', ['React', 'Next.js', 'Vite', 'Tailwind CSS', 'shadcn/ui', 'Framer Motion', 'Three.js', 'D3.js', 'Zustand', 'Redux', 'TanStack Query']],
    ['backend', ['Node.js', 'NestJS', 'Express.js', 'FastAPI', 'REST APIs', 'GraphQL', 'WebSockets', 'Socket.io', 'WebRTC', 'JWT', 'OAuth']],
    ['databases', ['PostgreSQL', 'MongoDB', 'MySQL', 'Redis', 'InfluxDB', 'Prisma']],
    ['data', ['Pandas', 'NumPy', 'SciPy', 'scikit-learn', 'Jupyter', 'Plotly', 'Dash', 'Streamlit', 'Matplotlib', 'Seaborn', 'Grafana', 'Excel']],
    ['ai', ['LLMs', 'OpenAI API', 'Claude API', item('ai_agents'), 'Prompt engineering', 'n8n', 'Web scraping']],
    ['testing', ['Vitest', 'Playwright', 'Testing Library', 'pytest', 'Postman']],
    ['tools', ['Git/GitHub', 'GitHub Actions', 'CI/CD', 'Docker', 'AWS', 'Vercel', 'Linux', 'Figma', 'Scrum']],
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
