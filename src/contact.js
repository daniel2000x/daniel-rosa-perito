// Keep the draft in the browser. Only the public service identifier travels between pages.
const form = document.getElementById('contactForm')
const topic = document.getElementById('contactTopic')
const review = document.getElementById('contactReview')
const draft = document.getElementById('messageDraft')
const email = document.getElementById('draftEmail')
const status = document.getElementById('copyStatus')
const submit = form.querySelector('[type="submit"]')
const recipient = document.querySelector('.contact-link[data-contact-channel="email"]').href

function invalidateDraft() {
  review.hidden = true
  submit.hidden = false
  email.removeAttribute('href')
  draft.value = ''
  status.textContent = ''
}

const specialties = topic.querySelector('optgroup')
for (const link of document.querySelectorAll('.service-links a')) {
  specialties.append(new Option(link.textContent.trim(), link.pathname.split('/').pop()))
}

function selectTopic(slug) {
  if (slug === topic.value) return
  // Only a value matching one of the site's options can reach the draft or analytics.
  topic.value = slug
  if (!topic.value) topic.value = 'geral'
  invalidateDraft()
}

const requestedTopic = new URLSearchParams(location.search).get('area')
if (requestedTopic) selectTopic(requestedTopic)
topic.addEventListener('change', invalidateDraft)
document.addEventListener('click', event => {
  const link = event.target.closest('a[data-topic]')
  if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  selectTopic(link.dataset.topic)
})

form.addEventListener('input', event => {
  event.target.setCustomValidity('')
  invalidateDraft()
})

form.addEventListener('submit', event => {
  event.preventDefault()
  for (const field of form.querySelectorAll('[required]')) {
    if (!field.value.trim()) {
      field.setCustomValidity('Preencha este campo antes de continuar.')
      field.reportValidity()
      return
    }
  }
  const data = new FormData(form)
  const value = name => data.get(name).trim()
  draft.value = [
    'Olá, Daniel! Meu nome é ' + value('nome') + '.',
    topic.value !== 'geral' && 'Tema: ' + topic.selectedOptions[0].textContent,
    'Tipo de processo: ' + value('tipo'),
    value('prazo') && 'Prazo em curso: ' + value('prazo'),
    value('escritorio') && 'OAB ou escritório: ' + value('escritorio'),
    value('cidade') && 'Cidade: ' + value('cidade'),
    '\n' + value('resumo'),
  ].filter(Boolean).join('\n')
  email.href = recipient + '?subject=Consulta%20sobre%20per%C3%ADcia%20digital&body='
    + encodeURIComponent(draft.value.replaceAll('\n', '\r\n'))
  submit.hidden = true
  review.hidden = false
  draft.style.height = 'auto'
  draft.style.height = (draft.scrollHeight + 2) + 'px'
  draft.focus({ preventScroll: true })
  review.scrollIntoView({ block: 'nearest' })
})

document.getElementById('copyDraft').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(draft.value)
    status.textContent = 'Texto copiado. Cole no WhatsApp e confirme o envio.'
  } catch {
    draft.select()
    status.textContent = 'Use a opção Copiar do seu dispositivo para copiar o texto selecionado.'
  }
})

topic.closest('label').hidden = false
form.hidden = false
