// vite.config.js
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue'
import path from 'path'

export default defineConfig({
  root: 'src',
  publicDir: '../public',
  build: {
    outDir: path.resolve(__dirname, 'dist'),
    emptyOutDir: true,
    rollupOptions: {
      input: 'src/index.html',
      output: {
        entryFileNames: 'assets/script.js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: (assetInfo) => {
          if (assetInfo.name.endsWith('.css')) {
            return 'assets/style.css'
          }
          return 'assets/[name].[ext]'
        }
      }
    }
  },
  server: {
    port: 5173,
    host: '0.0.0.0',
    open: false,
    proxy: {
      '/api': 'http://localhost:3000'
    }
  },
  plugins: [vue()]
});