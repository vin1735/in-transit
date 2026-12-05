/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: '/in-transit/',
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'node',
    // tests/ is Playwright's (end-to-end, a separate runner/config) — Vitest's
    // default include glob would otherwise also try to run those as unit tests.
    exclude: ['node_modules/**', 'tests/**'],
  },
})
