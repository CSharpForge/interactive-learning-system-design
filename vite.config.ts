import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// base './' keeps the build host- and subdomain-agnostic (hash routing, no rewrites).
export default defineConfig({
  base: './',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
