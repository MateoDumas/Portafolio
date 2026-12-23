import { motion } from 'framer-motion'
import { easeOut } from '../lib/motion'

// Text whose words stand up from the table, one after another.
function Stand({ as: Tag = 'h2', text, className = '', delay = 0, ...rest }) {
  const words = text.split(' ')
  return (
    <Tag className={`stand ${className}`} {...rest}>
      {words.map((word, i) => (
        <span key={`${word}-${i}`}>
          <motion.span
            className="stand-word"
            initial={{ rotateX: 96, opacity: 0 }}
            whileInView={{ rotateX: 0, opacity: 1 }}
            viewport={{ once: true, margin: '0px 0px -8% 0px' }}
            transition={{ duration: 0.75, ease: easeOut, delay: delay + i * 0.045 }}
          >
            {word}
          </motion.span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  )
}

export default Stand
