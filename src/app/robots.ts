import type { MetadataRoute } from 'next';
import { getSeoSettings } from '../lib/seo.mjs';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  const { siteUrl, isIndexable } = getSeoSettings();
  // Allow crawling so crawlers can see the noindex meta tag on preview builds.
  return {
    rules: { userAgent: '*', allow: '/' },
    ...(isIndexable && siteUrl ? { sitemap: `${siteUrl}/sitemap.xml` } : {}),
  };
}
