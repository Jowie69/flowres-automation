import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.jowieflores.tech',
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'auto' },
  vite: { build: { chunkSizeWarningLimit: 900 } },
});
