import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { NumberLineStudio } from '@/components/NumberLineStudio';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Free Printable Number Line PDF (0–20, -20 to 20, Fractions & Blank) | MMGrid',
  description:
    'Generate crisp printable number line strips (4, 6, or 8 per page) with scissor cut lines: 0–10, 0–20, -10 to 10, -20 to 20 negative integers, 0–1 fraction & decimal lines, and blank open number lines.',
  alternates: { canonical: '/number-line' },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Free Printable Number Line Generator (0–20, Negative & Fractions) | MMGrid',
    description:
      'Cut-out student desk number lines and math worksheets in crisp vector PDF: whole numbers, negative integers with blue 0 anchor, 0–1 fractions, and open lines.',
    images: ['/previews/printable-number-line-0-20-pdf.png'],
  },
};

const NUMLINE_FAQ = [
  {
    q: 'Which number line range should I print for each grade level?',
    a: 'Use 0–10 for Kindergarten counting and addition within 10; 0–20 for Grades 1–2 addition/subtraction fluency; 0–1 Fraction & Decimal lines (fourths, eighths, thirds, tenths) for Grades 3–5; and -10 to 10 or -20 to 20 for Grades 6–7 integer operations and absolute value.',
  },
  {
    q: 'Why is 0 highlighted in blue on the -10 to 10 and -20 to 20 integer lines?',
    a: 'When students first add and subtract negative numbers, losing track of zero is the #1 mistake. A bold blue zero dot visually anchors the boundary between negative values to the left and positive values to the right.',
  },
  {
    q: 'Do the fraction number lines show equivalent benchmarks like 1/2 and decimals?',
    a: 'Yes. Fourths and eighths lines include clear "= 1/2" (and "= 1/4", "= 3/4") callouts above the axis, thirds & sixths pair equivalent fractions directly above each other, and the tenths line pairs 0/10–10/10 below with 0.0–1.0 decimals above.',
  },
  {
    q: 'Can I slice one sheet into desk strips for an entire class?',
    a: 'Yes. Choose 6 Strips or 8 Strips per page, keep "Dashed horizontal scissor cut guides" checked, and set Pages to 5 to print 30–40 identical student desk number lines in a single PDF.',
  },
  {
    q: 'What is a Blank Open Number Line used for?',
    a: 'Open number lines (unlabeled ticks with arrowheads) let students practice mental math strategies like "making tens", skip-counting jumps, elapsed time, and multi-digit subtraction by writing their own start and jump values.',
  },
  {
    q: 'Can I insert these number lines into my own Google Docs or Word tests?',
    a: 'Yes. Click "PNG (Word/Docs)" to download a crisp 300 DPI PNG with physical print dimensions embedded, or use the vector PDF directly—100% CC0 Public Domain with zero watermark.',
  },
];

export default function NumberLinePage() {
  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'MMGrid Printable Number Line Generator',
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    url: `${SITE_URL}/number-line`,
    description:
      'Generate printable vector number lines for 0–10, 0–20, -10 to 10, -20 to 20, 0–1 fractions and decimals, and blank open number lines with cut guides.',
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: NUMLINE_FAQ.map((f) => ({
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
      { '@type': 'ListItem', position: 2, name: 'Printable Number Line Generator', item: `${SITE_URL}/number-line` },
    ],
  };

  return (
    <>
      <Navbar active="teacher-worksheets" />
      <main className="flex-1">
        <NumberLineStudio />

        <section className="mx-auto max-w-[1100px] px-5 pb-16 sm:px-7 print:hidden">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="grid gap-6 md:grid-cols-[1fr_210px] md:items-start">
              <div>
                <h2 className="text-[22px] font-extrabold tracking-tight text-slate-900">
                  Clean classroom number lines from Kindergarten counting to Grade 7 integers
                </h2>
                <p className="mt-2.5 text-[15px] leading-relaxed text-slate-600">
                  Every tick mark on MMGrid number lines is mathematically positioned in exact vector millimeters so halves,
                  quarters, thirds, eighths, and negative intervals space evenly across US Letter and ISO A4 paper—whether
                  you print a full worksheet with Name &amp; Date headers or slice 6–8 laminated strips for student desks.
                </p>
              </div>
              <figure className="mx-auto w-full max-w-[210px] rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/previews/printable-number-line-0-20-pdf.png"
                  alt="Free printable 0 to 20 cut-out number line strips PDF worksheet preview"
                  width={210}
                  height={272}
                  loading="lazy"
                  className="h-auto w-full rounded border border-slate-200 bg-white shadow-xs"
                />
                <figcaption className="mt-2 text-[11.5px] leading-snug text-slate-500">
                  0–20 Cut-Out Number Lines (6 per Page)
                </figcaption>
              </figure>
            </div>

            <h2 className="mt-8 text-[20px] font-extrabold tracking-tight text-slate-900">Printable Number Line FAQ</h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {NUMLINE_FAQ.map((f) => (
                <div key={f.q} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                  <h3 className="text-[14.5px] font-bold text-slate-900">{f.q}</h3>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-slate-600">{f.a}</p>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[13.5px] font-semibold">
              <Link href="/fraction-strips" className="text-blue-600 hover:underline">
                Printable Fraction Wall &amp; Strips →
              </Link>
              <Link href="/hundreds-chart" className="text-blue-600 hover:underline">
                Printable Hundreds Chart (1–120) →
              </Link>
              <Link href="/coordinate-plane" className="text-blue-600 hover:underline">
                Numbered Coordinate Plane (-10 to 10) →
              </Link>
              <Link href="/multiplication-chart" className="text-blue-600 hover:underline">
                Multiplication Chart Generator →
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
