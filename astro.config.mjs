import { defineConfig } from 'astro/config';

const cms = process.env.TOTEM_BUILD === 'cms';

export default defineConfig({
  site: cms ? 'https://domikitotem.ru' : 'https://watizzzlove.github.io',
  base: cms ? '/' : '/domiki-totem',
  outDir: cms ? './.local/astro' : './dist',
  vite: { define: { 'import.meta.env.TOTEM_CMS': JSON.stringify(cms) } },
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    assets: '_astro',
  },
});
