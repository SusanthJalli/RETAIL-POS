import { defineConfig } from 'vite'
import path from 'node:path'
import electron from 'vite-plugin-electron/simple'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react(),
    electron({
      main: {
        entry: 'electron/main.ts',
      },
      preload: {
        input: path.join(__dirname, 'electron/preload.ts'),
      },
      renderer: {},
    }),
  ],
  optimizeDeps: {
    esbuildOptions: {
      external: ['sqlite3'],
    },
  },
  build: {
    rollupOptions: {
      external: ['sqlite3'],
    },
  },
  server: {
    hmr: {
      overlay: false,
    },
  },
  resolve: {
    alias: {
      path: 'path-browserify',
    },
  },
})