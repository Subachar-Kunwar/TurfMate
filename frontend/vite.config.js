import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Open the browser automatically when running "npm run dev".
    open: true,
    proxy: {
      // API calls go to the Express backend.
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      // Uploaded files (profile photos, venue photos) are served by the backend too.
      '/uploads': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
})
