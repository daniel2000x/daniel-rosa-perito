import './coverage-map.css'
import { animateCard } from './card-motion'
import mapUrl from './data/brasil-ufs.json?url'
import { cityDecoys, initialAppointments, stateNames } from './data/coverage'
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
const chosen = new Set()
const correctStates = new Set()
const correctCities = new Set()
const missedCities = new Set()

let appointments = initialAppointments
let currentState = null
let attempts = 0
let quiz = false
let view3D = null

function statusFor(uf) {
  if (quiz && !chosen.has(uf)) return 'neutral'
  if (appointments[uf]) return 'appointed'
  if (quiz || unlistedStates.has(uf)) return 'unlisted'
  return 'registered'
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
  view3D?.update(currentState, statusFor)
  byId('stateScore').textContent = `${correctStates.size} / ${Object.keys(appointments).length}`
  byId('cityScore').textContent = `${correctCities.size} / ${countCities()}`
  byId('attemptScore').textContent = attempts
}

function countCities() {
  return Object.values(appointments).reduce((sum, cities) => sum + Object.keys(cities).length, 0)
}

function selectState(uf) {
  const selectionChanged = currentState !== uf
  currentState = uf
  if (quiz && !chosen.has(uf)) {
    chosen.add(uf)
    attempts++
    if (appointments[uf]) correctStates.add(uf)
  }
  renderPanel()
  updateMap()
  if (selectionChanged) {
    animateCard(panelContent)
    animateCard(mapSelection)
  }
}

function renderPanel() {
  panelContent.dataset.status = currentState ? statusFor(currentState) : 'neutral'
  byId('geoTitle').textContent = currentState ? stateNames[currentState] : 'Selecione um estado'
  byId('geoLabel').textContent = currentState || (quiz ? 'DESAFIO' : 'ATUAÇÃO NACIONAL')
  options.replaceChildren()
  options.hidden = true
  registration.hidden = quiz || !currentState
  mapSelection.hidden = !currentState

  if (!currentState) {
    message.textContent = quiz
      ? 'Descubra em quais estados houve nomeações e depois encontre as localidades.'
      : `${stateCodes.length - unlistedStates.size} UFs com cadastro informado · ${Object.keys(appointments).length} com nomeações registradas.`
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
  const selectionSummary = [stateNames[uf]]
  if (!quiz) selectionSummary.push(isRegistered ? 'Cadastrado' : 'Cadastro não informado')
  selectionSummary.push(total ? nominations : 'Sem nomeações registradas')
  mapSelection.textContent = selectionSummary.join(' · ')
  message.textContent = total ? `${nominations} em ${localities}.` : 'Sem nomeações registradas nesta UF.'

  if (!total) return

  if (quiz) {
    message.textContent = `Acertou! ${nominations}. Encontre ${localities} entre as opções.`
    const decoys = (cityDecoys[uf] ?? []).filter((name) => !Object.hasOwn(rows, name))
    const choices = [...cities, ...decoys].sort((a, b) => a.localeCompare(b, 'pt-BR'))
    for (const city of choices) addCityGuess(uf, city, rows)
  } else {
    const list = document.createElement('ul')
    for (const city of cities.sort((a, b) => rows[b] - rows[a] || a.localeCompare(b, 'pt-BR'))) {
      const row = document.createElement('li')
      const name = document.createElement('span')
      const total = document.createElement('strong')
      name.textContent = city
      total.textContent = rows[city]
      total.setAttribute('aria-label', `${rows[city]} ${rows[city] === 1 ? 'nomeação' : 'nomeações'}`)
      row.append(name, total)
      list.append(row)
    }
    options.append(list)
  }
  options.hidden = false
}

function addCityGuess(uf, city, rows) {
  const button = document.createElement('button')
  const key = `${uf}|${city}`
  button.type = 'button'

  function updateGuess() {
    const hit = correctCities.has(key)
    const miss = missedCities.has(key)
    button.classList.toggle('correct', hit)
    button.classList.toggle('incorrect', miss)
    button.disabled = hit || miss
    button.textContent = city + (hit ? ` · ${rows[city]} ✓` : miss ? ' · não registrada' : '')
  }

  button.addEventListener('click', () => {
    attempts++
    if (Object.hasOwn(rows, city)) {
      correctCities.add(key)
      message.textContent = correctCities.size === countCities() && correctStates.size === Object.keys(appointments).length
        ? 'Você descobriu todos os estados e localidades registrados.'
        : `Acertou ${city}! ${rows[city]} ${rows[city] === 1 ? 'nomeação registrada' : 'nomeações registradas'}.`
    } else {
      missedCities.add(key)
      message.textContent = 'Essa localidade não consta na base de nomeações desta UF.'
    }
    updateGuess()
    updateMap()
  })
  updateGuess()
  options.append(button)
}

function resetQuiz() {
  chosen.clear()
  correctStates.clear()
  correctCities.clear()
  missedCities.clear()
  attempts = 0
  currentState = null
  renderPanel()
  updateMap()
}

function setMode(nextQuiz) {
  quiz = nextQuiz
  byId('quizMode').setAttribute('aria-pressed', String(quiz))
  byId('exploreMode').setAttribute('aria-pressed', String(!quiz))
  byId('geoScore').hidden = !quiz
  byId('resetGame').hidden = !quiz
  byId('quizLegend').hidden = !quiz
  byId('exploreLegend').hidden = quiz
  currentState = null
  renderPanel()
  updateMap()
}

function drawFlatMap({ width, height, states }) {
  flatMap.setAttribute('viewBox', `-16 -16 ${width + 32} ${height + 32}`)
  for (const [uf, { polygons, label }] of Object.entries(states)) {
    const group = document.createElementNS(svgNamespace, 'g')
    const path = document.createElementNS(svgNamespace, 'path')
    const title = document.createElementNS(svgNamespace, 'title')
    const text = document.createElementNS(svgNamespace, 'text')
    path.setAttribute('d', polygons.flat().map((ring) => `M${ring.join('L')}Z`).join(' '))
    path.setAttribute('class', 'geo-shape')
    path.setAttribute('fill-rule', 'evenodd')
    title.textContent = stateNames[uf]
    path.append(title)
    path.addEventListener('click', () => selectState(uf))
    text.setAttribute('class', 'geo-uf')
    text.setAttribute('x', label[0])
    text.setAttribute('y', label[1])
    text.setAttribute('text-anchor', 'middle')
    text.setAttribute('dominant-baseline', 'central')
    text.textContent = uf
    group.append(path, text)
    flatMap.append(group)
    stateShapes.set(uf, group)
  }
  flatMap.removeAttribute('hidden')
  byId('mapType').textContent = 'Mapa 2D'
  updateMap()
}

async function loadMap() {
  try {
    const response = await fetch(mapUrl)
    if (!response.ok) throw new Error('Malha do IBGE indisponível')
    const geography = await response.json()
    drawFlatMap(geography)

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
      onContextLost() {
        view3D?.dispose()
        view3D = null
        sceneHost.hidden = true
        flatMap.removeAttribute('hidden')
        byId('mapType').textContent = 'Mapa 2D'
      },
    })
    flatMap.setAttribute('hidden', '')
    byId('mapType').textContent = 'Mapa 3D'
    updateMap()
  } catch {
    sceneHost.hidden = true
    if (!stateShapes.size) {
      viewport.hidden = true
      byId('mapType').textContent = 'Seleção por sigla'
    }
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

byId('exploreMode').addEventListener('click', () => setMode(false))
byId('quizMode').addEventListener('click', () => setMode(true))
byId('resetGame').addEventListener('click', resetQuiz)
document.addEventListener('dr:map', ({ detail }) => {
  const changed = JSON.stringify(appointments) !== JSON.stringify(detail)
  appointments = detail
  if (quiz && changed) resetQuiz()
  else if (changed) {
    renderPanel()
    updateMap()
  }
})

renderPanel()
updateMap()
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    observer.disconnect()
    loadMap()
  }, { rootMargin: '450px' })
  observer.observe(viewport)
} else {
  loadMap()
}
