import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const specialtiesDirectory = new URL('./pericia/', import.meta.url)
const specialties = Object.fromEntries(
  readdirSync(specialtiesDirectory, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => [
      entry.name,
      fileURLToPath(new URL(`${entry.name}/index.html`, specialtiesDirectory)),
    ]),
)

export default defineConfig({
  plugins: [react()],
  build: {
    cssTarget: 'safari15',
    rolldownOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        ...specialties,
      },
    },
  },
})
