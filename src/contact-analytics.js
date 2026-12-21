import { inject, track } from '@vercel/analytics'

inject()

// Fixed service identifiers only. Never collect the form or the message URL.
document.addEventListener('click', event => {
  const channel = event.target.closest('a[data-contact-channel]')?.dataset.contactChannel
  if (!channel) return

  const area = document.body.dataset.contactArea
    || document.getElementById('contactTopic')?.value
    || 'geral'
  track('contato_profissional', { canal: channel, area })
})
