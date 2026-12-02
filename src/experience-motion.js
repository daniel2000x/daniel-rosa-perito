import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { animateCard } from './card-motion'

gsap.registerPlugin(ScrollTrigger)

const hero = document.querySelector('#inicio')
const about = document.querySelector('#sobre')
const motion = gsap.matchMedia()
let heroIntroPlayed = false

motion.add('(prefers-reduced-motion: no-preference)', () => {
  if (!heroIntroPlayed && hero.getBoundingClientRect().bottom > 0) {
    heroIntroPlayed = true

    gsap.timeline({
      defaults: { duration: 0.58, ease: 'power2.out', clearProps: 'opacity,transform' },
    })
      .from('.hero-intro > *', { y: 14, opacity: 0.75, stagger: 0.075 }, 0)
      .from('.hero-art', { x: 16, y: 8, scale: 0.985, opacity: 0.7, duration: 0.8 }, 0.08)
  }

  const aboutHeading = about.querySelector('.authority-grid')
  gsap.from(aboutHeading, {
    y: 12,
    opacity: 0.86,
    duration: 0.55,
    ease: 'power2.out',
    clearProps: 'opacity,transform',
    scrollTrigger: { trigger: aboutHeading, start: 'clamp(top 92%)', once: true },
  })
}, hero)

const cardSelector = [
  '.metric', '.credential', '.cv-band', '.radar-card', '.case-step', '.lab-display', '.choice',
  '.method-list > div', '.iso-card', '.geo-board', '.geo-panel', '.labor-strip', '.contact-link',
].join(', ')

function observeCardEntrances() {
  const viewed = new WeakSet()
  const observer = new IntersectionObserver((entries) => {
    const siblingsEntering = new Map()

    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting || !target.isConnected || viewed.has(target)) continue
      observer.unobserve(target)
      viewed.add(target)

      const group = target.parentElement
      const position = siblingsEntering.get(group) ?? 0
      siblingsEntering.set(group, position + 1)
      animateCard(target, Math.min(position, 3) * 36)
    }
  }, { threshold: 0.15 })

  function observeNewCards() {
    observer.disconnect()
    for (const card of document.querySelectorAll(cardSelector)) {
      if (!viewed.has(card)) observer.observe(card)
    }
  }

  document.addEventListener('dr:news', observeNewCards)
  observeNewCards()

  return () => {
    observer.disconnect()
    document.removeEventListener('dr:news', observeNewCards)
  }
}

const stopObservingCards = 'IntersectionObserver' in window ? observeCardEntrances() : undefined

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    motion.revert()
    stopObservingCards?.()
  })
}
