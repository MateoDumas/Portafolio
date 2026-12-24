import {
  CanvasTexture,
  Color,
  DirectionalLight,
  Group,
  InstancedMesh,
  MathUtils,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Scene,
  ShadowMaterial,
  SRGBColorSpace,
  WebGLRenderer,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { clipFor, stillFor } from '../data/projects'

const W = 6.4
const H = 4.15
const D = 4.4
const SCREEN = { w: 960, h: 600 }
const { clamp, smoothstep } = MathUtils

// A lit laptop that opens on arrival, runs each project's clip and shuts on the way out.
// `position()` gives the scroll position in stops: 0 is the cover, 1 the first project.
export function createStudio(canvas, { items, reduced, position, onStop, onReady }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.shadowMap.enabled = true
  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const env = pmrem.fromScene(room, 0.03)
  scene.environment = env.texture
  room.dispose()
  pmrem.dispose()
  const camera = new PerspectiveCamera(32, 1, 0.1, 100)

  const metal = new MeshPhysicalMaterial({ metalness: 0.9, roughness: 0.36 })
  const pad = new MeshPhysicalMaterial({ metalness: 0.9, roughness: 0.46 })
  const black = new MeshPhysicalMaterial({ color: '#050505', roughness: 0.4, clearcoat: 0.6 })
  const ground = new ShadowMaterial({ transparent: true, opacity: 0.24 })

  const picture = Object.assign(document.createElement('canvas'), { width: SCREEN.w, height: SCREEN.h })
  const g = picture.getContext('2d')
  const texture = new CanvasTexture(picture)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  const display = new MeshBasicMaterial({ map: texture, toneMapped: false })
  // The set is black and white, and so is what plays on it.
  display.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      '#include <map_fragment>\ndiffuseColor.rgb = vec3(dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)));',
    )
  }

  const geometries = []
  const box = (...size) => {
    const geometry = new RoundedBoxGeometry(...size)
    geometries.push(geometry)
    return geometry
  }
  const part = (geometry, material, x, y, z) => {
    const mesh = new Mesh(geometry, material)
    mesh.position.set(x, y, z)
    mesh.castShadow = true
    return mesh
  }

  const laptop = new Group()
  const lid = new Group()
  lid.position.set(0, 0.1, -D / 2 + 0.05)
  const keys = new InstancedMesh(box(0.36, 0.05, 0.32, 2, 0.02), black, 71)
  const m = new Matrix4()
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 14; col++) {
      keys.setMatrixAt(row * 14 + col, m.makeTranslation((col - 6.5) * 0.41, 0.1, -1.55 + row * 0.38))
    }
  }
  keys.setMatrixAt(70, m.makeScale(6, 1, 1).setPosition(0, 0.1, 0.35))
  const face = new PlaneGeometry(W - 0.4, (W - 0.4) * 0.625)
  const table = new PlaneGeometry(90, 90)
  geometries.push(face, table)
  const glow = new PointLight('#fff', 0, 9)
  glow.position.set(0, 1.9, -0.6)
  lid.add(
    part(box(W, H, 0.12, 6, 0.06), metal, 0, H / 2, -0.06),
    part(box(W - 0.08, H - 0.08, 0.02, 4, 0.01), black, 0, H / 2, 0.005),
    part(face, display, 0, H / 2 + 0.02, 0.02),
  )
  laptop.add(part(box(W, 0.17, D, 6, 0.08), metal, 0, 0, 0), part(box(2.3, 0.02, 1.15, 2, 0.01), pad, 0, 0.085, 1.42), keys, lid, glow)
  laptop.position.y = -1.7
  const desk = new Mesh(table, ground)
  desk.rotation.x = -Math.PI / 2
  desk.position.y = -1.8
  desk.receiveShadow = true
  const rim = new DirectionalLight('#fff', 3)
  rim.position.set(-6, 5, -6)
  const key = new DirectionalLight('#fff', 1.1)
  key.position.set(5, 9, 6)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.radius = 8
  key.shadow.normalBias = 0.04
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 })
  scene.add(laptop, desk, rim, key)

  const media = items.map((project) => {
    const clip = clipFor(project.id)
    const poster = new Image()
    poster.src = stillFor(project)
    const video = clip && Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'none', src: clip })
    return { poster, video, fit: project.type === 'data' ? Math.min : Math.max }
  })
  const draw = ({ poster, video, fit }, y) => {
    const live = video && video.readyState > 1
    const source = live ? video : poster
    const w = live ? video.videoWidth : poster.naturalWidth
    const h = live ? video.videoHeight : poster.naturalHeight
    g.fillStyle = '#fff'
    g.fillRect(0, y, SCREEN.w, SCREEN.h)
    if (!w) return
    const k = fit(SCREEN.w / w, SCREEN.h / h)
    g.save()
    g.beginPath()
    g.rect(0, y, SCREEN.w, SCREEN.h)
    g.clip()
    g.drawImage(source, (SCREEN.w - w * k) / 2, y + (SCREEN.h - h * k) / 2, w * k, h * k)
    g.restore()
  }

  const last = items.length - 1
  const born = performance.now()
  const aim = { x: 0, y: 0, tx: 0, ty: 0 }
  const spin = { angle: 0, speed: 0, grab: null }
  const size = { w: 0, h: 0, tall: false }
  let dark = true
  let pos = position()
  let playing = -1
  let stop = -1
  let seen = ''
  let drawn = 0
  let raf = 0
  let then = born
  let visible = true

  const paint = () => {
    dark = document.documentElement.dataset.theme === 'dark'
    metal.color = new Color(dark ? '#6a6a6a' : '#c4c4c4')
    pad.color = new Color(dark ? '#555' : '#b4b4b4')
    scene.environmentIntensity = dark ? 0.42 : 0.95
    rim.intensity = dark ? 3 : 1.4
    key.intensity = dark ? 1.1 : 1.8
    // A black table shows no shadow, so none is computed there.
    key.castShadow = !dark
    desk.visible = !dark
  }

  const play = (index) => {
    if (index === playing) return
    media[playing]?.video?.pause()
    playing = index
    // Autoplay can be refused; the still image stays on screen.
    if (!reduced) media[index]?.video?.play().catch(() => {})
  }

  const frame = (now) => {
    raf = visible ? requestAnimationFrame(frame) : 0
    if (!size.w) return
    const dt = Math.min(0.05, (now - then) / 1000)
    then = now
    const goal = position()
    pos = reduced ? Math.round(goal) : pos + (goal - pos) * (1 - Math.exp(-dt * 8))
    const at = clamp(Math.round(pos), 0, last + 1)
    if (at !== stop) {
      stop = at
      onStop(at)
      play(Math.max(0, at - 1))
    }

    const q = clamp(pos - 1, 0, last)
    const a = Math.floor(q)
    const slide = smoothstep(q - a, 0.3, 0.7)
    // The screen is only redrawn when its picture changed.
    const state = `${a}|${slide.toFixed(3)}|${media[a].video?.currentTime}|${media[a].poster.complete}|${media[a + 1]?.video?.currentTime}|${media[a + 1]?.poster.complete}`
    if (state !== seen && now - drawn > 33) {
      seen = state
      drawn = now
      draw(media[a], -slide * SCREEN.h)
      if (slide > 0) draw(media[a + 1], (1 - slide) * SCREEN.h)
      texture.needsUpdate = true
    }

    const ease = 1 - Math.exp(-dt * 4)
    aim.x += (aim.tx - aim.x) * ease
    aim.y += (aim.ty - aim.y) * ease
    if (spin.grab === null) {
      spin.angle += spin.speed
      spin.speed *= Math.exp(-dt * 4)
      spin.angle *= Math.exp(-dt * 1.8)
    }
    const age = reduced ? 9 : (now - born) / 1000
    const open = 1 - (1 - clamp((age - 0.25) / 1.6, 0, 1)) ** 4
    const shut = reduced ? 0 : smoothstep(pos, last + 1.12, last + 1.75)
    const lit = open * (1 - shut)
    const near = clamp(pos, 0, 1)
    lid.rotation.x = 1.55 - lit * 1.81
    glow.intensity = (dark ? 14 : 3) * lit
    const turn = pos > 1 ? Math.sin((Math.min(pos, last + 1) - 1) * Math.PI) * 0.3 : 0
    laptop.rotation.y = -0.62 + near * 0.36 + turn + aim.x * 0.16 + spin.angle
    laptop.rotation.x = 0.04 - aim.y * 0.05
    // Step back when the room beside or above the text gets tight.
    const z = size.tall
      ? (39.5 - near * 5 - 7 * Math.min(1, size.w / size.h / 0.8)) * (size.h < 660 ? 1.18 : 1)
      : (19 - near * 2.6) * Math.max(1, 1.58 / (size.w / size.h))
    camera.position.set(0, 2.5 - near * 0.8, z)
    camera.lookAt(0, 0.1, 0)
    renderer.render(scene, camera)
    if (drawn && !canvas.dataset.on) {
      canvas.dataset.on = 'true'
      onReady()
    }
  }
  const wake = () => {
    if (raf || !visible) return
    then = performance.now()
    raf = requestAnimationFrame(frame)
  }

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    size.w = w
    size.h = h
    // Same switch as the stylesheet: beside the text, or above it.
    size.tall = window.matchMedia('(max-aspect-ratio: 95/100)').matches
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.setViewOffset(w, h, size.tall ? 0 : -0.23 * w, size.tall ? 0.215 * h : 0, w, h)
  }

  const onMove = (e) => {
    if (e.pointerType === 'touch' || reduced) return
    aim.tx = (e.clientX / window.innerWidth) * 2 - 1
    aim.ty = 1 - (e.clientY / window.innerHeight) * 2
    if (spin.grab !== null) {
      spin.speed = (e.clientX - spin.grab) * 0.007
      spin.angle += spin.speed
      spin.grab = e.clientX
    }
  }
  const onDown = (e) => {
    if (e.pointerType === 'touch' || reduced) return
    spin.grab = e.clientX
    canvas.style.cursor = 'grabbing'
  }
  const onUp = () => {
    spin.grab = null
    canvas.style.cursor = ''
  }

  const theme = new MutationObserver(paint)
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  const watch = new ResizeObserver(resize)
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) {
      if (!reduced) media[playing]?.video?.play().catch(() => {})
      wake()
    } else media[playing]?.video?.pause()
  })
  paint()
  resize()
  watch.observe(canvas)
  view.observe(canvas)
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointerdown', onDown)
  wake()

  return () => {
    visible = false
    cancelAnimationFrame(raf)
    theme.disconnect()
    watch.disconnect()
    view.disconnect()
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onUp)
    canvas.removeEventListener('pointerdown', onDown)
    delete canvas.dataset.on
    for (const { video } of media) {
      video?.pause()
      video?.removeAttribute('src')
      video?.load()
    }
    for (const thing of [...geometries, metal, pad, black, ground, display, texture, env, keys]) thing.dispose()
    renderer.dispose()
  }
}
