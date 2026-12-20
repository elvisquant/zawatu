import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { contentIndex } from './content-index.plugin'

const contentDir = fileURLToPath(new URL('../content', import.meta.url))
const repoRoot = fileURLToPath(new URL('..', import.meta.url))
const basePath = (process.env.SITE_BASE_PATH ?? '').replace(/\/+$/, '')

export default defineConfig({
  base: `${basePath}/`,
  plugins: [react(), contentIndex(contentDir)],
  resolve: {
    alias: { '@content': contentDir },
  },
  server: {
    fs: { allow: [repoRoot] },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2022',
    // The site has one global stylesheet (imported in main.tsx); only the admin (ZMS) chunk adds its own CSS.
    cssCodeSplit: true,
  },
})
