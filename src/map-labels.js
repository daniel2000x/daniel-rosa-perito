// One overlay for both renderers, measured in screen pixels. The narrow coastal
// states get a separate column so their labels stay legible on small screens.
const coast = ['RN', 'PB', 'PE', 'AL', 'SE']
const svg = 'http://www.w3.org/2000/svg'
const layer = document.getElementById('mapLabels')
const labels = new Map()

export function addMapLabel(uf, selectState) {
  const group = document.createElementNS(svg, 'g')
  const text = document.createElementNS(svg, 'text')
  text.textContent = uf
  if (coast.includes(uf)) {
    const line = document.createElementNS(svg, 'line')
    group.append(line)
  }
  group.append(text)
  text.addEventListener('click', () => selectState(uf))
  layer.append(group)
  labels.set(uf, group)
}

export function placeMapLabels(positions, current, statusFor) {
  const { clientWidth: width, clientHeight: height } = layer
  const gap = Math.max(18, Math.min(32, height * .065))
  const occupied = []
  // Keep the selected state visible when a compact screen forces a choice.
  for (const uf of new Set([...coast, current, ...labels.keys()])) {
    if (!uf) continue
    const [x, y] = positions[uf]
    const group = labels.get(uf)
    const row = coast.indexOf(uf)
    const tx = row < 0 ? x : width - 17
    const ty = row < 0 ? y : height * .355 + (row - 2) * gap
    const overlap = occupied.some(([px, py]) => Math.abs(px - tx) < 22 && Math.abs(py - ty) < 16)
    group.style.display = overlap ? 'none' : ''
    if (overlap) continue
    occupied.push([tx, ty])
    group.dataset.status = statusFor(uf)
    group.classList.toggle('current', uf === current)
    const text = group.lastElementChild
    text.setAttribute('x', tx)
    text.setAttribute('y', ty)
    if (row < 0) continue
    const line = group.firstElementChild
    line.setAttribute('x1', x)
    line.setAttribute('y1', y)
    line.setAttribute('x2', tx - 11)
    line.setAttribute('y2', ty)
  }
}
