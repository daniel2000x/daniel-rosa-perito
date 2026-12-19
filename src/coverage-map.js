import './coverage-map.css'
import { animateCard } from './card-motion'
import geography from './data/brasil-ufs.json'
import { addMapLabel, placeMapLabels } from './map-labels'
import { initialAppointments, stateNames } from './data/coverage'
import { estadosSemCadastro } from './data/pericias'

const unlistedStates = new Set(estadosSemCadastro)
const stateCodes = Object.keys(stateNames).sort()
const svgNamespace = 'http://www.w3.org/2000/svg'
const byId = (id) => document.getElementById(id)
const viewport = byId('geoViewport')
const flatMap = byId('realGeo')
const sceneHost = byId('geoScene')
const panelContent = byId('geoPanelContent')
const options = byId('cityOptions')
const registration = byId('geoRegistration')
const message = byId('geoMessage')
const mapSelection = byId('geoMapSelection')
const stateButtons = new Map()
const stateShapes = new Map()

let appointments = initialAppointments
let currentState = null
let view3D = null

function statusFor(uf) {
  if (appointments[uf]) return 'appointed'
  return unlistedStates.has(uf) ? 'unlisted' : 'registered'
}

function updateMap() {
  for (const uf of stateCodes) {
    const selected = currentState === uf
    const status = statusFor(uf)
    const button = stateButtons.get(uf)
    button.dataset.status = status
    button.setAttribute('aria-pressed', String(selected))

    const shape = stateShapes.get(uf)
    if (shape) {
      shape.dataset.status = status
      shape.classList.toggle('current', selected)
    }
  }
  if (view3D) view3D.update(currentState, statusFor)
  else positionFlatLabels()
}

function selectState(uf) {
  if (currentState === uf) return
  currentState = uf
  renderPanel()
  updateMap()
  animateCard(panelContent)
  animateCard(mapSelection)
}

function renderPanel() {
  panelContent.dataset.status = currentState ? statusFor(currentState) : 'neutral'
  byId('geoTitle').textContent = currentState ? stateNames[currentState] : 'Selecione um estado'
  byId('geoLabel').textContent = currentState || 'ATUAÇÃO NACIONAL'
  options.replaceChildren()
  options.hidden = true
  registration.hidden = !currentState
  mapSelection.hidden = !currentState

  if (!currentState) {
    message.textContent = `${stateCodes.length - unlistedStates.size} UFs com cadastro informado · ${Object.keys(appointments).length} com nomeações registradas.`
    return
  }

  const uf = currentState
  const isRegistered = !unlistedStates.has(uf)
  registration.dataset.registered = String(isRegistered)
  registration.textContent = isRegistered ? 'Cadastrado para atuação' : 'Cadastro não informado'
  const rows = appointments[uf]
  const cities = Object.keys(rows ?? {})
  const total = Object.values(rows ?? {}).reduce((sum, count) => sum + count, 0)
  const localities = `${cities.length} ${cities.length === 1 ? 'localidade' : 'localidades'}`
  const nominations = `${total} ${total === 1 ? 'nomeação registrada' : 'nomeações registradas'}`
  const selectionSummary = [
    stateNames[uf],
    isRegistered ? 'Cadastrado' : 'Cadastro não informado',
    total ? nominations : 'Sem nomeações registradas',
  ]
  mapSelection.textContent = selectionSummary.join(' · ')
  message.textContent = total ? `${nominations} em ${localities}.` : 'Sem nomeações registradas nesta UF.'

  if (!total) return

  const list = document.createElement('ul')
  for (const city of cities.sort((a, b) => rows[b] - rows[a] || a.localeCompare(b, 'pt-BR'))) {
    const row = document.createElement('li')
    const name = document.createElement('span')
    const count = document.createElement('strong')
    name.textContent = city
    count.textContent = rows[city]
    count.setAttribute('aria-label', `${rows[city]} ${rows[city] === 1 ? 'nomeação' : 'nomeações'}`)
    row.append(name, count)
    list.append(row)
  }
  options.append(list)
  options.hidden = false
}

function positionFlatLabels() {
  const transform = flatMap.getCTM()
  if (!transform || view3D) return
  const positions = {}
  for (const [uf, { label }] of Object.entries(geography.states)) {
    const point = new DOMPoint(...label).matrixTransform(transform)
    positions[uf] = [point.x, point.y]
  }
  placeMapLabels(positions, currentState, statusFor)
}

function drawFlatMap({ width, height, states }) {
  flatMap.setAttribute('viewBox', `-16 -16 ${width + 122} ${height + 32}`)
  for (const [uf, { polygons }] of Object.entries(states)) {
    const group = document.createElementNS(svgNamespace, 'g')
    const path = document.createElementNS(svgNamespace, 'path')
    const title = document.createElementNS(svgNamespace, 'title')
    path.setAttribute('d', polygons.flat().map((ring) => `M${ring.join('L')}Z`).join(' '))
    path.setAttribute('class', 'geo-shape')
    path.setAttribute('fill-rule', 'evenodd')
    title.textContent = stateNames[uf]
    path.append(title)
    path.addEventListener('click', () => selectState(uf))
    addMapLabel(uf, selectState)
    group.append(path)
    flatMap.append(group)
    stateShapes.set(uf, group)
  }
  new ResizeObserver(positionFlatLabels).observe(viewport)
  byId('mapType').textContent = 'Mapa 2D'
  updateMap()
}

async function load3D() {
  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
    if (!context) return
    const { createBrazilMap3D } = await import('./brazil-map-3d.js')
    sceneHost.hidden = false
    view3D = createBrazilMap3D(sceneHost, geography, {
      canvas,
      context,
      stateNames,
      selectState,
      renderLabels: positions => placeMapLabels(positions, currentState, statusFor),
      onContextLost() {
        view3D?.dispose()
        view3D = null
        sceneHost.hidden = true
        flatMap.removeAttribute('hidden')
        byId('mapType').textContent = 'Mapa 2D'
        positionFlatLabels()
      },
    })
    flatMap.setAttribute('hidden', '')
    byId('mapType').textContent = 'Mapa 3D'
    updateMap()
  } catch {
    sceneHost.hidden = true
    flatMap.removeAttribute('hidden')
    positionFlatLabels()
  }
}

for (const uf of stateCodes) {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'geo-tile'
  button.textContent = uf
  button.title = stateNames[uf]
  button.setAttribute('aria-label', stateNames[uf])
  button.addEventListener('click', () => selectState(uf))
  byId('geoList').append(button)
  stateButtons.set(uf, button)
}

document.addEventListener('dr:map', ({ detail }) => {
  if (JSON.stringify(appointments) === JSON.stringify(detail)) return
  appointments = detail
  renderPanel()
  updateMap()
})

renderPanel()
drawFlatMap(geography)
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    observer.disconnect()
    load3D()
  }, { rootMargin: '450px' })
  observer.observe(viewport)
} else {
  load3D()
}
