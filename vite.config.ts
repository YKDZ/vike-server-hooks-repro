import { defineConfig } from 'vite'
import vike from 'vike/plugin'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [
    vike(),
    vue(),
  ],
})
