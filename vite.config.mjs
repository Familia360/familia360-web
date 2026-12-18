import { defineConfig } from 'vite'

export default defineConfig({
  root: 'public',
  publicDir: false,
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8081',
        configure(proxy) {
          proxy.on('proxyReq', (request, incoming) => {
            request.setHeader('X-Real-IP', incoming.socket.remoteAddress)
          })
        }
      }
    }
  }
})
