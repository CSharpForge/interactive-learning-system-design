import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// The public repo is named after the app (package name), like the subdomain.
const { name } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { name: string }

// base '/': lessons are real paths (/lessons/<n>/), so assets must load from the site root.
export default defineConfig({
  base: '/',
  plugins: [react()],
  define: {
    __REPO_URL__: JSON.stringify(`https://github.com/CSharpForge/interactive-learning-${name}`),
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
