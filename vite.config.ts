import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

const onGitHubPages = process.env.GITHUB_PAGES === 'true'

export default defineConfig({
  // Sitio de proyecto. Si el repositorio cambia de nombre, actualiza esta ruta y el README.
  base: onGitHubPages ? '/Tarifas-webs/' : '/',
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
