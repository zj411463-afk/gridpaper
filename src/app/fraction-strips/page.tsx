import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { FractionStripsStudio } from '@/components/FractionStripsStudio';
import { Navbar } from '@/components/Navbar';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Free Printable Fraction Strips & Fraction Wall PDF (1 to 1/12) | MMGrid',
  description:
    'Print exact 240 mm aligned fraction strips and fraction walls (1 Whole down to 1/12) in Color, B&W Color-In, Blank Quiz, and Decimals & % editions. Crisp vector PDF for US Letter & A4.',
  alternates: { canonical: '/fraction-strips' },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Free Printable Fraction Strips & Fraction Wall PDF (1 to 1/12) | MMGrid',
    description:
      'Exact 240 mm aligned cut-out fraction manipulatives (1, 1/2, 1/3, 1/4, 1/5, 1/6, 1/8, 1/10, 1/12) with Color, B&W, Blank, and Decimals & % versions. Free CC0.',
    images: ['/previews/printable-fraction-strips-wall-pdf.png'],
  },
};

const FRAC_FAQ = [
  {
    q: 'Why does MMGrid size the Fraction Wall to an exact 240.00 mm total width?',
    a: '240 is the least common multiple of every standard classroom denominator (1, 2, 3, 4, 5, 6, 8, 10, and 12). That makes every single fraction tile an exact integer millimeter width (240, 120, 80, 60, 48, 40, 30, 24, and 20 mm), eliminating rounding drift so cut-out pieces align flush when stacked.',
  },
  {
    q: 'What is included in the 4-Page Fraction Wall Pack PDF?',
    a: 'One click downloads a 4-page Landscape PDF containing: (1) Color Labeled Wall, (2) Fractions + Decimals & Percentages Wall, (3) Black-and-White Color-In Strips for school copiers, and (4) a Blank Quiz Wall for student labeling assessments.',
  },
  {
    q: 'How can students use cut-out fraction strips to discover equivalent fractions?',
    a: 'Print on cardstock, slice along the dashed horizontal cut guides, and have students stack tiles directly beneath 1/2 or 2/3. Because every row is locked to 240 mm, two 1/4 tiles, three 1/6 tiles, four 1/8 tiles, five 1/10 tiles, and six 1/12 tiles match 1/2 to the exact millimeter.',
  },
  {
    q: 'Can younger Grade 3 students use a simpler wall without tenths and twelfths?',
    a: 'Yes. Uncheck "Include 1/10 & 1/12 rows" to print a larger, easier-to-cut 7-row wall covering 1 Whole through 1/8.',
  },
  {
    q: 'Why is there a Fractions + Decimals & Percentages edition?',
    a: 'Grades 4–6 standards connect fractions directly to decimals and percents (such as 1/4 = 0.25 = 25% and 1/8 = 0.125 = 12.5%). Printing all three representations on each proportional tile builds instant benchmark fluency.',
  },
  {
    q: 'Are these fraction strips free for teachers, tutors, and commercial curriculum packs?',
    a: 'Yes. Released under CC0 1.0 Public Domain—100% free for schools, homeschooling, and commercial materials (TpT, Etsy, KDP) with zero watermark.',
  },
];

export default function FractionStripsPage() {
  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'MMGrid Printable Fraction Strips & Fraction Wall Generator',
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    url: `${SITE_URL}/fraction-strips`,
    description:
      'Generate exact 240 mm aligned printable fraction walls and cut-out fraction strips (1 Whole to 1/12) in Color, B&W, Blank Quiz, and Decimals & Percentages editions.',
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FRAC_FAQ.map((f) => ({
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
      { '@type': 'ListItem', position: 2, name: 'Printable Fraction Strips', item: `${SITE_URL}/fraction-strips` },
    ],
  };

  return (
    <>
      <Navbar active="teacher-worksheets" />
      <main className="flex-1">
        <FractionStripsStudio />

        <section className="mx-auto max-w-[1100px] px-5 pb-16 sm:px-7 print:hidden">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="grid gap-6 md:grid-cols-[1fr_260px] md:items-start">
              <div>
                <h2 className="text-[22px] font-extrabold tracking-tight text-slate-900">
                  Hands-on fraction manipulatives aligned to the exact millimeter
                </h2>
                <p className="mt-2.5 text-[15px] leading-relaxed text-slate-600">
                  Plastic classroom fraction tiles are pricey and easy to lose. MMGrid lets teachers and homeschool parents
                  print crisp, proportional paper fraction bars anytime—in pastel color for reference binders, B&amp;W
                  color-in sheets for copier-friendly lessons, blank walls for quizzes, or combined Fraction + Decimal + %
                  strips for upper elementary math.
                </p>
              </div>
              <figure className="mx-auto w-full max-w-[260px] rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/previews/printable-fraction-strips-wall-pdf.png"
                  alt="Free printable color fraction wall and cut-out fraction strips 1 whole to 1/12 PDF preview"
                  width={260}
                  height={201}
                  loading="lazy"
                  className="h-auto w-full rounded border border-slate-200 bg-white shadow-xs"
                />
                <figcaption className="mt-2 text-[11.5px] leading-snug text-slate-500">
                  240 mm Aligned Fraction Wall (1 to 1/12)
                </figcaption>
              </figure>
            </div>

            <h2 className="mt-8 text-[20px] font-extrabold tracking-tight text-slate-900">
              Printable Fraction Strips FAQ
            </h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {FRAC_FAQ.map((f) => (
                <div key={f.q} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                  <h3 className="text-[14.5px] font-bold text-slate-900">{f.q}</h3>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-slate-600">{f.a}</p>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[13.5px] font-semibold">
              <Link href="/number-line" className="text-blue-600 hover:underline">
                0–1 Fraction &amp; Decimal Number Lines →
              </Link>
              <Link href="/multiplication-chart" className="text-blue-600 hover:underline">
                Multiplication Chart (Equivalent Fractions Mode) →
              </Link>
              <Link href="/hundreds-chart" className="text-blue-600 hover:underline">
                Printable Hundreds Chart (1–120) →
              </Link>
              <Link href="/printable-ruler" className="text-blue-600 hover:underline">
                1:1 Printable Ruler &amp; Protractor →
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
