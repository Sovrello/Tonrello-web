import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://tonrello.pages.dev',
  output: 'static',
  trailingSlash: 'always',
  redirects: { '/focus': '/pomodoro/', '/listen': '/tonrello/', '/about': '/tonrello/', '/tonrello/listen': '/tonrello/', '/tonrello/about': '/tonrello/' },
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    build: { target: 'es2022', rollupOptions: { output: { manualChunks(id) {
      if (id.includes('node_modules/react')) return 'react-runtime';
      if (id.includes('node_modules/omnitone')) return 'spatial-audio';
      if (id.includes('node_modules/gsap')) return 'motion';
    } } } }
  },
  build: { format: 'directory', assets: '_assets' }
});
