import { animateCard } from './card-motion'
import { stateNames } from './data/coverage'

const $=(s)=>document.querySelector(s);const svgNS='http://www.w3.org/2000/svg';const fp=$('#fingerprint');for(let i=0;i<15;i++){let p=document.createElementNS(svgNS,'path');const x=34+i*6.4,y=247-i*2.1,w=232-i*12.8;p.setAttribute('d',`M${x} ${y} C${x-24} ${76+i*3} ${150-w/2} ${24+i*7} 150 ${25+i*8} S${150+w/2+24} ${88+i*3} ${300-x} ${y-14} Q${290-x} ${280-i*2} ${253-i*5} ${300-i*4}`);fp.append(p)}
const labTitle = $('#labTitle')
const labDescription = $('#labDesc')
const labTags = $('#labTags')
const labGraphic = $('#labGraphic')
const labIcon = $('#labIcon')
const specialtyInfo = {
  'assinaturas-eletronicas': [labDescription.textContent, Array.from(labTags.children, tag => tag.textContent).join('|'), 'doc'],
  'biometria-facial-e-prova-de-vida': ['Exame técnico de mecanismos de identificação biométrica, prova de vida e registros de autenticação em contratações digitais.', 'Selfie|Prova de vida|Identidade', 'face'],
  'evidencias-digitais': ['Análise de elementos digitais relacionados ao processo, observando integridade, rastreabilidade e consistência.', 'Integridade|Rastreabilidade|Arquivos', 'finger'],
  'documentoscopia-digital-e-metadados': ['Exame de documentos eletrônicos, propriedades, metadados, datas, versões e outros elementos relevantes.', 'Metadados|Versões|Datas', 'doc'],
  'sistemas-e-softwares': ['Avaliação de aplicações, funcionalidades, registros produzidos por software e comportamento de ambientes computacionais.', 'Sistemas|Aplicações|Registros', 'grid'],
  'logs-e-registros-de-sistemas': ['Análise de logs, registros de acesso, eventos e autenticações produzidos por sistemas e infraestrutura.', 'Eventos|Logs|Acessos', 'grid'],
  'emails-e-comunicacoes-eletronicas': ['Exame de mensagens eletrônicas, cabeçalhos e registros associados à demanda judicial.', 'Mensagens|Cabeçalhos|Registros', 'doc'],
  'bancos-de-dados-e-registros': ['Análise de informações armazenadas, históricos de operações e consistência de dados.', 'Histórico|Registros|Consistência', 'grid'],
  'autenticidade-e-integridade-digital': ['Avaliação de hashes, registros e outros mecanismos técnicos de verificação de integridade.', 'Hash|Integridade|Autenticidade', 'finger'],
  'acessos-e-identificacao-digital': ['Análise de registros de acesso, usuários, autenticações e endereços IP.', 'IP|Autenticações|Usuários', 'face'],
  'quesitos-e-laudo-pericial': ['Exames técnicos orientados pelos quesitos e elaboração de laudo documentado e fundamentado.', 'Quesitos|Metodologia|Laudo', 'doc'],
  'blockchain-e-transacoes-digitais': ['Análise de transações em blockchain, endereços, hashes e registros distribuídos.', 'Transações|Endereços|Hashes', 'chain'],
  'ciberseguranca-e-incidentes-digitais': ['Exame de eventos de segurança, acessos e vestígios técnicos relacionados a incidentes digitais.', 'Logs|Eventos|Acessos', 'shield'],
  'assistencia-tecnica': ['Suporte técnico para partes e advogados, incluindo quesitos, acompanhamento, análise de laudos e parecer técnico.', 'Quesitos|Parecer|Acompanhamento', 'doc'],
}
const graphics={doc:labIcon.innerHTML,face:'<g fill="none" stroke="#b8daca" stroke-width="1.5"><path d="M87 58V25h33m80 0h33v33M87 142v33h33m80 0h33v-33"/><ellipse cx="160" cy="100" rx="46" ry="62"/><path d="M130 86h15m30 0h15m-30 4l-8 27h14m-24 16q18 11 36 0M114 74l92 0M114 126l92 0" stroke-dasharray="2 3"/></g>',finger:'<g fill="none" stroke="#b8daca" stroke-width="1.3" stroke-linecap="round">'+Array.from({length:10},(_,i)=>`<path d="M${94+i*5} ${166-i*2} C${63+i*6} ${47+i*4} ${140-i*2} ${15+i*7} 160 ${15+i*8} S${257-i*5} ${53+i*5} ${226-i*5} ${166-i*2}"/>`).join('')+'</g>',grid:'<g fill="#28434b" stroke="#b8daca" stroke-width="1.3">'+Array.from({length:9},(_,i)=>`<rect x="${99+i%3*43}" y="${39+Math.floor(i/3)*43}" width="36" height="36" rx="2"/>`).join('')+'</g><path d="M117 57h86M117 100h86M117 143h86M117 57v86M160 57v86M203 57v86" stroke="#b8daca" fill="none" opacity=".45"/>',chain:'<g fill="#28434b" stroke="#b8daca" stroke-width="1.5"><path d="M160 20l38 22v44l-38 22-38-22V42zM103 90l38 22v44l-38 22-38-22v-44zM217 90l38 22v44l-38 22-38-22v-44z"/><path d="M160 20v45m-38-23l38 23 38-23M160 65v43M103 90v45m-38-23l38 23 38-23m-38 23v43M217 90v45m-38-23l38 23 38-23m-38 23v43" fill="none"/></g>',shield:'<path d="M160 20l65 28v52q-4 51-65 80-61-29-65-80V48z" fill="#28434b" stroke="#b8daca" stroke-width="1.5"/><path d="M130 100l21 21 40-48" fill="none" stroke="#b8daca" stroke-width="4" stroke-linecap="round"/>'};
const choices = $('#choices')
const labDetails = $('#labDetails')
const specialtyLinks = [...document.querySelectorAll('.service-links a')]
specialtyLinks.forEach((link, index) => {
  const title = link.textContent.trim()
  const button = document.createElement('button')
  button.className = 'choice'
  button.type = 'button'
  button.setAttribute('aria-pressed', String(index === 0))
  button.innerHTML = `<small>${String(index + 1).padStart(2, '0')}</small><span>${title}</span><span class="arrow" aria-hidden="true"></span>`
  button.addEventListener('click', () => selectArea(index))
  choices.append(button)
})

function selectArea(index) {
  if (choices.children[index].getAttribute('aria-pressed') === 'true') return

  const link = specialtyLinks[index]
  const slug = link.pathname.split('/').pop()
  const [description, tags, icon] = specialtyInfo[slug]
  Array.from(choices.children).forEach((button, position) => {
    button.setAttribute('aria-pressed', String(index === position))
  })

  $('#labId').textContent = 'ANÁLISE / ' + String(index + 1).padStart(2, '0')
  labTitle.textContent = link.textContent.trim()
  labDetails.href = link.href
  labDescription.textContent = description
  labTags.replaceChildren(...tags.split('|').map(tag => {
    const label = document.createElement('span')
    label.textContent = tag
    return label
  }))
  labIcon.innerHTML = graphics[icon]
  animateCard(labGraphic)
  animateCard(labTitle.parentElement)
}

const steps=[['Definição do objeto','O trabalho começa pela compreensão do ponto técnico que precisa ser analisado no processo.','Análise inicial do contexto e dos documentos|Identificação das questões técnicas|Delimitação do objeto'],['Quesitos e planejamento','Os quesitos e o objeto orientam o planejamento dos procedimentos técnicos.','Análise dos quesitos|Definição das verificações|Planejamento da metodologia'],['Evidências digitais','Arquivos, documentos, registros e sistemas são identificados e organizados para análise.','Identificação dos elementos relevantes|Registro das características|Integridade e rastreabilidade'],['Análise técnica','São realizados os procedimentos compatíveis com o objeto da perícia.','Arquivos e metadados|Logs, sistemas e registros|Correlação de informações'],['Interpretação','Os resultados são avaliados tecnicamente e relacionados aos pontos a esclarecer.','Consistência dos dados|Correlação de achados|Separação de constatações e hipóteses'],['Laudo pericial','Procedimentos, resultados e conclusões são organizados em documento técnico fundamentado.','Metodologia|Resultados|Respostas aos quesitos'],['Esclarecimentos','Podem ocorrer pedidos de esclarecimentos ou complementações técnicas.','Respostas a questionamentos|Esclarecimento do laudo|Complementação quando necessária']];const method=$('#method');steps.forEach((s,i)=>{const item=document.createElement('div');item.innerHTML=`<button class="step" type="button" aria-expanded="${i===0}" aria-controls="step-${i}"><small>${String(i+1).padStart(2,'0')}</small><span>${s[0]}</span><span class="step-icon">+</span></button><div class="step-detail" id="step-${i}" ${i?'hidden':''}><p>${s[1]}</p><ul>${s[2].split('|').map(t=>`<li>${t}</li>`).join('')}</ul></div>`;const b=item.firstElementChild;b.addEventListener('click',()=>{const open=b.getAttribute('aria-expanded')==='true';method.querySelectorAll('.step').forEach(x=>{x.setAttribute('aria-expanded','false');document.getElementById(x.getAttribute('aria-controls')).hidden=true});if(!open){b.setAttribute('aria-expanded','true');item.lastElementChild.hidden=false;animateCard(item.lastElementChild)}});method.append(item)});

const nav=$('#nav'),toggle=$('.nav-toggle');function closeMenu(){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Abrir menu');toggle.textContent='☰'}toggle.addEventListener('click',()=>{if(nav.classList.contains('open'))closeMenu();else{nav.classList.add('open');toggle.setAttribute('aria-expanded','true');toggle.setAttribute('aria-label','Fechar menu');toggle.textContent='×'}});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));document.addEventListener('pointerdown',e=>{if(!$('.header').contains(e.target))closeMenu()});window.matchMedia('(min-width:851px)').addEventListener('change',closeMenu);document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(nav.classList.contains('open')){closeMenu();toggle.focus()}}});let frame=0;function progress(){frame=0;const d=document.documentElement;$('.progress').style.transform=`scaleX(${Math.min(1,Math.max(0,window.scrollY/Math.max(1,d.scrollHeight-innerHeight)))})`}window.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(progress)},{passive:true});window.addEventListener('resize',progress);progress();document.getElementById('footerYear').textContent=String(new Date().getFullYear());

// DR Radar: native scrolling, auto rotation only when visible and idle.
(()=>{const track=document.querySelector('#radarTrack'),carousel=track.closest('.radar-carousel'),pause=document.querySelector('#radarPause'),reduce=matchMedia('(prefers-reduced-motion: reduce)');let stopped=reduce.matches,visible=false,hover=false,focused=false,timer=null,index=0,scrollTimer=null,cards=[...track.children],dots=[...carousel.querySelectorAll('[data-slide]')];const maxIndex=()=>cards.reduce((n,c,i)=>c.offsetLeft-cards[0].offsetLeft<=track.scrollWidth-track.clientWidth+2?i:n,0);function sync(){let near=0;cards.forEach((c,i)=>{if(Math.abs(c.offsetLeft-cards[0].offsetLeft-track.scrollLeft)<Math.abs(cards[near].offsetLeft-cards[0].offsetLeft-track.scrollLeft))near=i});index=Math.min(near,maxIndex());document.querySelector('#radarIndex').textContent=String(index+1).padStart(2,'0')+' / '+String(maxIndex()+1).padStart(2,'0');dots.forEach((d,i)=>{d.hidden=i>maxIndex();d.setAttribute('aria-pressed',String(i===index))})}function go(i,manual=false){let max=maxIndex();i=(i+max+1)%(max+1);track.scrollTo({left:cards[i].offsetLeft-cards[0].offsetLeft,behavior:reduce.matches?'instant':'smooth'});index=i;if(manual)document.querySelector('#radarStatus').textContent='Atualização '+(i+1)+': '+cards[i].querySelector('h3').textContent;restart()}function restart(){clearInterval(timer);timer=null;if(!stopped&&visible&&!hover&&!focused&&!document.hidden&&maxIndex()>0)timer=setInterval(()=>go(index+1),5500)}function pauseLabel(){pause.classList.toggle('is-paused',stopped);pause.setAttribute('aria-label',stopped?'Reproduzir rotação automática':'Pausar rotação automática');pause.title=pause.getAttribute('aria-label');restart()}pause.addEventListener('click',()=>{stopped=!stopped;pauseLabel()});document.querySelector('#radarPrev').addEventListener('click',()=>go(index-1,true));document.querySelector('#radarNext').addEventListener('click',()=>go(index+1,true));carousel.querySelector('.radar-pagination').addEventListener('click',e=>{const d=e.target.closest('[data-slide]');if(d)go(Number(d.dataset.slide),true)});document.addEventListener('dr:news',()=>{cards=[...track.children];dots=[...carousel.querySelectorAll('[data-slide]')];index=0;track.scrollLeft=0;sync();restart()});track.addEventListener('scroll',()=>{clearTimeout(scrollTimer);scrollTimer=setTimeout(sync,100)},{passive:true});carousel.addEventListener('mouseenter',()=>{hover=true;restart()});carousel.addEventListener('mouseleave',()=>{hover=false;restart()});carousel.addEventListener('focusin',()=>{focused=true;restart()});carousel.addEventListener('focusout',e=>{if(!carousel.contains(e.relatedTarget)){focused=false;restart()}});track.addEventListener('pointerdown',()=>{clearInterval(timer)});track.addEventListener('pointerup',restart);track.addEventListener('pointercancel',restart);document.addEventListener('visibilitychange',restart);reduce.addEventListener('change',()=>{stopped=reduce.matches;pauseLabel()});new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;restart()},{threshold:.25}).observe(carousel);window.addEventListener('resize',()=>{sync();restart()});sync();pauseLabel()})();

/* Synchronize exclusively with the public, aggregated Radar views. API
   strings are assigned with textContent, never interpreted as markup. */
const publicUrl=import.meta.env.VITE_RADAR_PUBLIC_URL
const publicKey=import.meta.env.VITE_RADAR_PUBLIC_KEY
const date=value=>new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'short',year:'numeric'}).format(new Date(value)).replaceAll(' de ',' ').replaceAll('.','').toUpperCase()
const stamp=()=>new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',dateStyle:'short',timeStyle:'short'}).format(new Date())
const track=$('#radarTrack'),cardTemplate=track.firstElementChild.cloneNode(true)
let lastNews='',busy=false,mapLoaded=false,newsLoaded=false
function decisionLink(value) {
  if (typeof value !== 'string' || !value) return null

  try {
    const url = new URL(value)
    if (url.protocol === 'https:' && url.hostname.endsWith('.jus.br')
      && !url.username && !url.password && !url.port) return url
  } catch {
    return null
  }

  return null
}

// Non-judicial sources come only from the site's own links for the matching news item.
const sourceLinks = new Map(
  Array.from(track.querySelectorAll('a[data-news-id]'), link => [link.dataset.newsId, link]),
)

function setNewsLink(card, news) {
  const footer = card.querySelector('.radar-card-bottom')
  footer.querySelector('.radar-decision')?.remove()

  const source = sourceLinks.get(news.id)
  if (source) {
    footer.append(source.cloneNode(true))
    return
  }

  const href = decisionLink(news.decisao_url)
  if (!href) return

  const link = document.createElement('a')
  link.className = 'radar-decision'
  link.href = href.href
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  const consultation = href.hostname === 'comunica.pje.jus.br' && href.pathname === '/consulta'
  link.textContent = consultation ? 'Consultar processo no Diário da Justiça' : 'Ver teor da decisão'
  link.setAttribute('aria-label', link.textContent + ' — ' + card.querySelector('h3').textContent + ' (abre em nova aba)')
  footer.append(link)
}

function applyNews(rows){
 const good=rows.filter(n=>n&&typeof n.titulo==='string'&&typeof n.resumo==='string'&&Number.isFinite(Date.parse(n.publicado_em))).slice(0,20)
 if(rows.length&&!good.length)throw Error('Notícias inválidas')
 const newest = good[0]
 const record = $('#newsRecord')
 record.hidden = !newest
 if (newest) {
   const published = new Date(newest.publicado_em)
   const time = record.querySelector('time')
   time.dateTime = published.toISOString()
   time.textContent = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo' }).format(published)
 }
 const serialized=JSON.stringify(good);if(serialized===lastNews)return;lastNews=serialized
 const num=i=>String(i+1).padStart(2,'0'),meta=n=>(n.tribunal||'ATUAÇÃO PERICIAL')+' / '+date(n.publicado_em)
 const cards=good.map((n,i)=>{
   const el=cardTemplate.cloneNode(true);el.setAttribute('aria-label','Atualização '+(i+1)+' de '+good.length)
   const spans=el.querySelectorAll('.radar-card-top span');spans[0].textContent=meta(n);spans[1].textContent=num(i)
   el.querySelector('h3').textContent=n.titulo;el.querySelector('p').textContent=n.resumo;el.querySelector('.radar-card-bottom span').textContent=n.localidade||'Atualização profissional'
   setNewsLink(el,n)
   return el
 })
 if(!cards.length){const el=cardTemplate.cloneNode(true);el.setAttribute('aria-label','Sem atualizações');el.querySelector('.radar-card-top').textContent='DR RADAR';el.querySelector('h3').textContent='Nenhuma atualização publicada.';el.querySelector('p').textContent='Novos registros serão exibidos automaticamente.';el.querySelector('.radar-card-bottom').textContent='Atualizações profissionais';cards.push(el)}
 track.replaceChildren(...cards)
 $('.radar-pagination').replaceChildren(...good.map((_,i)=>{const d=document.createElement('button');d.type='button';d.dataset.slide=String(i);d.setAttribute('aria-label','Ir para atualização '+(i+1));d.setAttribute('aria-pressed',String(i===0));return d}))
 document.dispatchEvent(new Event('dr:news'))
}
function applyMap(rows){
 const next=Object.create(null)
 for(const row of rows){if(!Object.prototype.hasOwnProperty.call(stateNames,row.estado)||typeof row.cidade!=='string'||!row.cidade.trim()||!Number.isSafeInteger(Number(row.quantidade))||Number(row.quantidade)<=0)continue;const cities=next[row.estado]||(next[row.estado]=Object.create(null));cities[row.cidade]=(cities[row.cidade]||0)+Number(row.quantidade)}
 if(rows.length&&!Object.keys(next).length)throw Error('Dados geográficos inválidos')
 const states=Object.keys(next),localities=states.reduce((n,s)=>n+Object.keys(next[s]).length,0),appointments=states.reduce((n,s)=>n+Object.values(next[s]).reduce((a,b)=>a+b,0),0)
 const totals = [appointments, localities, states.length]
 for (const selector of ['.hero-stats strong', '#cobertura .metric strong']) {
   document.querySelectorAll(selector).forEach((value, i) => { value.textContent = totals[i] })
 }
 document.dispatchEvent(new CustomEvent('dr:map',{detail:next}))
}
async function request(view, params) {
  const url = new URL('/rest/v1/' + view, publicUrl)
  url.search = new URLSearchParams(params).toString()
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 12000)

  try {
    const response = await fetch(url, {
      headers: { apikey: publicKey },
      signal: controller.signal,
      cache: 'no-store',
    })
    if (!response.ok) throw Error('Radar indisponível')
    const rows = await response.json()
    if (!Array.isArray(rows)) throw Error('Resposta inválida')
    return rows
  } finally {
    clearTimeout(timeout)
  }
}
function showMapStatus(value){$('#mapSync').textContent=value}
async function syncRadar(){
 if(busy||document.hidden)return
 if(!publicUrl||!publicKey){showMapStatus('Dados do mapa confirmados em 19/12/2026 · referência estática.');$('#newsSync').textContent='Registros de referência.';return}
 busy=true
 try{await Promise.all([
  request('radar_mapa_nomeacoes',{select:'estado,cidade,quantidade',order:'estado.asc,cidade.asc'}).then(rows=>{applyMap(rows);mapLoaded=true;showMapStatus('Última sincronização com DR Radar: '+stamp())}).catch(()=>showMapStatus(mapLoaded?'Sem conexão · exibindo última sincronização.':'Dados de 19/12/2026 · atualização temporariamente indisponível.')),
  request('radar_noticias_publicas',{select:'id,titulo,resumo,tribunal,localidade,publicado_em,decisao_url',order:'publicado_em.desc,id.desc',limit:'20'}).then(rows=>{applyNews(rows);newsLoaded=true;$('#newsSync').textContent='Última sincronização com DR Radar: '+stamp()}).catch(()=>{$('#newsSync').textContent=newsLoaded?'Sem conexão · exibindo última sincronização.':'Registros de referência · atualização temporariamente indisponível.'})
 ])}finally{busy=false}
}
syncRadar()
window.setInterval(syncRadar,60000)
document.addEventListener('visibilitychange',syncRadar)
