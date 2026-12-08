import type { MetadataRoute } from 'next';
import { STYLES } from '@/lib/grid';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'GridPaper — Free Printable Graph Paper',
    short_name: 'GridPaper',
    description: `Free online printable graph paper & table generator with ${STYLES.length} styles and true-to-scale vector PDF export.`,
    start_url: '/',
    display: 'standalone',
    background_color: '#FFFFFF',
    theme_color: '#2563EB',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
