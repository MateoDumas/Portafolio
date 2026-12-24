import { motion } from 'framer-motion'
import { easeOut } from '../lib/motion'

let firstPaint = true

// Pages change as a lid that comes down and lifts again.
function PageTransition({ children }) {
  return (
    <div>
      {children}
      <motion.div
        className="wipe"
        aria-hidden="true"
        initial={{ scaleY: firstPaint ? 0 : 1 }}
        animate={{ scaleY: 0, transition: { duration: 0.6, ease: easeOut, delay: 0.05 } }}
        exit={{ scaleY: 1, transition: { duration: 0.36, ease: [0.7, 0, 0.84, 0] } }}
        onAnimationComplete={() => {
          firstPaint = false
        }}
      />
    </div>
  )
}

export default PageTransition
