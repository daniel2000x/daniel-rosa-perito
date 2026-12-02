const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const activeAnimations = new Map()

function cancelActiveAnimations() {
  for (const animation of activeAnimations.values()) animation.cancel()
  activeAnimations.clear()
}

function onMotionChange() {
  if (reducedMotion.matches) cancelActiveAnimations()
}

reducedMotion.addEventListener('change', onMotionChange)

export function animateCard(element, delay = 0) {
  activeAnimations.get(element)?.cancel()
  if (reducedMotion.matches || typeof element.animate !== 'function') return

  const animation = element.animate(
    [{ translate: '0 10px', opacity: 0.84 }, { translate: '0 0', opacity: 1 }],
    { duration: 260, delay, easing: 'cubic-bezier(0.2, 0, 0, 1)', fill: 'backwards' },
  )
  activeAnimations.set(element, animation)

  function releaseAnimation() {
    if (activeAnimations.get(element) === animation) activeAnimations.delete(element)
  }

  animation.onfinish = releaseAnimation
  animation.oncancel = releaseAnimation
  return animation
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    reducedMotion.removeEventListener('change', onMotionChange)
    cancelActiveAnimations()
  })
}
