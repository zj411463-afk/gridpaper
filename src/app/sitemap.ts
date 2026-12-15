import type { MetadataRoute } from 'next';
import { getAllPresetPages, INDEXABLE_PRESET_SLUGS } from '@/lib/grid';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  // Indexable preset pages: P0 core plus the six additional live tool
  // pages approved 2026-12-13 (see INDEXABLE_PRESET_SLUGS).
  const presetEntries: MetadataRoute.Sitemap = getAllPresetPages()
    .filter((p) => INDEXABLE_PRESET_SLUGS.has(p.slug))
    .map((p) => ({
      url: `${SITE_URL}/${p.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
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
    ...presetEntries,
    {
      url: `${SITE_URL}/eink-notebook`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/teacher-worksheets`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/battle-map-poster`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/online-graph-paper`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/guides/how-to-print-graph-paper-at-actual-size`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.5,
    },
  ];
}
