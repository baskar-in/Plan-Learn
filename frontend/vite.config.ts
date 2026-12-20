import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            src: "/src",
        },
    },
    server: {
        port: 3000,
        proxy: {
            '/api': {
                target: process.env.VITE_API_BASE_URL || 'http://localhost:5000',
                changeOrigin: true,
            },
        },
    },
    build: {
        rollupOptions: {
            output: {
                // Libraries change less often than app code, so they get their own files
                // that browsers can keep cached between deploys.
                manualChunks(id) {
                    if (!id.includes('node_modules')) return undefined;
                    if (/node_modules\/(react|react-dom|scheduler|react-router|react-router-dom|@remix-run)\//.test(id)) return 'react';
                    if (/node_modules\/(@reduxjs|redux|react-redux|immer|reselect|redux-thunk)\//.test(id)) return 'redux';
                    return undefined;
                },
            },
        },
    },
    define: {
        __APP_ENV__: process.env.VITE_VERCEL_ENV,
    }
})