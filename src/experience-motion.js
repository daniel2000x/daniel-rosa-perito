import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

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

  for (const target of about.querySelectorAll('.authority-grid, .credential > div')) {
    gsap.from(target, {
      y: 12,
      opacity: 0.86,
      duration: 0.55,
      ease: 'power2.out',
      clearProps: 'opacity,transform',
      scrollTrigger: {
        trigger: target.closest('.credential') ?? target,
        start: 'clamp(top 92%)',
        once: true,
      },
    })
  }
}, hero)

if (import.meta.hot) {
  import.meta.hot.dispose(() => motion.revert())
}
