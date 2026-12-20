import type { MetadataRoute } from 'next';
import { getAllPresetPages, INDEXABLE_PRESET_SLUGS } from '@/lib/grid';
import { GUIDES } from '@/lib/guides';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  // Indexable preset pages (see INDEXABLE_PRESET_SLUGS).
  const presetEntries: MetadataRoute.Sitemap = getAllPresetPages()
    .filter((p) => INDEXABLE_PRESET_SLUGS.has(p.slug))
    .map((p) => ({
      url: `${SITE_URL}/${p.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
      ...(p.previewImage ? { images: [`${SITE_URL}${p.previewImage}`] } : {}),
    }));

  const guideEntries: MetadataRoute.Sitemap = GUIDES.map((g) => ({
    url: `${SITE_URL}/guides/${g.slug}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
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
      images: [`${SITE_URL}/previews/remarkable-2-paper-pro-templates-pdf.png`],
    },
    {
      url: `${SITE_URL}/remarkable-templates`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
      images: [`${SITE_URL}/previews/remarkable-2-paper-pro-templates-pdf.png`],
    },
    {
      url: `${SITE_URL}/kindle-scribe-templates`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
      images: [`${SITE_URL}/previews/kindle-scribe-hyperlinked-templates-pdf.png`],
    },
    {
      url: `${SITE_URL}/goodnotes-templates`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
      images: [`${SITE_URL}/previews/goodnotes-hyperlinked-notebook-templates-pdf.png`],
    },
    {
      url: `${SITE_URL}/teacher-worksheets`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
      images: [`${SITE_URL}/previews/coordinate-plane-x-y-axis-pdf.png`],
    },
    {
      url: `${SITE_URL}/multiplication-chart`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
      images: [`${SITE_URL}/previews/printable-multiplication-chart-12x12-pdf.png`],
    },
    {
      url: `${SITE_URL}/printable-ruler`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
      images: [`${SITE_URL}/previews/printable-ruler-actual-size-pdf.png`],
    },
    {
      url: `${SITE_URL}/hundreds-chart`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
      images: [`${SITE_URL}/previews/printable-hundreds-chart-1-100-pdf.png`],
    },
    {
      url: `${SITE_URL}/number-line`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
      images: [`${SITE_URL}/previews/printable-number-line-0-20-pdf.png`],
    },
    {
      url: `${SITE_URL}/fraction-strips`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
      images: [`${SITE_URL}/previews/printable-fraction-strips-wall-pdf.png`],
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
      url: `${SITE_URL}/guides`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    ...guideEntries,
    {
      url: `${SITE_URL}/incompetech-alternative`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/de/kariertes-papier`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.85,
      images: [`${SITE_URL}/previews/kariertes-papier-5mm-a4-pdf.png`],
    },
    {
      url: `${SITE_URL}/es/papel-cuadriculado`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.85,
      images: [`${SITE_URL}/previews/papel-cuadriculado-5mm-a4-pdf.png`],
    },
    {
      url: `${SITE_URL}/fr/papier-millimetre`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.85,
      images: [`${SITE_URL}/previews/papier-millimetre-1mm-a4-pdf.png`],
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.5,
    },
  ];
}
