import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    // jsdom with the default about:blank URL is an opaque origin, where
    // localStorage does not exist. Give the test page a real origin instead.
    environmentOptions: {
      jsdom: { url: 'http://localhost:5173' },
    },
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
})
