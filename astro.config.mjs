import { defineConfig } from 'astro/config';

import { loadEnv } from 'vite';
const env = {
  ...loadEnv(process.env.NODE_ENV || 'production', process.cwd(), 'SITE_'),
  ...process.env,
};

export default defineConfig({
  base: env.SITE_BASE || '/',
  site: env.SITE_URL || undefined,
  devToolbar: { enabled: false },
});
