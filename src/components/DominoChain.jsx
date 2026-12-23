import { useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { projects, areaPips } from '../data/projects'
import { PIPS, TILE, simulateCascade } from '../lib/domino'
import { prefersReducedMotion } from '../lib/motion'

const N = projects.length
const cascade = simulateCascade(N)
// The run stops here, mid-fall, until somebody pushes or scrolls.
const HOLD = cascade.duration * 0.4

const wide = { from: [-3.6, 7.2], c1: [-1.2, 13], c2: [4, 13.5], to: [13.5, 17.5], height: 6.2, tilt: 0.42, turn: 0.62 }
const tall = { from: [-2.4, 6.8], c1: [3.4, 8.2], c2: [-3.2, 14], to: [6.2, 17], height: 8, tilt: 0.52, turn: 0.5 }

const bezier = (p, t) => {
  const u = 1 - t
  return [0, 1].map(
    (k) => u ** 3 * p.from[k] + 3 * u * u * t * p.c1[k] + 3 * u * t * t * p.c2[k] + t ** 3 * p.to[k],
  )
}

// Even spacing along the curve, so every gap is a gap a tile can bridge.
function layout(view) {
  const pts = Array.from({ length: 401 }, (_, i) => bezier(view, i / 400))
  const len = [0]
  for (let i = 1; i < pts.length; i++) {
    len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  }
  const total = len[len.length - 1]
  return Array.from({ length: N }, (_, i) => {
    const want = (total * i) / (N - 1)
    let k = len.findIndex((l) => l >= want)
    k = Math.min(Math.max(k, 1), pts.length - 1)
    const [x, z] = pts[k]
    const yaw = Math.atan2(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]) * view.turn
    return { x, z, sin: Math.sin(yaw), cos: Math.cos(yaw) }
  })
}

const project3d = (view, x, y, z) => {
  const c = Math.cos(view.tilt)
  const s = Math.sin(view.tilt)
  const dy = y - view.height
  const depth = z * c - dy * s
  return [x / depth, -(dy * c + z * s) / depth]
}

function DominoChain({ ref, onSettled }) {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const canvasRef = useRef(null)
  const labelRef = useRef(null)
  const api = useRef({})
  const [hovered, setHovered] = useState(-1)

  const tiles = useMemo(
    () => projects.map((p) => ({ top: areaPips[p.type], bottom: Math.min(7, p.tags.length) })),
    [],
  )

  useImperativeHandle(ref, () => ({ push: () => api.current.push?.() }), [])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const reduced = prefersReducedMotion()
    const state = { u: reduced ? HOLD : 0, target: HOLD, speed: 1, pushed: false, hover: -1, visible: true }
    let view = wide
    let spots = []
    let fit = { s: 1, x: 0, y: 0 }
    let raf = 0
    let last = 0
    let ink = '#000'
    let paper = '#fff'
    let faces = []
    const born = performance.now()

    const place = (spot, u, v, n) => [
      spot.x + u * spot.cos + n * spot.sin,
      v,
      spot.z - u * spot.sin + n * spot.cos,
    ]
    const toScreen = (spot, theta, u, v, n) => {
      const c = Math.cos(theta)
      const s = Math.sin(theta)
      const vv = v * c - (n - TILE.d) * s
      const nn = TILE.d + (n - TILE.d) * c + v * s
      const [x, y] = project3d(view, ...place(spot, u, vv, nn))
      return [x * fit.s + fit.x, y * fit.s + fit.y]
    }

    const colours = () => {
      const css = getComputedStyle(document.documentElement)
      ink = css.getPropertyValue('--ink').trim() || '#000'
      paper = css.getPropertyValue('--paper').trim() || '#fff'
    }

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = canvas
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      view = w > 700 && w > h ? wide : tall
      spots = layout(view)
      fit = { s: 1, x: 0, y: 0 }
      let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity]
      const held = cascade.frames[Math.round(HOLD / cascade.dt)]
      spots.forEach((spot, i) => {
        for (const u of [-0.5, 0.5]) {
          for (const v of [0, TILE.h]) {
            const [x, y] = toScreen(spot, held[i], u, v, 0)
            x0 = Math.min(x0, x)
            x1 = Math.max(x1, x)
            y0 = Math.min(y0, y)
            y1 = Math.max(y1, y)
          }
        }
      })
      // The run bleeds off both sides of the screen.
      const scale = Math.min((w * 1.08) / (x1 - x0), (h * 0.96) / (y1 - y0))
      fit = { s: scale, x: w / 2 - ((x0 + x1) / 2) * scale, y: h - y1 * scale - h * 0.01 }
      draw()
    }

    const poly = (pts) => {
      ctx.beginPath()
      pts.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
      ctx.closePath()
    }
    const facing = ([a, b, c]) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

    const drawTile = (i, theta, grow) => {
      const spot = spots[i]
      const { w, h, d } = TILE
      const at = (u, v, n) => toScreen(spot, theta, u, v * grow, n)
      const a = w / 2
      const front = [at(-a, 0, 0), at(a, 0, 0), at(a, h, 0), at(-a, h, 0)]
      const others = [
        [at(a, 0, 0), at(a, 0, d), at(a, h, d), at(a, h, 0)],
        [at(-a, 0, d), at(-a, 0, 0), at(-a, h, 0), at(-a, h, d)],
        [at(-a, h, 0), at(a, h, 0), at(a, h, d), at(-a, h, d)],
        [at(a, 0, d), at(-a, 0, d), at(-a, h, d), at(a, h, d)],
      ]
      const px = Math.hypot(front[1][0] - front[0][0], front[1][1] - front[0][1])
      const lit = i === state.hover
      const fill = lit ? paper : ink
      const line = lit ? ink : paper
      ctx.lineJoin = 'round'
      ctx.lineWidth = Math.max(1, px * 0.022)
      ctx.fillStyle = fill
      ctx.strokeStyle = line
      for (const face of others) {
        if (facing(face) >= 0) continue
        poly(face)
        ctx.fill()
        ctx.stroke()
      }
      faces[i] = front
      if (facing(front) >= 0) return
      poly(front)
      ctx.fill()
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(...at(-a * 0.78, h / 2, 0))
      ctx.lineTo(...at(a * 0.78, h / 2, 0))
      ctx.stroke()
      ctx.fillStyle = line
      const half = (count, centre) => {
        for (const [pu, pv] of PIPS[count]) {
          ctx.beginPath()
          for (let k = 0; k < 18; k++) {
            const g = (k / 18) * Math.PI * 2
            const [x, y] = at(pu * 0.27 + Math.cos(g) * 0.1, centre - pv * 0.27 + Math.sin(g) * 0.1, 0)
            if (k) ctx.lineTo(x, y)
            else ctx.moveTo(x, y)
          }
          ctx.fill()
        }
      }
      half(tiles[i].top, h * 0.75)
      half(tiles[i].bottom, h * 0.25)
    }

    const draw = () => {
      const { clientWidth: w, clientHeight: h } = canvas
      ctx.clearRect(0, 0, w, h)
      const angles = cascade.frames[Math.min(cascade.frames.length - 1, Math.max(0, Math.round(state.u / cascade.dt)))]
      const age = reduced ? 99 : (performance.now() - born) / 1000
      for (let i = N - 1; i >= 0; i--) {
        // Tiles are set down one after another before the first push.
        const k = Math.min(1, Math.max(0, (age - i * 0.028) / 0.42))
        if (k > 0) drawTile(i, angles[i], 1 - (1 - k) ** 4)
      }
      const label = labelRef.current
      if (state.hover >= 0 && faces[state.hover]) {
        const f = faces[state.hover]
        const x = (f[2][0] + f[3][0]) / 2
        const y = Math.min(f[2][1], f[3][1])
        label.style.transform = `translate(${Math.min(w - 130, Math.max(130, x))}px, ${Math.max(40, y - 14)}px) translate(-50%, -100%)`
      }
    }

    const tick = (now) => {
      const dt = Math.min(0.033, (now - last) / 1000 || 0)
      last = now
      if (now - born > 1050) {
        const gap = state.target - state.u
        if (Math.abs(gap) > 0.001) {
          // Full speed in the run, slowing into the hold.
          const step = Math.min(Math.abs(gap) * 7, state.speed) * dt
          state.u += Math.sign(gap) * Math.max(step, 0.0004)
          if (Math.abs(state.target - state.u) < 0.004) state.u = state.target
        } else if (state.pushed && state.target >= cascade.duration) {
          state.pushed = false
          onSettled?.()
        }
      }
      draw()
      const idle = Math.abs(state.target - state.u) <= 0.001 && now - born > 1600 && !state.pushed
      raf = idle || !state.visible ? 0 : requestAnimationFrame(tick)
    }
    const wake = () => {
      if (raf || !state.visible) return
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }

    api.current.push = () => {
      if (reduced) {
        onSettled?.()
        return
      }
      if (state.u >= cascade.duration - 0.05) state.u = 0
      state.pushed = true
      state.speed = 1.5
      state.target = cascade.duration
      wake()
    }

    const onScroll = () => {
      if (reduced || state.pushed) return
      const p = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.75)))
      state.speed = 3.2
      state.target = HOLD + (cascade.duration - HOLD) * p
      wake()
    }

    const inside = (x, y, pts) => {
      let hit = false
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i]
        const [xj, yj] = pts[j]
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit
      }
      return hit
    }
    const pick = (e) => {
      const r = canvas.getBoundingClientRect()
      return faces.findIndex((f) => f && inside(e.clientX - r.left, e.clientY - r.top, f))
    }
    const onMove = (e) => {
      if (e.pointerType === 'touch') return
      const hit = pick(e)
      if (hit === state.hover) return
      state.hover = hit
      canvas.style.cursor = hit >= 0 ? 'pointer' : ''
      setHovered(hit)
      draw()
    }
    const onLeave = () => {
      state.hover = -1
      setHovered(-1)
      draw()
    }
    const onClick = (e) => {
      const hit = pick(e)
      if (hit >= 0) navigate(`/project/${projects[hit].id}`)
    }

    const theme = new MutationObserver(() => {
      colours()
      draw()
    })
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    const size = new ResizeObserver(resize)
    const seen = new IntersectionObserver(([entry]) => {
      state.visible = entry.isIntersecting
      if (state.visible) wake()
    })
    colours()
    resize()
    size.observe(canvas)
    seen.observe(canvas)
    window.addEventListener('scroll', onScroll, { passive: true })
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerleave', onLeave)
    canvas.addEventListener('click', onClick)
    return () => {
      cancelAnimationFrame(raf)
      theme.disconnect()
      size.disconnect()
      seen.disconnect()
      window.removeEventListener('scroll', onScroll)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('click', onClick)
    }
  }, [navigate, onSettled, tiles])

  return (
    <div className="chain" lang={i18n.language}>
      <canvas ref={canvasRef} role="img" aria-label={t('hero.chain', { count: N })} />
      <span ref={labelRef} className="chain-label" data-on={hovered >= 0} aria-hidden="true">
        {hovered >= 0 ? t(`projects.${projects[hovered].id}.title`) : ''}
      </span>
    </div>
  )
}

export default DominoChain
