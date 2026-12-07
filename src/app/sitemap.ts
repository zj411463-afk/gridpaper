import type { MetadataRoute } from 'next';
import { getAllPresetPages } from '@/lib/grid';
import { GUIDES } from '@/lib/guides';

export const dynamic = 'force-static';

const BASE_URL = 'https://gridpaper.pages.dev';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const presetEntries: MetadataRoute.Sitemap = getAllPresetPages().map((p) => ({
    url: `${BASE_URL}/${p.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  const guideEntries: MetadataRoute.Sitemap = GUIDES.map((g) => ({
    url: `${BASE_URL}/guides/${g.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [
    { url: `${BASE_URL}/`, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${BASE_URL}/guides`, lastModified: now, changeFrequency: 'monthly', priority: 0.75 },
    ...presetEntries,
    ...guideEntries,
  ];
}
