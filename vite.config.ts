import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export default defineConfig({
    plugins: [react()],
    root: path.resolve(__dirname, '.'),
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './resources/js'),
        },
        dedupe: ['react', 'react-dom'],
    },
    optimizeDeps: {
        include: [
            'react',
            'react-dom',
            'zustand',
            'react-router-dom',
            '@tanstack/react-query',
            '@marsidev/react-turnstile',
            'react-hot-toast',
            '@react-pdf/renderer',
        ],
    },
    build: {
        outDir: path.resolve(__dirname, 'public/build'),
        emptyOutDir: true,
        rollupOptions: {
            input: path.resolve(__dirname, 'resources/js/main.jsx'),
            output: {
                assetFileNames: 'assets/[name]-[hash][extname]',
                chunkFileNames: 'assets/[name]-[hash].js',
                entryFileNames: 'assets/[name]-[hash].js',
                manualChunks(id) {
                    if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/')) {
                        return 'react-vendor'
                    }
                },
            },
        },
    },
    server: {
        host: 'localhost',
        port: 5173,
        proxy: {
            '/api': {
                target: 'http://127.0.0.1:8000',
                changeOrigin: true,
                secure: false,
            },
        },
    },
})
