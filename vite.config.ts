import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    alias: {
      '@domain': path.resolve(import.meta.dirname, 'src/01-domain'),
      '@application': path.resolve(import.meta.dirname, 'src/02-application'),
      '@infrastructure': path.resolve(import.meta.dirname, 'src/03-infrastructure'),
      '@presentation': path.resolve(import.meta.dirname, 'src/04-presentation'),
    },
  },
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules')) {
            return 'vendor'
          }
        },
      },
    },
  },
})
