import type { Metadata } from 'next';
import { EinkNotebookStudio } from '@/components/EinkNotebookStudio';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Free Hyperlinked E-Ink & GoodNotes Notebook PDF | MMGrid',
  description:
    'Build a free hyperlinked PDF notebook with clickable tabs & Master Index for reMarkable 2, Paper Pro, Kindle Scribe, Supernote & iPad GoodNotes. Exact ratio, zero lag.',
  alternates: { canonical: '/eink-notebook' },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Free Hyperlinked E-Ink & GoodNotes Notebook PDF | MMGrid',
    description:
      'Create free hyperlinked grid & dot-grid PDF notebooks with clickable index tabs for reMarkable 2, Paper Pro, Kindle Scribe, Supernote, and iPad GoodNotes.',
    images: ['/previews/remarkable-2-paper-pro-templates-pdf.png'],
  },
};

export default function EinkNotebookPage() {
  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'MMGrid Hyperlinked E-Ink & GoodNotes Notebook Builder',
    applicationCategory: 'ProductivityApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    url: `${SITE_URL}/eink-notebook`,
    description:
      'Free hyperlinked PDF notebook builder with real clickable /Link annotations, Master Index, and native device ratios for reMarkable, Kindle Scribe, Supernote, and iPad.',
  };

  return (
    <>
      <Navbar active="eink-notebook" />
      <main className="flex-1">
        <EinkNotebookStudio />
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
    </>
  );
}
