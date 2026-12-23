// Domino geometry and physics. Units: tile width = 1.
export const TILE = { w: 1, h: 2, d: 0.26, pitch: 1.02 }

export const PIPS = {
  0: [],
  1: [[0, 0]],
  2: [[-1, -1], [1, 1]],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
  7: [[-1, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [-1, 1], [1, 1]],
}

// Angle of a tile resting on the next one, given the next tile's angle.
const lean = (next) => {
  const { h, d, pitch } = TILE
  const s = (pitch * Math.cos(next) - d) / h
  return Math.min(Math.PI / 2, next + Math.asin(Math.max(-1, Math.min(1, s))))
}

// Runs the cascade once and records every tile's angle over time.
export function simulateCascade(count, dt = 1 / 120) {
  const { h, d, pitch } = TILE
  const contact = Math.asin((pitch - d) / h)
  const frames = []
  let front = 0
  let theta = 0
  let omega = 1.5
  for (let step = 0; step < 4000; step++) {
    const angles = new Float32Array(count)
    angles[front] = theta
    for (let i = front - 1; i >= 0; i--) angles[i] = lean(angles[i + 1])
    frames.push(angles)
    if (front === count - 1 && theta >= Math.PI / 2) break
    omega += (9 * Math.sin(theta) + 5) * dt
    theta += omega * dt
    if (front < count - 1 && theta >= contact) {
      front += 1
      theta = 0
      omega = Math.min(omega * 0.72, 3.4)
    }
    if (front === count - 1) theta = Math.min(theta, Math.PI / 2)
  }
  return { frames, duration: (frames.length - 1) * dt, dt }
}
