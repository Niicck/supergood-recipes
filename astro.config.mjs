// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://recipes.supergood.site',
  output: 'server',
  adapter: cloudflare({
    platformProxy: { enabled: true }
  }),
  vite: {
    plugins: [tailwindcss()]
  }
});