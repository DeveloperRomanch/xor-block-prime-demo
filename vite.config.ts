import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const rootDir = fileURLToPath(new URL('.', import.meta.url));

// GitHub Pages serves this site at /xor-block-prime-demo/.
// GITHUB_ACTIONS is set by the Pages workflow. Local dev stays at /.
const base = process.env.GITHUB_ACTIONS ? '/xor-block-prime-demo/' : '/';

export default defineConfig({
  base,
  // Pages can also serve the checked-in production index directly from main.
  build: { assetsInlineLimit: 50000 },
  plugins: [
    {
      name: 'use-app-template',
      transformIndexHtml: {
        order: 'pre',
        handler(html, ctx) {
          return ctx.path === '/index.html' || ctx.path === '/'
            ? readFileSync(path.join(rootDir, 'app.html'), 'utf8')
            : html;
        },
      },
    },
    react(), tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(rootDir, 'src'),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 4738,
    strictPort: true,
    allowedHosts: ['.trycloudflare.com'],
  },
  preview: {
    host: '0.0.0.0',
    port: 4738,
    strictPort: true,
  },
});
