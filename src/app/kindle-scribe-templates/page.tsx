import type { Metadata } from 'next';
import Link from 'next/link';
import { EinkNotebookStudio } from '@/components/EinkNotebookStudio';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Free Kindle Scribe Templates PDF – Hyperlinked Notebooks | MMGrid',
  description:
    'Download free hyperlinked Kindle Scribe PDF notebook templates (155×207 mm, 300 PPI) with clickable tabs, 5 mm dot grid, square & Cornell notes. Send to Kindle ready, no sign-up.',
  alternates: { canonical: '/kindle-scribe-templates' },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Free Kindle Scribe Hyperlinked Templates PDF | MMGrid',
    description:
      'Build custom hyperlinked dot-grid, graph & Cornell PDF notebooks sized natively for Amazon Kindle Scribe. Send to Kindle ready, 100% free.',
    images: ['/previews/kindle-scribe-hyperlinked-templates-pdf.png'],
  },
};

const SCRIBE_FAQ = [
  {
    q: 'How do I put custom hyperlinked PDF templates on Kindle Scribe?',
    a: 'Download your PDF above and upload it through Amazon’s official Send to Kindle web page (amazon.com/sendtokindle) or the Kindle mobile app. Do not copy the PDF directly over USB—Send to Kindle converts it into Amazon’s write-on Print Replica format so both pen writing and clickable PDF hyperlinks work together.',
  },
  {
    q: 'Do the clickable tabs and Master Index links work with the Kindle Scribe Pen?',
    a: 'Yes! Once delivered via Send to Kindle, tap any side tab or index row with your finger (or switch the toolbar pointer) to jump instantly to any section or return to the Master Index.',
  },
  {
    q: 'Why size specifically for 155 × 207 mm instead of US Letter?',
    a: 'Kindle Scribe has a 10.2-inch 300 PPI display with ~3:4 proportions. Native 155 × 207 mm pages prevent full-page scaling shrinkage, keeping 5 mm dot grids and Cornell note columns spacious and legible without zooming.',
  },
  {
    q: 'Are these Kindle Scribe notebook templates completely free?',
    a: 'Yes. Customize your title, 6–12 section names, left or right tabs, and page count, then download your vector PDF immediately with no watermark and no email sign-up.',
  },
];

export default function KindleScribeTemplatesPage() {
  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'MMGrid Free Kindle Scribe Hyperlinked Template Builder',
    applicationCategory: 'ProductivityApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    url: `${SITE_URL}/kindle-scribe-templates`,
    description:
      'Free hyperlinked PDF notebook template builder sized for Amazon Kindle Scribe (10.2" 300 PPI), ready for Send to Kindle pen writing and clickable tab navigation.',
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: SCRIBE_FAQ.map((f) => ({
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
      { '@type': 'ListItem', position: 2, name: 'Kindle Scribe Templates', item: `${SITE_URL}/kindle-scribe-templates` },
    ],
  };

  return (
    <>
      <Navbar active="eink-notebook" />
      <main className="flex-1">
        <EinkNotebookStudio
          initialDevice="scribe"
          customH1="Free Kindle Scribe Hyperlinked Notebook Templates (PDF)"
          customLead="Customize multi-section 5 mm dot-grid, square graph, Cornell study notes, isometric, and lined PDF notebooks sized natively for the 10.2″ Kindle Scribe — ready for Send to Kindle with clickable tabs and Master Index."
        />

        <section className="mx-auto max-w-[1100px] px-5 pb-16 sm:px-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="grid gap-6 md:grid-cols-[1fr_220px] md:items-start">
              <div>
                <h2 className="text-[22px] font-extrabold tracking-tight text-slate-900">
                  How to use hyperlinked PDF templates on Kindle Scribe
                </h2>
                <p className="mt-2.5 text-[15px] leading-relaxed text-slate-600">
                  Kindle Scribe&apos;s built-in notebook templates can&apos;t include multi-section clickable tabs or custom
                  subject indexes. By generating a custom hyperlinked PDF sized to 155 × 207 mm and sending it through
                  Amazon&apos;s <strong>Send to Kindle</strong> service, you get a single organized project book, bullet
                  journal, or STEM workbook with instant one-tap tab navigation.
                </p>
              </div>
              <figure className="mx-auto w-full max-w-[220px] rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/previews/kindle-scribe-hyperlinked-templates-pdf.png"
                  alt="Free Kindle Scribe hyperlinked notebook template PDF preview with clickable side tabs and Cornell notes grid"
                  width={220}
                  height={293}
                  loading="lazy"
                  className="h-auto w-full rounded border border-slate-200 bg-white shadow-xs"
                />
                <figcaption className="mt-2 text-[11.5px] leading-snug text-slate-500">
                  Kindle Scribe · 155×207 mm Hyperlinked PDF
                </figcaption>
              </figure>
            </div>

            <ol className="mt-5 list-decimal space-y-2 pl-5 text-[14.5px] leading-relaxed text-slate-600">
              <li>
                Select your grid style (<strong>5 mm Dot Grid, 5 mm Square, Cornell Grid, Isometric, or Lined</strong>),
                customize your 6, 8, or 12 section titles, and click <strong>Download Hyperlinked PDF</strong>.
              </li>
              <li>
                Open <strong>amazon.com/sendtokindle</strong> in your browser (or share to the Kindle app) and drop in
                the downloaded file. Make sure <em>Add to your library</em> is enabled.
              </li>
              <li>
                Open the synced document on your Kindle Scribe: write freely on any page with your Basic or Premium Pen,
                and tap any side tab with your finger to jump between sections.
              </li>
            </ol>

            <div className="mt-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-[20px] font-extrabold tracking-tight text-slate-900">
                  Kindle Scribe Screen Dimensions &amp; Send to Kindle Specs
                </h2>
                <span className="text-[12px] font-medium text-slate-500">Specs verified December 2026</span>
              </div>
              <p className="mt-2 text-[14px] leading-relaxed text-slate-600">
                To use a free tabbed grid or Cornell PDF on Kindle Scribe with working stylus ink, generate a native 3:4
                vector PDF (~100 KB) and upload it through Amazon&apos;s Send to Kindle uploader instead of copying over
                USB, because USB transfer disables direct pen writing while Send to Kindle wraps the file as a writable
                Print Replica with active hyperlinks.
              </p>
              <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full border-collapse text-left text-[13.5px]">
                  <thead className="bg-slate-50 text-slate-700">
                    <tr>
                      <th className="border-b border-slate-200 px-3.5 py-2.5 font-bold">Model / Transfer Method</th>
                      <th className="border-b border-slate-200 px-3.5 py-2.5 font-bold">Resolution / Density</th>
                      <th className="border-b border-slate-200 px-3.5 py-2.5 font-bold">PDF Canvas Size</th>
                      <th className="border-b border-slate-200 px-3.5 py-2.5 font-bold">Pen Ink + Clickable Tabs</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-600">
                    <tr>
                      <td className="px-3.5 py-2.5 font-semibold text-slate-900">Kindle Scribe 10.2&Prime; (via Send to Kindle)</td>
                      <td className="px-3.5 py-2.5">1860 &times; 2480 px (300 PPI)</td>
                      <td className="px-3.5 py-2.5">155 &times; 207 mm (native 3:4)</td>
                      <td className="px-3.5 py-2.5 font-semibold text-emerald-700">Both enabled (~100 KB vector)</td>
                    </tr>
                    <tr>
                      <td className="px-3.5 py-2.5 font-semibold text-slate-900">Kindle Scribe 11&Prime; / Colorsoft (2025+)</td>
                      <td className="px-3.5 py-2.5">1980 &times; 2640 px (300 PPI)</td>
                      <td className="px-3.5 py-2.5">168 &times; 224 mm (native 3:4)</td>
                      <td className="px-3.5 py-2.5 font-semibold text-emerald-700">Both enabled (edge-to-edge 3:4)</td>
                    </tr>
                    <tr>
                      <td className="px-3.5 py-2.5 font-semibold text-slate-900">Direct USB Side-Loaded PDF</td>
                      <td className="px-3.5 py-2.5">Any</td>
                      <td className="px-3.5 py-2.5">Letter / A4 (often letterboxed)</td>
                      <td className="px-3.5 py-2.5">Tabs only (stylus ink blocked)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <h2 className="mt-9 text-[20px] font-extrabold tracking-tight text-slate-900">Kindle Scribe Template FAQ</h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {SCRIBE_FAQ.map((f) => (
                <div key={f.q} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                  <h3 className="text-[14.5px] font-bold text-slate-900">{f.q}</h3>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-slate-600">{f.a}</p>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[13.5px] font-semibold">
              <Link href="/remarkable-templates" className="text-blue-600 hover:underline">
                reMarkable 2 &amp; Paper Pro templates →
              </Link>
              <Link href="/eink-notebook" className="text-blue-600 hover:underline">
                All E-Ink &amp; iPad GoodNotes notebooks →
              </Link>
              <Link href="/dot-grid-paper" className="text-blue-600 hover:underline">
                Printable dot grid paper →
              </Link>
              <Link href="/5mm-graph-paper" className="text-blue-600 hover:underline">
                5 mm metric grid paper →
              </Link>
              <a href="/sudoku/kindle-scribe" className="text-blue-600 hover:underline">
                Free hyperlinked Kindle Scribe Sudoku PDF →
              </a>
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
