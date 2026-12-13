/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // One HTML page per case study, so each has its own address and metadata.
  build: {
    rollupOptions: {
      input: ['index.html', 'projects/medibridge/index.html', 'projects/dataflowfoundry/index.html'],
    },
  },
  // Tests (Vitest), in two projects: the data and calculation modules run in
  // Node, and components and hooks run in a simulated DOM (jsdom).
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'lib',
          environment: 'node',
          include: ['src/{lib,data}/**/*.test.ts'],
          setupFiles: ['src/test/setup.ts'],
        },
      },
      {
        extends: true,
        test: {
          name: 'dom',
          environment: 'jsdom',
          include: ['src/{components,hooks}/**/*.test.{ts,tsx}'],
          setupFiles: ['src/test/setup.ts', 'src/test/setup-dom.ts'],
        },
      },
    ],
    coverage: {
      provider: 'v8',
      // Measured scope: the data and calculation modules only, not the UI.
      include: ['src/lib/**/*.ts'],
      exclude: ['src/**/*.test.{ts,tsx}'],
      reporter: ['text', 'html'],
      // The measured baseline is 100%. The floor leaves room for small
      // refactors but fails the coverage run if a large part goes untested.
      thresholds: { statements: 90, branches: 90, functions: 90, lines: 90 },
    },
  },
})
