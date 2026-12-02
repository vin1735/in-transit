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
  },
})
