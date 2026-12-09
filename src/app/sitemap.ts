import type { MetadataRoute } from 'next';
import { getAllPresetPages } from '@/lib/grid';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  // Converge initial indexing strictly to the 9 P0 core pages, with image sitemap tags
  const p0PresetEntries: MetadataRoute.Sitemap = getAllPresetPages()
    .filter((p) => p.tier === 'P0')
    .map((p) => ({
      url: `${SITE_URL}/${p.slug}`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.9,
      ...(p.previewImage ? { images: [`${SITE_URL}${p.previewImage}`] } : {}),
    }));

  return [
    {
      url: `${SITE_URL}/`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1.0,
      images: [`${SITE_URL}/previews/quarter-inch-graph-paper-8.5x11.png`],
    },
    ...p0PresetEntries,
    {
      url: `${SITE_URL}/guides/how-to-print-graph-paper-at-actual-size`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
  ];
}
