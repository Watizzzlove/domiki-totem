import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://github.io',
  base: '/domiki-totem',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    assets: '_astro',
  },
});
