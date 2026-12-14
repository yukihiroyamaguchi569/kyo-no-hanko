import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Served from https://<owner>.github.io/kyo-no-hanko/ on GitHub Pages.
  base: '/kyo-no-hanko/',
  plugins: [vue()],
})
