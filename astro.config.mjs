import { defineConfig } from 'astro/config';
import { demoConfig, rules } from './scripts/bnovo.mjs';

const cms = process.env.TOTEM_BUILD === 'cms';

export default defineConfig({
  site: cms ? 'https://domikitotem.ru' : 'https://watizzzlove.github.io',
  base: cms ? '/' : '/domiki-totem',
  outDir: cms ? './.local/astro' : './dist',
  vite: {
    server: {
      fs: {
        deny: ['.env', '.env.*', '*.{crt,pem,key}', '**/.git/**', '**/.local/**', '**/cms/**', '**/bnovo.local.json'],
      },
    },
    define: {
      'import.meta.env.TOTEM_CMS': JSON.stringify(cms),
      'import.meta.env.TOTEM_BNOVO_RULES': JSON.stringify(rules),
      'import.meta.env.TOTEM_DEMO_BOOKING': JSON.stringify(cms ? null : demoConfig()),
    },
  },
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    assets: '_astro',
  },
});
