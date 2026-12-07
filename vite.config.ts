import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// base '/': lessons are real paths (/lessons/<n>/), so assets must load from the site root.
export default defineConfig({
  base: '/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
