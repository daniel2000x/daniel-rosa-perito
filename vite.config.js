import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { coverageTotals, initialAppointments } from './src/data/coverage.js'

const homeFile = fileURLToPath(new URL('./index.html', import.meta.url))
const specialtiesDirectory = new URL('./pericia/', import.meta.url)
const specialties = Object.fromEntries(
  readdirSync(specialtiesDirectory, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => [
      entry.name,
      fileURLToPath(new URL(`${entry.name}/index.html`, specialtiesDirectory)),
    ]),
)

const [appointments, localities, states] = coverageTotals(initialAppointments)
const contactEmail = 'danielrosa_1@hotmail.com'
const stats = { appointments, localities, states }
const partials = ['header', 'footer', 'service-contact'].map(name => [
  `<!-- ${name} -->`, fileURLToPath(new URL(`./src/partials/${name}.html`, import.meta.url)),
])

// Match Vercel's extensionless URLs and custom 404 in both local server modes.
function localRoutes(server) {
  server.middlewares.use(async (req, res, next) => {
    if (!['GET', 'HEAD'].includes(req.method)) return next()
    const path = req.url.split('?')[0].replace(/\/$/, '')
    const slug = path.match(/^\/pericia\/([^/]+)$/)?.[1]
    if (slug && Object.hasOwn(specialties, slug)) req.url = path + '/index.html'
    else if (path === '/privacidade') req.url = '/privacidade.html'
    else if (path && req.headers.accept?.includes('text/html')
      && !['/index.html', '/privacidade.html', '/404.html'].includes(path)
      && !Object.keys(specialties).some(name => path === `/pericia/${name}/index.html`)
      && !/\.[a-z0-9]+$/i.test(path)) {
      try {
        const dev = Boolean(server.transformIndexHtml)
        const file = new URL(dev ? './404.html' : './dist/404.html', import.meta.url)
        const html = readFileSync(file, 'utf8')
        const body = dev ? await server.transformIndexHtml('/404.html', html) : html
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
        return res.end(body)
      } catch (error) {
        return next(error)
      }
    }
    next()
  })
}

export default defineConfig({
  appType: 'mpa',
  plugins: [
    react(),
    {
      name: 'site-pages',
      configureServer: localRoutes,
      configurePreviewServer: localRoutes,
      transformIndexHtml: {
        order: 'pre',
        handler(html, { filename }) {
          const area = Object.keys(specialties).find(slug => specialties[slug] === filename)
          let contactPath = filename === homeFile ? '#contato' : '/#contato'
          if (area) contactPath = `/?area=${area}#contato`
          for (const [marker, file] of partials) {
            if (html.includes(marker)) html = html.replace(marker, readFileSync(file, 'utf8'))
          }
          return html
            .replaceAll('{{contactEmail}}', contactEmail)
            .replaceAll('{{contactPath}}', contactPath)
            .replace(/{{(appointments|localities|states)}}/g, (_, name) => stats[name])
        },
      },
    },
  ],
  build: {
    cssTarget: 'safari15',
    rolldownOptions: {
      input: {
        main: homeFile,
        privacidade: fileURLToPath(new URL('./privacidade.html', import.meta.url)),
        notFound: fileURLToPath(new URL('./404.html', import.meta.url)),
        ...specialties,
      },
    },
  },
})
