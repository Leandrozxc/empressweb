import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (
            /node_modules[\\/](motion|framer-motion|motion-dom|motion-utils)[\\/]/.test(
              id
            )
          ) {
            return 'motion';
          }
          if (
            /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/.test(
              id
            )
          ) {
            return 'react-vendor';
          }
          if (/node_modules[\\/]@supabase[\\/]/.test(id)) {
            return 'supabase';
          }
          if (
            /node_modules[\\/](react-hook-form|@hookform|zod)[\\/]/.test(id)
          ) {
            return 'forms';
          }
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
    css: false,
    testTimeout: 15000,
  },
});
