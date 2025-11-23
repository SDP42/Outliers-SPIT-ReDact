import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
  },
  optimizeDeps: {
    force: true, // Force re-optimization
    include: ['@react-three/fiber', '@react-three/drei', 'three'],
  },
  build: {
    commonjsOptions: {
      include: [/node_modules/],
    },
  },
})
