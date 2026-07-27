import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import { sitemapLastmodMap } from './scripts/lib/sitemap-lastmod.mjs';

const site = process.env.PUBLIC_SITE_URL || 'http://localhost:4321';
const lastmodByPath = await sitemapLastmodMap();

export default defineConfig({
  site,
  devToolbar: { enabled: false },
  integrations: [react(), sitemap({
    serialize(item) {
      const updatedAt = lastmodByPath.get(new URL(item.url).pathname);
      if (updatedAt) item.lastmod = new Date(`${updatedAt}T00:00:00Z`);
      return item;
    },
  })],
  output: 'static',
  vite: {
    server: {
      fs: {
        deny: ['docs/IMG_4455.MP4', 'docs/references/**'],
      },
    },
  },
});
