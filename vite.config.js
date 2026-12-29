import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// BASE_PATH is set automatically by the GitHub Pages workflow
// (for example "/margin-journal/"). Locally it falls back to "/"
// so `npm run dev` and `npm run preview` keep working.
export default defineConfig({
  plugins: [react()],
  base: process.env.BASE_PATH || '/',
})
