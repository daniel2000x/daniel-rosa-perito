import {
  BufferGeometry, Color, ExtrudeGeometry, Group, LineBasicMaterial, LineSegments, Mesh,
  MeshBasicMaterial, OrthographicCamera, Path, Raycaster, Scene, Shape, Vector2, Vector3, WebGLRenderer,
} from 'three'
import { gsap } from 'gsap'

const depth = 0.18
const mapWidth = 10
const activeTint = new Color('#ccf9ff')
const strokeColor = '#83adbf'

export function createBrazilMap3D(host, geography, { canvas, context, stateNames, selectState, onContextLost }) {
  const scene = new Scene()
  const camera = new OrthographicCamera()
  camera.position.set(-0.45, 12, 7.8)
  camera.lookAt(0, 0, 0)
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
  canvas.className = 'geo-canvas'
  host.append(canvas)

  const labels = document.createElement('div')
  labels.className = 'geo-scene-labels'
  host.append(labels)
  const unit = mapWidth / geography.width
  const mapHeight = geography.height * unit
  const framePoint = new Vector3()
  const pointer = new Vector2()
  const raycaster = new Raycaster()
  const events = new AbortController()
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const colors = getComputedStyle(host)
  const palette = Object.fromEntries(['neutral', 'appointed', 'registered', 'unlisted'].map((status) => (
    [status, new Color(colors.getPropertyValue(`--geo-${status}`).trim())]
  )))

  const states = new Map()
  const targets = []
  let current = null
  let hovered = null
  let frame = null
  let width = 1
  let height = 1

  function toMapSpace([x, y]) {
    return [(x - geography.width / 2) * unit, (geography.height / 2 - y) * unit]
  }

  for (const [uf, { polygons, label }] of Object.entries(geography.states)) {
    const lines = []
    const shapes = polygons.map(([outline, ...holes]) => {
      const rings = [outline, ...holes].map((ring) => ring.map((point) => new Vector2(...toMapSpace(point))))
      for (const ring of rings) {
        for (let i = 0; i < ring.length; i++) {
          const start = ring[i]
          const end = ring[(i + 1) % ring.length]
          lines.push(new Vector3(start.x, start.y, depth + 0.006), new Vector3(end.x, end.y, depth + 0.006))
        }
      }
      const shape = new Shape(rings[0])
      shape.holes = rings.slice(1).map((ring) => new Path(ring))
      return shape
    })
    const group = new Group()
    group.rotation.x = -Math.PI / 2
    const top = new MeshBasicMaterial()
    const side = new MeshBasicMaterial()
    const border = new LineBasicMaterial({ color: strokeColor })
    const mesh = new Mesh(new ExtrudeGeometry(shapes, { depth, bevelEnabled: false, curveSegments: 1 }), [top, side])
    const outline = new LineSegments(new BufferGeometry().setFromPoints(lines), border)
    mesh.userData.uf = uf
    group.add(mesh, outline)
    scene.add(group)
    targets.push(mesh)

    const tag = document.createElement('span')
    tag.className = 'geo-scene-label'
    tag.textContent = uf
    tag.dataset.uf = uf
    labels.append(tag)
    const [x, y] = toMapSpace(label)
    states.set(uf, { group, top, side, border, tag, x, y, status: 'neutral', lift: 0 })
  }

  function invalidate() {
    if (frame === null) frame = requestAnimationFrame(render)
  }

  function render() {
    frame = null
    renderer.render(scene, camera)
    const occupied = []
    const order = new Set([current, hovered, ...states.keys()])
    for (const uf of order) {
      const state = states.get(uf)
      if (!state) continue
      framePoint.set(state.x, state.group.position.y + depth, -state.y).project(camera)
      const x = (framePoint.x + 1) * width / 2
      const y = (1 - framePoint.y) * height / 2
      const visible = !occupied.some(([px, py]) => Math.abs(px - x) < 20 && Math.abs(py - y) < 13)
      state.tag.hidden = !visible
      if (!visible) continue
      state.tag.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`
      occupied.push([x, y])
    }
  }

  function resize() {
    width = Math.max(host.clientWidth, 1)
    height = Math.max(host.clientHeight, 1)
    const aspect = width / height
    const halfHeight = Math.max(mapHeight * 0.45 + 0.35, (mapWidth / 2 + 0.33) / aspect)
    camera.left = -halfHeight * aspect
    camera.right = halfHeight * aspect
    camera.top = halfHeight
    camera.bottom = -halfHeight
    camera.updateProjectionMatrix()
    renderer.setSize(width, height, false)
    invalidate()
  }

  function updateStyles() {
    for (const [uf, state] of states) {
      const selected = uf === current
      const highlight = uf === hovered
      state.top.color.copy(palette[state.status]).lerp(activeTint, selected ? 0.34 : highlight ? 0.15 : 0)
      state.side.color.copy(state.top.color).multiplyScalar(0.46)
      state.border.color.set(selected ? '#f0ffff' : strokeColor)
      state.tag.dataset.status = state.status
      state.tag.classList.toggle('current', selected)

      const lift = selected ? 0.48 : highlight ? 0.12 : 0
      if (state.lift === lift && !reducedMotion.matches) continue
      state.lift = lift
      gsap.killTweensOf(state.group.position)
      if (reducedMotion.matches) {
        state.group.position.y = lift
      } else {
        const duration = selected ? 0.3 : highlight ? 0.1 : 0.22
        gsap.to(state.group.position, { y: lift, duration, ease: 'power2.out', onUpdate: invalidate })
      }
    }
    invalidate()
  }

  function hitTest(event) {
    const rect = canvas.getBoundingClientRect()
    pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, 1 - (event.clientY - rect.top) / rect.height * 2)
    raycaster.setFromCamera(pointer, camera)
    return raycaster.intersectObjects(targets)[0]?.object.userData.uf ?? null
  }

  function highlight(uf) {
    if (uf === hovered) return
    hovered = uf
    canvas.style.cursor = uf ? 'pointer' : ''
    canvas.title = uf ? stateNames[uf] : ''
    updateStyles()
  }

  const listenerOptions = { signal: events.signal }
  canvas.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'touch') highlight(hitTest(event))
  }, listenerOptions)
  canvas.addEventListener('pointerleave', () => highlight(null), listenerOptions)
  canvas.addEventListener('click', (event) => {
    const uf = hitTest(event)
    if (uf) selectState(uf)
  }, listenerOptions)
  canvas.addEventListener('webglcontextlost', onContextLost, listenerOptions)
  reducedMotion.addEventListener('change', updateStyles, listenerOptions)
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  resize()

  return {
    update(selected, statusFor) {
      current = selected
      for (const [uf, state] of states) state.status = statusFor(uf)
      updateStyles()
    },
    dispose() {
      events.abort()
      observer.disconnect()
      if (frame !== null) cancelAnimationFrame(frame)
      for (const state of states.values()) {
        gsap.killTweensOf(state.group.position)
        state.group.traverse((object) => object.geometry?.dispose())
        state.top.dispose()
        state.side.dispose()
        state.border.dispose()
      }
      renderer.dispose()
      host.replaceChildren()
    },
  }
}
