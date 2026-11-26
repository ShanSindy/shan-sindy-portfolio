/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Unit tests (Vitest). Only pure logic is tested, so no DOM is needed.
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    setupFiles: ['src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      // Measured scope: the data and calculation modules only, not the UI.
      include: ['src/lib/**/*.ts'],
      exclude: ['src/**/*.test.ts'],
      reporter: ['text', 'html'],
      // The measured baseline is 100%. The floor leaves room for small
      // refactors but fails the coverage run if a large part goes untested.
      thresholds: { statements: 90, branches: 90, functions: 90, lines: 90 },
    },
  },
})
