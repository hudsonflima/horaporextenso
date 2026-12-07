import type { MetadataRoute } from 'next';
import { getSeoSettings } from '../lib/seo.mjs';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const { siteUrl, isIndexable } = getSeoSettings();
  return isIndexable && siteUrl ? [{ url: `${siteUrl}/` }] : [];
}
