import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Relative, so the page works both under /kyo-no-hanko/ and at the root of a custom domain.
  base: './',
  plugins: [vue()],
})
