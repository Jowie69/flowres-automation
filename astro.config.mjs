import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.jowieflores.tech',
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'always' },
  vite: { build: { chunkSizeWarningLimit: 900 } },
});
