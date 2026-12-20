import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { HundredsChartStudio } from '@/components/HundredsChartStudio';
import { Navbar } from '@/components/Navbar';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Free Printable Hundreds Chart PDF (1–100 & 1–120, Blank & Quiz) | MMGrid',
  description:
    'Customize free printable 1–100 and 1–120 hundreds charts: completed, blank, missing-number quizzes with Page 2 Answer Key, skip-counting highlighter (2s, 3s, 5s, 10s, Primes), and 4-Up mini desk cards.',
  alternates: { canonical: '/hundreds-chart' },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Free Printable Hundreds Chart Generator (1–100 & 1–120 PDF) | MMGrid',
    description:
      'Generate crisp 1–100 & 1–120 charts with skip-counting highlights, fill-in-the-blank quizzes (+ Answer Key), Rainbow Columns, Zebra B&W, and 4-Up mini cards.',
    images: ['/previews/printable-hundreds-chart-1-100-pdf.png'],
  },
};

const HUNDREDS_FAQ = [
  {
    q: 'Why do Grade 1 teachers often prefer a 1–120 chart over a traditional 1–100 chart?',
    a: 'Common Core standard 1.NBT.A.1 asks first graders to count, read, and write numbers up to 120—helping students cross the tricky 99 → 100 → 101 → 110 place-value boundary. Switch between 1–100 and 1–120 in one click.',
  },
  {
    q: 'How does the Fill-in-the-Blank Missing Numbers Quiz work?',
    a: 'Pick "Fill-in + Key", choose 30%, 50%, or 70% missing cells, and click Shuffle to create a fresh version anytime. Clicking "Download 2-Page PDF (Quiz + Key)" puts the student worksheet on Page 1 and the matching red-highlighted Answer Key on Page 2.',
  },
  {
    q: 'Can I highlight skip counting by 2s, 3s, 5s, 10s, or Prime Numbers on the PDF?',
    a: 'Yes. Select any pattern under Skip-Counting & Pattern Highlighter—including By 2s, 3s, 4s, 5s, 10s, Even, Odd, or Prime Numbers (Sieve of Eratosthenes). Both the interactive whiteboard and the exported vector PDF highlight those exact numbers clearly.',
  },
  {
    q: 'Why are the Rainbow theme colors arranged by columns instead of rows?',
    a: 'Coloring columns (all numbers ending in 1, all ending in 2, …, all ending in 0) makes vertical +10 / -10 place-value patterns instantly visible to K–2 learners—helping them see that moving down one square always adds 10.',
  },
  {
    q: 'How do I print mini hundreds charts to tape onto student desks or interactive notebooks?',
    a: 'Select "2-Up Half" for two half-page notebook inserts on one Landscape sheet, or "4-Up Mini" for four pocket desk charts per sheet with dashed scissor cut lines.',
  },
  {
    q: 'Are MMGrid hundreds charts free for schools, homeschoolers, and TpT sellers?',
    a: 'Yes. Every chart generated here is CC0 1.0 Public Domain—100% free for classroom copies, homeschool bundles, and commercial printables with zero watermark.',
  },
];

export default function HundredsChartPage() {
  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'MMGrid Printable Hundreds Chart & 120 Chart Generator',
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    url: `${SITE_URL}/hundreds-chart`,
    description:
      'Interactive and printable 1–100 and 1–120 hundreds chart generator with blank quizzes, auto Answer Keys, skip-counting & prime-number highlighters, and 2-Up / 4-Up cut-out layouts.',
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: HUNDREDS_FAQ.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'Hundreds Chart Generator', item: `${SITE_URL}/hundreds-chart` },
    ],
  };

  return (
    <>
      <Navbar active="teacher-worksheets" />
      <main className="flex-1">
        <HundredsChartStudio />

        <section className="mx-auto max-w-[1100px] px-5 pb-16 sm:px-7 print:hidden">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="grid gap-6 md:grid-cols-[1fr_210px] md:items-start">
              <div>
                <h2 className="text-[22px] font-extrabold tracking-tight text-slate-900">
                  One precision generator for number sense, skip counting, and place value
                </h2>
                <p className="mt-2.5 text-[15px] leading-relaxed text-slate-600">
                  From Kindergarten counting to Grade 4 prime-number discovery, a clean 10-column number grid is one of the
                  most versatile tools in elementary math. Configure exact 1–100 or 1–120 tables, shuffle unlimited
                  missing-number quizzes with matching Answer Keys, or export 300 DPI PNGs ready to paste straight into
                  Google Docs and PowerPoint slides.
                </p>
              </div>
              <figure className="mx-auto w-full max-w-[210px] rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/previews/printable-hundreds-chart-1-100-pdf.png"
                  alt="Free printable 1-100 rainbow columns hundreds chart PDF worksheet preview"
                  width={210}
                  height={272}
                  loading="lazy"
                  className="h-auto w-full rounded border border-slate-200 bg-white shadow-xs"
                />
                <figcaption className="mt-2 text-[11.5px] leading-snug text-slate-500">
                  1–100 Hundreds Chart · Rainbow Columns PDF
                </figcaption>
              </figure>
            </div>

            <h2 className="mt-8 text-[20px] font-extrabold tracking-tight text-slate-900">Hundreds Chart FAQ</h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {HUNDREDS_FAQ.map((f) => (
                <div key={f.q} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                  <h3 className="text-[14.5px] font-bold text-slate-900">{f.q}</h3>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-slate-600">{f.a}</p>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[13.5px] font-semibold">
              <Link href="/multiplication-chart" className="text-blue-600 hover:underline">
                Printable Multiplication Chart (0–20) →
              </Link>
              <Link href="/number-line" className="text-blue-600 hover:underline">
                Printable Number Line Strips →
              </Link>
              <Link href="/fraction-strips" className="text-blue-600 hover:underline">
                Printable Fraction Wall &amp; Strips →
              </Link>
              <Link href="/teacher-worksheets" className="text-blue-600 hover:underline">
                Teacher Worksheets &amp; Mystery Pictures →
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
    </>
  );
}
