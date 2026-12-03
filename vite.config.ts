import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'
import path from 'path'

const pkg = JSON.parse(
  readFileSync(path.resolve(import.meta.dirname, 'package.json'), 'utf-8')
) as { version: string }

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react()],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __APP_NAME__: JSON.stringify('학교의 비밀이야기'),
  },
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
