import { useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

// A surface that turns in space toward the pointer.
export function useTilt(max = 8) {
  const still = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const spring = { stiffness: 150, damping: 20 }
  const rotateX = useSpring(x, spring)
  const rotateY = useSpring(y, spring)
  return {
    rotateX,
    rotateY,
    bind: {
      onPointerMove: (e) => {
        if (still || e.pointerType === 'touch') return
        const r = e.currentTarget.getBoundingClientRect()
        y.set(((e.clientX - r.left) / r.width - 0.5) * 2 * max)
        x.set(((e.clientY - r.top) / r.height - 0.5) * -2 * max)
      },
      onPointerLeave: () => {
        x.set(0)
        y.set(0)
      },
    },
  }
}
