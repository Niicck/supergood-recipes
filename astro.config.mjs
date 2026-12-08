// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { unified } from '@astrojs/markdown-remark';
import rehypeRecipeSections from './src/lib/rehype-recipe-sections.mjs';

export default defineConfig({
  site: 'https://recipes.supergood.site',
  markdown: {
    processor: unified({ rehypePlugins: [rehypeRecipeSections] }),
  },
  vite: {
    plugins: [tailwindcss()]
  }
});
