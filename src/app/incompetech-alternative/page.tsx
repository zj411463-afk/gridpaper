import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Best Incompetech & Gridzzly Graph Paper Alternative (Free PDF) | MMGrid',
  description:
    'Compare MMGrid vs Incompetech Graph Paper and Gridzzly: exact 100% /PrintScaling /None PDFs, live preview, 1–50 page class sets, Word/Docs 300 DPI PNG, E-Ink & CC0.',
  alternates: { canonical: '/incompetech-alternative' },
  robots: { index: true, follow: true },
};

const COMPARE_ROWS = [
  {
    feature: 'Live real-time visual preview',
    mmgrid: 'Yes — instant SVG preview before download',
    incompetech: 'No (form inputs only, must download PDF to check)',
    gridzzly: 'Yes (limited to 7 basic patterns)',
  },
  {
    feature: 'Exact 100% scale PDF (/PrintScaling /None)',
    mmgrid: 'Yes + built-in 50 mm / 1 in calibration ruler',
    incompetech: 'Standard PDF (viewers often auto-shrink ~4%)',
    gridzzly: 'Browser print dialog only (no PDF download)',
  },
  {
    feature: 'Multi-page class sets (1–50 pages)',
    mmgrid: 'Yes — single compact PDF with Name/Date headers',
    incompetech: 'Single page only',
    gridzzly: 'Single page only',
  },
  {
    feature: '300 DPI PNG for Word / Google Docs',
    mmgrid: 'Yes — physical pHYs DPI metadata for 1:1 paste',
    incompetech: 'PDF only',
    gridzzly: 'No PNG export',
  },
  {
    feature: 'Classroom math & Answer Keys',
    mmgrid: '-20 to 20, -2π to 2π trig, Unit Circle & Mystery Pictures',
    incompetech: 'Basic axes only',
    gridzzly: 'None',
  },
  {
    feature: 'Hyperlinked E-Ink & GoodNotes PDFs',
    mmgrid: 'Yes (reMarkable 2, Paper Pro, Kindle Scribe, iPad)',
    incompetech: 'No',
    gridzzly: 'No',
  },
  {
    feature: 'Commercial license (TpT, Etsy, KDP)',
    mmgrid: 'CC0 1.0 Public Domain (royalty-free, no attribution)',
    incompetech: 'Free personal use (commercial rights unclear)',
    gridzzly: 'Personal printing',
  },
];

const ALT_FAQ = [
  {
    q: 'Why do people look for an Incompetech Graph Paper or Gridzzly alternative?',
    a: 'Incompetech and Gridzzly are great classic tools, but they lack live PDF calibration previews, multi-page teacher class sets, Name/Date headers, interactive browser drawing, 300 DPI Word/Docs PNGs, and hyperlinked E-Ink tablet notebooks.',
  },
  {
    q: 'Is MMGrid completely free like Incompetech and Gridzzly?',
    a: 'Yes. All 48 printable templates, Mystery Picture worksheets, Online Graph Paper board, and Hyperlinked E-Ink PDFs are 100% free with zero watermarks, zero sign-up, and a CC0 1.0 Public Domain license.',
  },
];

export default function IncompetechAlternativePage() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: ALT_FAQ.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-[980px] flex-1 px-5 py-12 sm:px-7">
        <nav aria-label="Breadcrumb" className="mb-3 text-[13.5px] text-slate-400">
          <Link href="/" className="hover:text-blue-600">
            Home
          </Link>
          {' / Incompetech & Gridzzly Alternative'}
        </nav>

        <h1 className="text-[32px] leading-[1.15] font-extrabold tracking-tight text-slate-900 sm:text-[40px]">
          Free Modern Alternative to Incompetech Graph Paper &amp; Gridzzly
        </h1>
        <p className="mt-3 text-[16.5px] leading-relaxed text-slate-600">
          Love classic tools like Incompetech and Gridzzly, but need instant live previews, true 100% print scale
          without browser shrinking, multi-page teacher handouts, 300 DPI PNGs for Word/Google Docs, or hyperlinked
          reMarkable &amp; Kindle Scribe notebooks? Here is how MMGrid compares side by side.
        </p>

        <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-5">
          <table className="w-full border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2.5 pr-4 font-bold text-slate-900">Capability</th>
                <th className="py-2.5 pr-4 font-bold text-blue-700">MMGrid (Free · CC0)</th>
                <th className="py-2.5 pr-4 font-semibold">Incompetech</th>
                <th className="py-2.5 font-semibold">Gridzzly</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {COMPARE_ROWS.map((row) => (
                <tr key={row.feature}>
                  <td className="py-3 pr-4 font-semibold text-slate-900">{row.feature}</td>
                  <td className="py-3 pr-4 font-medium text-blue-900">{row.mmgrid}</td>
                  <td className="py-3 pr-4 text-slate-600">{row.incompetech}</td>
                  <td className="py-3 text-slate-600">{row.gridzzly}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {ALT_FAQ.map((f) => (
            <div key={f.q} className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-[16px] font-bold text-slate-900">{f.q}</h2>
              <p className="mt-1.5 text-[14px] leading-relaxed text-slate-600">{f.a}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-100 bg-blue-50 p-6">
          <div>
            <h2 className="text-[18px] font-bold text-slate-900">Try MMGrid in 5 seconds — no sign-up</h2>
            <p className="mt-1 text-[14px] text-slate-600">
              48 vector templates, online drawing board, teacher mystery pictures, and hyperlinked E-Ink PDFs.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/"
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-[14px] font-bold text-white hover:bg-blue-700"
            >
              Open Full Generator →
            </Link>
            <Link
              href="/teacher-worksheets"
              className="rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-[14px] font-semibold text-blue-700 hover:bg-blue-100/50"
            >
              Teacher Studio
            </Link>
          </div>
        </div>
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
              { '@type': 'ListItem', position: 2, name: 'Incompetech & Gridzzly Alternative', item: `${SITE_URL}/incompetech-alternative` },
            ],
          }),
        }}
      />
    </>
  );
}
