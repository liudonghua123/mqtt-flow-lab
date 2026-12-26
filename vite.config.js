import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serves project sites at /<repo-name>/.
// Override with VITE_BASE=/ for a custom domain or user site.
export default defineConfig({
  base: process.env.VITE_BASE || '/mqtt-flow-lab/',
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})
