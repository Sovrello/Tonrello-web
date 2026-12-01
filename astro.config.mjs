import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// Tonrello is a static, privacy-first audio sanctuary. No server adapter is
// required until a concrete server-side requirement exists.
export default defineConfig({
  site: 'https://tonrello.com',
  output: 'static',
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    build: {
      target: 'es2022',
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/react')) return 'react-runtime';
            if (id.includes('node_modules/omnitone')) return 'spatial-audio';
          }
        }
      }
    }
  },
  build: {
    format: 'directory',
    assets: '_assets'
  }
});
