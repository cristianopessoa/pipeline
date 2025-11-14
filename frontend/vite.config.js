import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: 'localhost',
    port: 3000,
    strictPort: true,
    hmr: {
      host: 'localhost',
      protocol: 'ws',
      port: 3000,
    }
    // Removido o proxy pois agora tudo funciona localmente
  },
  build: {
    outDir: 'dist',
    sourcemap: true
  }
})
