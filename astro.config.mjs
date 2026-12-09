// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { unified } from '@astrojs/markdown-remark';
import rehypeRecipeSections from './src/lib/rehype-recipe-sections.mjs';

// In dev, answer /sw.js with a worker that clears the offline cache and removes itself,
// so a browser that cached pages from an earlier visit stops serving them.
const devServiceWorkerKillSwitch = {
  name: 'dev-service-worker-kill-switch',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/sw.js', (_req, res) => {
      res.setHeader('Content-Type', 'application/javascript');
      res.setHeader('Cache-Control', 'no-store');
      res.end(`
        self.addEventListener('install', () => self.skipWaiting());
        self.addEventListener('activate', event => event.waitUntil((async () => {
          for (const key of await caches.keys()) await caches.delete(key);
          await self.registration.unregister();
          for (const client of await self.clients.matchAll({ type: 'window' })) client.navigate(client.url);
        })()));
      `);
    });
  },
};

export default defineConfig({
  site: 'https://recipes.supergood.site',
  markdown: {
    processor: unified({ rehypePlugins: [rehypeRecipeSections] }),
  },
  vite: {
    plugins: [tailwindcss(), devServiceWorkerKillSwitch]
  }
});
