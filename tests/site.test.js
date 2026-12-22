import { readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { coverageTotals, initialAppointments } from '../src/data/coverage.js'

const read = path => readFileSync(new URL('../dist/' + path, import.meta.url), 'utf8')
const home = read('index.html')
const services = readdirSync(new URL('../dist/pericia/', import.meta.url))
const pages = ['index.html', 'privacidade.html', '404.html', ...services.map(name => 'pericia/' + name + '/index.html')]

test('o HTML inicial contém os totais do mapa nos dois locais', () => {
  const counts = html => [...html.matchAll(/<strong>(\d+)<\/strong>/g)].map(match => Number(match[1]))
  const totals = coverageTotals(initialAppointments)
  assert.deepEqual(counts(home.split('class="hero-stats"')[1].split('</a>')[0]), totals)
  assert.deepEqual(counts(home.split('class="metrics-inner"')[1].split('class="geo-game"')[0]), totals)
  assert.doesNotMatch(home.split('id="radarTrack"')[1], /aprovação no mestrado/i)
})

test('a seção dos TRTs oferece o resumo em PDF e a consulta pública do AJ-JT', () => {
  const section = home.split('id="trts"')[1].split('</section>')[0]
  const pdf = 'cadastros-trts-daniel-rosa.pdf'
  assert.ok(section.includes('href="/' + pdf + '"'))
  assert.ok(read(pdf).startsWith('%PDF-'))
  assert.ok(section.includes('href="https://aj.sigeo.jt.jus.br/aj2/internetaberto/profissionais.jsf"'))
  assert.doesNotMatch(section, /href="#contato"|data-topic=/)
})

test('as 12 áreas têm páginas próprias e as duas funções ficam em Como atuo', () => {
  const data = JSON.parse(home.split('<script type="application/ld+json">')[1].split('</script>')[0])
  const areas = data['@graph'].find(item => item['@type'] === 'ItemList').itemListElement
  const slugs = areas.map(item => item.url.split('/').pop())
  assert.equal(new Set(slugs).size, 12)
  const roles = ['quesitos-e-laudo-pericial', 'assistencia-tecnica']
  assert.deepEqual([...slugs, ...roles].sort(), services.sort())
  for (const slug of roles) assert.ok(home.split('id="como-atuo"')[1].includes('/pericia/' + slug))
  const sitemap = read('sitemap.xml')
  for (const slug of services) {
    const page = read('pericia/' + slug + '/index.html')
    assert.equal(page.match(/<summary>/g)?.length, 3, slug)
    assert.equal(page.match(/<li>/g)?.length, 2, slug)
    assert.ok(sitemap.includes('/pericia/' + slug + '</loc>'), slug)
    const related = [...page.matchAll(/href="\/pericia\/([^"]+)"/g)].map(match => match[1])
    assert.equal(new Set(related).size, 3, slug)
    assert.ok(related.every(name => name !== slug && services.includes(name)))
  }
})

test('a navegação pública inclui contato, Lattes e privacidade em todas as páginas', () => {
  for (const path of pages) {
    const html = read(path)
    assert.match(html, /id="nav"/, path)
    assert.match(html, /href="tel:\+55\d+"/, path)
    assert.match(html, /href="https:\/\/lattes\.cnpq\.br\/\d{16}"/, path)
    assert.match(html, /href="\/privacidade"/, path)
    assert.doesNotMatch(html, /pages\.dev|acesso restrito|certificações Cisco/i, path)
    for (const [, anchor] of html.matchAll(/href="\/#([^"]+)"/g)) {
      assert.ok(home.includes('id="' + anchor + '"'), anchor)
    }
  }
  assert.match(read('404.html'), /noindex/)
  assert.ok(read('curriculo-daniel-rosa.pdf').startsWith('%PDF-'))
})

test('a abertura orienta os dois públicos e os exemplos levam a serviços existentes', () => {
  const hero = home.split('id="inicio"')[1].split('</section>')[0]
  assert.match(hero, /href="#contato" data-topic="assistencia-tecnica"/)
  assert.match(hero, /href="#sobre">Ver currículo e nomeações/)
  assert.match(hero, /href="#explorar-pericia"/)
  assert.ok(home.indexOf('id="como-atuo"') < home.indexOf('id="sobre"'))
  const examples = home.split('id="duvidas"')[1].split('</section>')[0]
  const links = [...examples.matchAll(/href="\/pericia\/([^"]+)"/g)].map(match => match[1])
  assert.deepEqual(links, ['assinaturas-eletronicas', 'biometria-facial-e-prova-de-vida', 'assistencia-tecnica'])
  assert.ok(links.every(slug => services.includes(slug)))
})

test('o contato preserva a área pública das 14 páginas e um único e-mail', () => {
  const topics = home.split('class="service-links"')[1].split('</details>')[0]
  const slugs = [...topics.matchAll(/href="\/pericia\/([^"]+)"/g)].map(match => match[1])
  for (const slug of services) {
    const html = read('pericia/' + slug + '/index.html')
    assert.ok(html.includes('data-contact-area="' + slug + '"'), slug)
    assert.equal(html.split('href="/?area=' + slug + '#contato"').length - 1, 3, slug)
    assert.ok(slugs.includes(slug) || home.includes('<option value="' + slug + '">'), slug)
  }
  const email = home.match(/"email": "mailto:([^"]+)"/)[1]
  for (const path of pages) {
    const html = read(path)
    assert.doesNotMatch(html, /{{[^}]+}}/, path)
    assert.ok(html.includes('href="mailto:' + email + '"'), path)
    for (const [, address] of html.matchAll(/href="mailto:([^"]+)"/g)) assert.equal(address, email, path)
  }
})
