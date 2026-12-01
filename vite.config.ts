import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const port = Number(process.env.DEMO_PORT) || 4240;
// Any demo merchant backend (Node, PHP, .NET, Java) exposes the same API.
const backend = process.env.DEMO_BACKEND_URL || 'http://127.0.0.1:4300';
const proxy = { '/api': { target: backend, secure: false } };

export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  plugins: [react()],
  resolve: {
    alias: {
      '@qasimha/react-sdk': fileURLToPath(new URL('../packages/qasimha-react/src/index.ts', import.meta.url)),
    },
  },
  server: { port, strictPort: true, host: 'localhost', proxy },
  preview: { port, strictPort: true, host: 'localhost', proxy },
  build: { outDir: '../dist/demo', emptyOutDir: true },
});
