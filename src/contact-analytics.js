import { inject, track } from '@vercel/analytics'

inject()

let area = document.body.dataset.contactArea || 'geral'

document.addEventListener('click', event => {
  const link = event.target.closest('a')
  if (!link) return

  if (link.hash === '#contato' && link.pathname === location.pathname) {
    area = link.dataset.contactEntry === 'specialty'
      ? document.querySelector('#labTitle')?.textContent.trim() || 'geral'
      : 'geral'
  }

  if (link.dataset.contactChannel) {
    track('contato_profissional', { canal: link.dataset.contactChannel, area })
  }
})
