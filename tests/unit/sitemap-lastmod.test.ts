import { describe, expect, it } from 'vitest';
import { sitemapLastmodMap } from '../../scripts/lib/sitemap-lastmod.mjs';

describe('sitemap lastmod data', () => {
  it('maps content dates to detail and aggregate routes', async () => {
    const lastmod = await sitemapLastmodMap();

    expect(lastmod.get('/routine/actions/action-01/')).toBe('2026-07-20');
    expect(lastmod.get('/classics/chaoxian-shifa/juding/')).toBe('2026-07-21');
    expect(lastmod.get('/techniques/ji/')).toBe('2026-07-20');
    expect(lastmod.get('/routine/')).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(lastmod.get('/')).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
