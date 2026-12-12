import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: '/portfolio/',
  devtools: {
    apply: 'serve',
  },
  plugins: [react()],
})
