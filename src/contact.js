// Keep the draft in the page. No contact details go into site URLs or analytics.
const form = document.getElementById('contactForm')
const review = document.getElementById('contactReview')
const draft = document.getElementById('messageDraft')
const email = document.getElementById('draftEmail')
const status = document.getElementById('copyStatus')
const submit = form.querySelector('[type="submit"]')
const recipient = document.querySelector('.contact-link[data-contact-channel="email"]').href

form.addEventListener('input', event => {
  event.target.setCustomValidity('')
  review.hidden = true
  submit.hidden = false
  email.removeAttribute('href')
  draft.value = ''
  status.textContent = ''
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
    value('escritorio') && 'OAB ou escritório: ' + value('escritorio'),
    value('cidade') && 'Cidade: ' + value('cidade'),
    'Tipo de processo: ' + value('tipo'),
    '\n' + value('resumo'),
  ].filter(Boolean).join('\n')
  email.href = recipient + '?subject=Consulta%20sobre%20per%C3%ADcia%20digital&body='
    + encodeURIComponent(draft.value.replaceAll('\n', '\r\n'))
  submit.hidden = true
  review.hidden = false
  draft.focus()
})

document.getElementById('copyDraft').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(draft.value)
    status.textContent = 'Texto copiado. Cole no aplicativo e confirme o envio.'
  } catch {
    draft.select()
    status.textContent = 'Use a opção Copiar do seu dispositivo para copiar o texto selecionado.'
  }
})

form.hidden = false
