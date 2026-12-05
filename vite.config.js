import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

// Source lives in src/, but the build is written to the repo root so that
// GitHub Pages serves the built index.html, modern/index.html and assets/ straight from main.
const repoRoot = fileURLToPath(new URL('.', import.meta.url))
const page = (path) => fileURLToPath(new URL(path, import.meta.url))

export default defineConfig({
  root: 'src',
  base: '/',
  publicDir: false,
  plugins: [react()],
  build: {
    outDir: repoRoot,
    emptyOutDir: false, // never wipe the repo; `npm run build` clears assets/ itself
    assetsDir: 'assets',
    chunkSizeWarningLimit: 2000,
    rolldownOptions: {
      input: {
        retro: page('./src/index.html'),
        modern: page('./src/modern/index.html'),
      },
      output: {
        codeSplitting: {
          // react + motion load up front; the 3D stack only arrives with the lazy scene.
          groups: [
            {
              name(id) {
                if (!id.includes('node_modules')) return null
                return /node_modules\/(react|react-dom|scheduler|motion|motion-dom|motion-utils|framer-motion)\//.test(id) ? 'react' : 'three'
              },
            },
          ],
        },
      },
    },
  },
})
