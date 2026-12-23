import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // one stylesheet for both pages, so the site keeps a single render-blocking CSS file
    cssCodeSplit: false,
    rollupOptions: {
      // the site, plus the page Vercel serves for an address that doesn't exist
      input: ['index.html', '404.html'],
    },
  },
})
