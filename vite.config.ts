import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import { buildRouteBodyShell, buildRouteHead } from './scripts/prerender-seo.mjs';

function rootSeoTransformPlugin(): Plugin {
  return {
    name: 'tonrello-root-seo',
    apply: 'build',
    transformIndexHtml(html) {
      const routesRaw = fs.readFileSync(path.resolve(process.cwd(), 'src/core/routes.json'), 'utf8');
      const config = JSON.parse(routesRaw);
      const origin = (process.env.VITE_CANONICAL_ORIGIN || config.defaultOrigin || 'https://tonrello.pages.dev').replace(/\/+$/, '');
      const rootRoute = config.routes.find((r: { path: string }) => r.path === '/');
      if (!rootRoute) return html;

      const headBlock = buildRouteHead(rootRoute, config, origin);
      const bodyBlock = buildRouteBodyShell(rootRoute, config);

      return html
        .replace(
          /<!--TONRELLO_HEAD_START-->[\s\S]*?<!--TONRELLO_HEAD_END-->/,
          `<!--TONRELLO_HEAD_START-->\n    ${headBlock}\n    <!--TONRELLO_HEAD_END-->`
        )
        .replace(
          /<!--TONRELLO_BODY_START-->[\s\S]*?<!--TONRELLO_BODY_END-->/,
          `<!--TONRELLO_BODY_START-->\n    ${bodyBlock}\n    <!--TONRELLO_BODY_END-->`
        );
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [
    react(),
    tailwindcss(),
    rootSeoTransformPlugin(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: null,
      manifest: false,
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/sitemap\.xml$/, /^\/robots\.txt$/, /^\/llms\.txt$/],
        runtimeCaching: [
          {
            urlPattern: /\/audio\/.*\.(?:webm|opus|mp3)$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'tonrello-nature-audio-v1',
              expiration: {
                maxEntries: 16,
                maxAgeSeconds: 60 * 60 * 24 * 60,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ],
  build: {
    target: 'es2022',
    minify: 'esbuild',
    sourcemap: false,
    cssMinify: 'lightningcss',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
            return 'react-vendor';
          }
          if (id.includes('node_modules/omnitone')) {
            return 'omnitone';
          }
          if (id.includes('node_modules/zustand')) {
            return 'state';
          }
          return undefined;
        },
      },
    },
  },
});
