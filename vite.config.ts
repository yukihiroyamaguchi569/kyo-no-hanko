import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Served from https://<owner>.github.io/kyou-no-hanko/ on GitHub Pages.
  base: '/kyou-no-hanko/',
  plugins: [vue()],
})
