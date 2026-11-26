import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// `base: './'` keeps every asset path relative, so the built site works from
// any host or sub-path (Vercel, Netlify, GitHub Pages) with zero extra config.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
