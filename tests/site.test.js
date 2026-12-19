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
