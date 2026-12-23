export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const easeOut = [0.16, 1, 0.3, 1]
// A tile tipping over: slow to leave, fast to land.
export const easeFall = [0.5, 0, 0.9, 0.4]
