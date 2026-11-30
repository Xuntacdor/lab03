import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The client calls /api/*; Vite proxies it to the Express server in development.
// In production (Session 9) set VITE_API_URL to the deployed API origin.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})
