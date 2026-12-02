import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // a API só aceita chamadas vindas dessa porta (CORS)
  server: {
    port: 5173,
    strictPort: true
  }
})
