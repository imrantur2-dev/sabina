import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { store } from './src/config/store.ts'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `npm run build` — сборка в папку docs, её показывает GitHub Pages.
// Копия страницы кладётся и в корень: сайт работает, какую бы папку ни выбрали в настройках Pages.
// `npm run build:single` — один HTML-файл, который открывается двойным кликом.
export default defineConfig(({ mode }) => {
  const single = mode === 'single'
  return {
    root: 'src',
    publicDir: '../public',
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'sabina-head',
        transformIndexHtml: {
          order: 'pre' as const,
          handler: (html: string) => html.replace('<!--robots-->', store.demo ? '<meta name="robots" content="noindex" />' : '').replace('%SITE%', store.site),
        },
      },
      ...(single ? [viteSingleFile()] : []),
    ],
    resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } },
    build: {
      outDir: single ? '../dist-single' : '../docs',
      emptyOutDir: true,
      assetsInlineLimit: single ? 100_000_000 : 4096,
    },
  }
})
