import type { Metadata } from 'next';
import Link from 'next/link';
import { EinkNotebookStudio } from '@/components/EinkNotebookStudio';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Free GoodNotes Hyperlinked Notebook Templates PDF | MMGrid',
  description:
    'Download free hyperlinked GoodNotes 6 & Notability iPad notebook templates (3:4 ratio) with clickable pastel index tabs, 5 mm dot grid, square & Cornell pages. Zero sign-up.',
  alternates: { canonical: '/goodnotes-templates' },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Free GoodNotes & Notability Hyperlinked Notebook Templates PDF | MMGrid',
    description:
      'Generate custom hyperlinked grid, dot-grid & Cornell PDF notebooks for GoodNotes 6, Notability, and iPad Apple Pencil. 100% free CC0 vector PDF.',
    images: ['/previews/goodnotes-hyperlinked-notebook-templates-pdf.png'],
  },
};

const GOODNOTES_FAQ = [
  {
    q: 'How do I click the hyperlinked section tabs inside GoodNotes 6 or GoodNotes 5?',
    a: 'Tap the Read-Only (pen-crossed-out) icon in the top-right GoodNotes toolbar so your Apple Pencil or finger triggers PDF links instead of writing. Tap any side tab or Master Index row to jump immediately, then switch back to Edit mode to write.',
  },
  {
    q: 'Does this hyperlinked PDF also work in Notability, Noteshelf, and Apple Freeform?',
    a: 'Yes. MMGrid writes standard ISO PDF /Link annotations pointing directly to page destinations—compatible with GoodNotes, Notability, Noteshelf, Samsung Notes, and Adobe Acrobat on iPad and Android tablets.',
  },
  {
    q: 'Why does the iPad preset use a 3:4 portrait canvas (165 × 220 mm)?',
    a: 'Standard iPad screens (iPad Air, iPad Pro 11"/12.9", standard iPad) use ~3:4 portrait proportions. Using 165 × 220 mm fills the screen cleanly in single-page view without awkward vertical scrollbars or zoomed-out margins.',
  },
  {
    q: 'Can I customize section names and reuse the PDF for multiple classes or semesters?',
    a: 'Yes. Rename all 6, 8, or 12 section tabs right in the builder (or toggle Blank Index Titles to hand-letter them yourself with Apple Pencil), download the free CC0 vector PDF, and import as many copies as you like.',
  },
];

export default function GoodNotesTemplatesPage() {
  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'MMGrid Free GoodNotes & Notability Hyperlinked Notebook Builder',
    applicationCategory: 'ProductivityApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    url: `${SITE_URL}/goodnotes-templates`,
    description:
      'Free hyperlinked PDF notebook template builder sized natively for iPad GoodNotes and Notability with clickable tabs, Master Index, and vector grids.',
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: GOODNOTES_FAQ.map((f) => ({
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
      { '@type': 'ListItem', position: 2, name: 'GoodNotes Templates', item: `${SITE_URL}/goodnotes-templates` },
    ],
  };

  return (
    <>
      <Navbar active="eink-notebook" />
      <main className="flex-1">
        <EinkNotebookStudio
          initialDevice="ipad"
          customH1="Free GoodNotes & Notability Hyperlinked Notebook Templates (PDF)"
          customLead="Build crisp 3:4 iPad PDF notebooks with clickable side tabs, Master Index, 5 mm dot grid, square graph, Cornell study notes, and isometric pages — ready to import straight into GoodNotes 6, Notability, or Noteshelf with zero lag."
        />

        <section className="mx-auto max-w-[1100px] px-5 pb-16 sm:px-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="grid gap-6 md:grid-cols-[1fr_220px] md:items-start">
              <div>
                <h2 className="text-[22px] font-extrabold tracking-tight text-slate-900">
                  How to import and use hyperlinked templates in GoodNotes
                </h2>
                <p className="mt-2.5 text-[15px] leading-relaxed text-slate-600">
                  Many paid digital notebooks on Etsy bundle heavy raster graphics that bloat to 80–200 MB and stutter when
                  zooming in with Apple Pencil. MMGrid generates pure vector PDFs—typically under 150 KB for a full
                  66-page hyperlinked notebook—so strokes stay razor-sharp at 400% zoom and sync effortlessly over iCloud.
                </p>
              </div>
              <figure className="mx-auto w-full max-w-[220px] rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/previews/goodnotes-hyperlinked-notebook-templates-pdf.png"
                  alt="Free GoodNotes and Notability hyperlinked iPad notebook template PDF preview with clickable pastel side tabs"
                  width={220}
                  height={293}
                  loading="lazy"
                  className="h-auto w-full rounded border border-slate-200 bg-white shadow-xs"
                />
                <figcaption className="mt-2 text-[11.5px] leading-snug text-slate-500">
                  GoodNotes &amp; iPad · 3:4 Hyperlinked PDF
                </figcaption>
              </figure>
            </div>

            <ol className="mt-5 list-decimal space-y-2 pl-5 text-[14.5px] leading-relaxed text-slate-600">
              <li>
                Customize your cover title, section tab names (6, 8, or 12 tabs), left/right tab edge, and paper layout
                above, then click <strong>Download Hyperlinked PDF</strong>.
              </li>
              <li>
                Open the downloaded PDF in Safari or Files on your iPad, tap the <strong>Share</strong> icon, and select{' '}
                <strong>Open in GoodNotes</strong> (or <em>Import as New Document</em>).
              </li>
              <li>
                In GoodNotes, toggle <strong>Read-Only Mode</strong> (the crossed-out pen icon) whenever you want to tap
                section tabs or Master Index rows, then toggle back to write with your Apple Pencil.
              </li>
            </ol>

            <div className="mt-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-[20px] font-extrabold tracking-tight text-slate-900">
                  Pure Vector (~100 KB) vs Image-Based GoodNotes Notebooks
                </h2>
                <span className="text-[12px] font-medium text-slate-500">Specs verified December 2026</span>
              </div>
              <p className="mt-2 text-[14px] leading-relaxed text-slate-600">
                GoodNotes 6, Notability, and Noteshelf all support standard ISO PDF <code>/Link</code> annotations.
                Using pure vector paths instead of raster images eliminates zoom pixelation at 400% Apple Pencil magnification
                and cuts iCloud sync size by more than 99%.
              </p>
              <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full border-collapse text-left text-[13.5px]">
                  <thead className="bg-slate-50 text-slate-700">
                    <tr>
                      <th className="border-b border-slate-200 px-3.5 py-2.5 font-bold">Comparison Point</th>
                      <th className="border-b border-slate-200 px-3.5 py-2.5 font-bold">MMGrid Vector PDF (Free)</th>
                      <th className="border-b border-slate-200 px-3.5 py-2.5 font-bold">Typical Raster Digital Planner</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-600">
                    <tr>
                      <td className="px-3.5 py-2.5 font-semibold text-slate-900">File size (66 hyperlinked pages)</td>
                      <td className="px-3.5 py-2.5 font-semibold text-emerald-700">~100–150 KB</td>
                      <td className="px-3.5 py-2.5">40–180 MB (high iCloud storage use)</td>
                    </tr>
                    <tr>
                      <td className="px-3.5 py-2.5 font-semibold text-slate-900">400% Apple Pencil zoom sharpness</td>
                      <td className="px-3.5 py-2.5 font-semibold text-emerald-700">Infinite vector sharpness</td>
                      <td className="px-3.5 py-2.5">Visible dot/line pixelation</td>
                    </tr>
                    <tr>
                      <td className="px-3.5 py-2.5 font-semibold text-slate-900">Custom tab names &amp; left-handed layout</td>
                      <td className="px-3.5 py-2.5 font-semibold text-emerald-700">6, 8, or 12 editable pastel tabs (left/right)</td>
                      <td className="px-3.5 py-2.5">Fixed tabs baked into background image</td>
                    </tr>
                    <tr>
                      <td className="px-3.5 py-2.5 font-semibold text-slate-900">Price &amp; account requirement</td>
                      <td className="px-3.5 py-2.5 font-semibold text-emerald-700">$0 · CC0 · Zero sign-up</td>
                      <td className="px-3.5 py-2.5">$6–$18 one-time or app subscription</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <h2 className="mt-9 text-[20px] font-extrabold tracking-tight text-slate-900">
              GoodNotes &amp; iPad Template FAQ
            </h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {GOODNOTES_FAQ.map((f) => (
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
              <Link href="/kindle-scribe-templates" className="text-blue-600 hover:underline">
                Kindle Scribe templates →
              </Link>
              <Link href="/cornell-grid-notes" className="text-blue-600 hover:underline">
                Printable Cornell graph notes →
              </Link>
              <Link href="/guides/bullet-journal-dot-grid-5mm-vs-quarter-inch" className="text-blue-600 hover:underline">
                5 mm vs 1/4 inch dot grid guide →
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
