import { motion } from 'framer-motion'
import { easeOut } from '../lib/motion'

const bars = [0, 1, 2, 3, 4, 5, 6]
let firstPaint = true

// Pages change behind a row of tiles that rises and then drops.
function PageTransition({ children, className = '' }) {
  const start = firstPaint ? 0 : 1
  return (
    <div className={className}>
      {children}
      <div className="wipe" aria-hidden="true">
        {bars.map((i) => (
          <motion.span
            key={i}
            initial={{ scaleY: start }}
            animate={{ scaleY: 0, transition: { duration: 0.55, ease: easeOut, delay: 0.05 + i * 0.045 } }}
            exit={{ scaleY: 1, transition: { duration: 0.34, ease: [0.7, 0, 0.84, 0], delay: i * 0.035 } }}
            onAnimationComplete={() => {
              firstPaint = false
            }}
          />
        ))}
      </div>
    </div>
  )
}

export default PageTransition
