import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://mmgrid.com',
  base: '/sudoku',
  output: 'static',
  trailingSlash: 'never',
  integrations: [
    sitemap({
      filter: (page) => !page.endsWith('/404'),
      serialize(item) {
        if (item.url === 'https://mmgrid.com/sudoku/') {
          item.url = 'https://mmgrid.com/sudoku';
        }
        return item;
      },
    }),
  ],
  build: {
    // Inline compact global CSS directly into HTML to eliminate render-blocking CSS requests (faster LCP)
    inlineStylesheets: 'always',
    // Output flat .html files (e.g. printable.html, printable/easy.html) so Cloudflare Pages serves
    // clean extension-less URLs (/sudoku/printable) directly with 200 OK and zero trailing-slash 308 redirects!
    format: 'file',
  },
  vite: {
    build: {
      target: 'es2022',
    },
  },
});
