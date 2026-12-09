import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  build: {
    cssTarget: 'safari15',
    rolldownOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        assinaturas: fileURLToPath(new URL('./pericia/assinaturas-eletronicas/index.html', import.meta.url)),
        assistencia: fileURLToPath(new URL('./pericia/assistencia-tecnica/index.html', import.meta.url)),
      },
    },
  },
})
