import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            '@': path.resolve(process.cwd(), './resources/js'),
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
        outDir: path.resolve(process.cwd(), 'public/build'),
        emptyOutDir: true,
        rollupOptions: {
            input: path.resolve(process.cwd(), 'resources/js/main.jsx'),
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
        watch: {
            usePolling: true,
            interval: 1000,
            ignored: ['**/node_modules/**', '**/.git/**']
        },
        proxy: {
            '/api': {
                target: 'http://127.0.0.1:8000',
                changeOrigin: true,
                secure: false,
            },
        },
    },
})
