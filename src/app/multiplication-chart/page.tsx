import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { MultiplicationChartStudio } from '@/components/MultiplicationChartStudio';
import { Navbar } from '@/components/Navbar';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Free Printable Multiplication Chart PDF (1–20, Blank & Quiz) | MMGrid',
  description:
    'Free interactive & printable multiplication chart PDF generator (10×10, 12×12, 15×15, 20×20): hide mastered facts, Area Model, Equivalent Fractions, 60s missed-facts PDF & 4-Up desk cards.',
  alternates: { canonical: '/multiplication-chart' },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Free Printable Multiplication Chart Generator (1–20 PDF) | MMGrid',
    description:
      'Customize 10×10 to 20×20 times tables, blank quizzes with Answer Keys, 4-Up mini desk cards, or download the 6-Page Classroom Bundle PDF. CC0 free, zero watermark.',
    images: ['/previews/printable-multiplication-chart-12x12-pdf.png'],
  },
};

const MULT_FAQ = [
  {
    q: 'How does the "Shrink the Chart" (Hide Mastered Facts) method help kids memorize multiplication?',
    a: 'A full 10×10 chart has 100 cells and a 12×12 chart has 144—which feels overwhelming to 3rd and 4th graders. Once you hide the easy skip-counting facts (×1, ×2, ×5, ×10) and hide the commutative mirror half (since 3×7 equals 7×3), a 10×10 chart shrinks to just 21 unique facts (and 12×12 shrinks by 75% to 36). As a child masters ×3 or ×4, toggle those rows off and print a new slimmer sheet each week.',
  },
  {
    q: 'Can I print mini desk multiplication charts or half-page notebook inserts?',
    a: 'Yes. Switch Page Layout to "2-Up Half" to print two charts side by side on a single Landscape page with a center cut line (ideal for interactive math notebooks), or pick "4-Up Mini" for four pocket/desk-sized cards per sheet.',
  },
  {
    q: 'How does the 60-Second Quick Drill generate a custom practice PDF?',
    a: 'Switch to the "60s Quick Drill" tab and practice right in your browser. Every missed equation is recorded automatically; when the timer ends, click "Download Missed-Facts PDF (+ Answer Key)" to export a 2-page PDF with red-framed blanks targeting only those exact missed facts plus a Page 2 Answer Key.',
  },
  {
    q: 'How do teachers use a multiplication chart to teach Equivalent Fractions?',
    a: 'Click the "Equivalent Fractions" whiteboard tab and select any two row numbers—for example, Row 2 and Row 3. Reading across those highlighted rows gives 2/3 = 4/6 = 6/9 = 8/12 = 10/15… You can project it live in class or print the highlighted sheet as a fraction reference.',
  },
  {
    q: 'Which color theme is best for ADHD, dyslexia, dyscalculia, or black-and-white school copiers?',
    a: 'For color printers, Pastel Rainbow Rows keeps horizontal visual tracking effortless without harsh neon glare. For black-and-white laser printers and photocopiers, choose Zebra B&W—alternating light gray stripes prevent students from losing their row across the grid while saving toner.',
  },
  {
    q: 'Are MMGrid multiplication charts free for schools, homeschoolers, and Teachers Pay Teachers?',
    a: 'Yes. All blank and customized charts on MMGrid are released under CC0 1.0 Public Domain—100% royalty-free for personal, classroom, homeschool, and commercial use (including TpT, Etsy, and KDP) with no sign-up or watermark.',
  },
];

export default function MultiplicationChartPage() {
  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'MMGrid Printable Multiplication Chart Generator & Interactive Whiteboard',
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    url: `${SITE_URL}/multiplication-chart`,
    description:
      'Interactive and printable multiplication chart generator (10×10, 12×12, 15×15, 20×20) with mastered-fact hiding, Area Model visualizer, Equivalent Fractions mode, 60s missed-facts PDF drill, and 6-page classroom bundle.',
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: MULT_FAQ.map((f) => ({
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
      { '@type': 'ListItem', position: 2, name: 'Multiplication Chart Generator', item: `${SITE_URL}/multiplication-chart` },
    ],
  };

  return (
    <>
      <Navbar active="teacher-worksheets" />
      <main className="flex-1">
        <MultiplicationChartStudio />

        <section className="mx-auto max-w-[1100px] px-5 pb-16 sm:px-7 print:hidden">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="grid gap-6 md:grid-cols-[1fr_210px] md:items-start">
              <div>
                <h2 className="text-[22px] font-extrabold tracking-tight text-slate-900">
                  More than a static times table: built for real math fluency
                </h2>
                <p className="mt-2.5 text-[15px] leading-relaxed text-slate-600">
                  Traditional printable multiplication chart sites hand you dozens of fixed static PDFs—forcing parents and
                  teachers to hunt through 30+ links just to find a half-page notebook insert, a blank quiz with an answer
                  key, or a color-coded chart for visual tracking. MMGrid generates crisp, exact-scale vector PDFs tailored
                  to your student&apos;s exact progress in seconds.
                </p>
              </div>
              <figure className="mx-auto w-full max-w-[210px] rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/previews/printable-multiplication-chart-12x12-pdf.png"
                  alt="Free printable 12x12 rainbow multiplication chart PDF with highlighted perfect squares preview"
                  width={210}
                  height={272}
                  loading="lazy"
                  className="h-auto w-full rounded border border-slate-200 bg-white shadow-xs"
                />
                <figcaption className="mt-2 text-[11.5px] leading-snug text-slate-500">
                  12×12 Multiplication Chart · Vector PDF
                </figcaption>
              </figure>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-4">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-amber-500 text-[12px] font-extrabold text-white">
                  1
                </span>
                <h3 className="mt-2.5 text-[15.5px] font-bold text-slate-900">Shrink 100→21 / 144→36 facts</h3>
                <p className="mt-1 text-[13.5px] leading-relaxed text-slate-600">
                  Toggle off already-known tables (×1, ×2, ×5, ×10) and fold away the duplicate mirror half to turn a
                  daunting wall of numbers into a short, motivating checklist.
                </p>
              </div>
              <div className="rounded-xl border border-blue-200/80 bg-blue-50/40 p-4">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-blue-600 text-[12px] font-extrabold text-white">
                  2
                </span>
                <h3 className="mt-2.5 text-[15.5px] font-bold text-slate-900">Interactive whiteboard mode</h3>
                <p className="mt-1 text-[13.5px] leading-relaxed text-slate-600">
                  Hover any product to project its geometric <strong>Area Model</strong> rectangle, or highlight two
                  rows to show <strong>Equivalent Fractions</strong> live on screen and on paper.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-slate-900 text-[12px] font-extrabold text-white">
                  3
                </span>
                <h3 className="mt-2.5 text-[15.5px] font-bold text-slate-900">2-Up, 4-Up &amp; 6-Page Bundle</h3>
                <p className="mt-1 text-[13.5px] leading-relaxed text-slate-600">
                  Print 2-Up half-page inserts for interactive notebooks, 4-Up mini desk cards with cut lines, or grab
                  the complete 6-page classroom bundle PDF in one click.
                </p>
              </div>
            </div>

            <h2 className="mt-9 text-[20px] font-extrabold tracking-tight text-slate-900">
              Multiplication Chart FAQ
            </h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {MULT_FAQ.map((f) => (
                <div key={f.q} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                  <h3 className="text-[14.5px] font-bold text-slate-900">{f.q}</h3>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-slate-600">{f.a}</p>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[13.5px] font-semibold">
              <Link href="/hundreds-chart" className="text-blue-600 hover:underline">
                Printable Hundreds Chart (1–100 &amp; 1–120) →
              </Link>
              <Link href="/number-line" className="text-blue-600 hover:underline">
                Printable Number Lines (Integers &amp; Fractions) →
              </Link>
              <Link href="/fraction-strips" className="text-blue-600 hover:underline">
                Printable Fraction Wall &amp; Cut-Out Strips →
              </Link>
              <Link href="/printable-ruler" className="text-blue-600 hover:underline">
                1:1 Printable Ruler &amp; 180° Protractor →
              </Link>
              <Link href="/teacher-worksheets" className="text-blue-600 hover:underline">
                Teacher Coordinate &amp; Mystery Picture Studio →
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
