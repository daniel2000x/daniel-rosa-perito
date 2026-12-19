import './experience-v3.css'
import './contact-analytics.js'

const nav = document.querySelector('#nav')
const toggle = document.querySelector('.nav-toggle')
function setMenu(open) {
  nav.classList.toggle('open', open)
  toggle.setAttribute('aria-expanded', String(open))
  toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu')
  toggle.textContent = open ? '×' : '☰'
}
toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')))
nav.addEventListener('click', () => setMenu(false))
document.addEventListener('pointerdown', event => {
  if (!event.target.closest('.header')) setMenu(false)
})
window.matchMedia('(min-width: 981px)').addEventListener('change', () => setMenu(false))
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false)
    toggle.focus()
  }
})
const progress = document.querySelector('.progress')
let frame = 0
function updateProgress() {
  frame = 0
  const range = Math.max(1, document.documentElement.scrollHeight - innerHeight)
  progress.style.transform = `scaleX(${Math.min(1, Math.max(0, window.scrollY / range))})`
}
window.addEventListener('scroll', () => {
  if (!frame) frame = requestAnimationFrame(updateProgress)
}, { passive: true })
window.addEventListener('resize', updateProgress)
updateProgress()
document.getElementById('footerYear').textContent = String(new Date().getFullYear())
