import type { Metadata } from 'next';
import Link from 'next/link';
import { EinkNotebookStudio } from '@/components/EinkNotebookStudio';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Free reMarkable 2 & Paper Pro Templates PDF (Hyperlinked) | MMGrid',
  description:
    'Download free hyperlinked reMarkable 2 (157×209 mm) & Paper Pro (179×238 mm) PDF templates with clickable side tabs, 5 mm dot grid, square & Cornell layouts. No sign-up, zero lag.',
  alternates: { canonical: '/remarkable-templates' },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Free reMarkable 2 & Paper Pro Hyperlinked Templates PDF | MMGrid',
    description:
      'Build native 3:4 hyperlinked grid, 5mm dot, isometric & Cornell notebooks for reMarkable 2 and reMarkable Paper Pro. 100% free vector PDF.',
    images: ['/previews/remarkable-2-paper-pro-templates-pdf.png'],
  },
};

const RM_FAQ = [
  {
    q: 'What is the exact PDF page size for reMarkable 2 vs Paper Pro & Paper Pro Move?',
    a: 'reMarkable 2 uses a 10.3-inch 3:4 display (1404 × 1872 px, modeled at 157 × 209 mm), reMarkable Paper Pro uses an 11.8-inch 3:4 color Canvas display (1620 × 2160 px, modeled at 179 × 238 mm), and the compact 7.3-inch Paper Pro Move uses a 954 × 1696 px (92 × 163 mm) screen. Pick reMarkable 2 or Paper Pro at the top of the builder for zero letterbox borders on full-size tablets, or export slim A5 margins for pocket Move notebooks.',
  },
  {
    q: 'Do clickable section tabs work natively on reMarkable OS?',
    a: 'Yes. Tap any right-hand or left-hand section tab—or any row on the Master Index page—with your finger (not the Marker tip) to jump instantly between sections and back to the index.',
  },
  {
    q: 'How do I import the downloaded template PDF onto my reMarkable?',
    a: 'Drag and drop the downloaded PDF into the reMarkable desktop app (macOS/Windows), upload via my.remarkable.com in any browser, or use Import in the reMarkable mobile app. It syncs to your tablet over Wi-Fi in seconds.',
  },
  {
    q: 'Why is this faster than large 500-page Etsy planner PDFs?',
    a: 'Bloated planners often embed raster backgrounds or thousands of redundant link objects that slow down E-Ink page turns. MMGrid outputs pure lightweight vector linework—typically under 150 KB for an entire 66-page hyperlinked notebook.',
  },
  {
    q: 'Does the download include a free customizable notebook cover and index page?',
    a: 'Yes. Page 1 serves as a clean, customizable cover and clickable Master Index page where you can enter your own notebook title and custom tab names before downloading—no separate paid cover pack required.',
  },
  {
    q: 'Can I also grab single-page printable dot or 5 mm grid PDFs?',
    a: 'Yes. If you want individual printable sheets instead of a tabbed multi-section notebook, use our free 5 mm dot grid paper or 5 mm metric grid generator for US Letter and DIN A4.',
  },
];

export default function RemarkableTemplatesPage() {
  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'MMGrid Free reMarkable 2 & Paper Pro Hyperlinked Template Builder',
    applicationCategory: 'ProductivityApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    url: `${SITE_URL}/remarkable-templates`,
    description:
      'Free hyperlinked PDF template generator sized natively for reMarkable 2 and reMarkable Paper Pro with clickable tabs, Master Index, and E-Ink contrast presets.',
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: RM_FAQ.map((f) => ({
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
      { '@type': 'ListItem', position: 2, name: 'reMarkable 2 & Paper Pro Templates', item: `${SITE_URL}/remarkable-templates` },
    ],
  };

  return (
    <>
      <Navbar active="eink-notebook" />
      <main className="flex-1">
        <EinkNotebookStudio
          initialDevice="remarkable2"
          customH1="Free reMarkable 2 & Paper Pro Hyperlinked Templates (PDF)"
          customLead="Build native 3:4 grid, 5 mm dot-grid, Cornell notes, isometric, and lined PDF notebooks sized specifically for reMarkable 2 (10.3″) and reMarkable Paper Pro (11.8″) — with clickable side tabs, custom section titles, and zero E-Ink page-turn lag."
        />

        <section className="mx-auto max-w-[1100px] px-5 pb-16 sm:px-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="grid gap-6 md:grid-cols-[1fr_220px] md:items-start">
              <div>
                <h2 className="text-[22px] font-extrabold tracking-tight text-slate-900">
                  Native 3:4 templates built for reMarkable 2 and Paper Pro
                </h2>
                <p className="mt-2.5 text-[15px] leading-relaxed text-slate-600">
                  Standard A4 and US Letter PDFs have taller proportions than reMarkable&apos;s 3:4 E-Ink screen, leaving
                  wasted white bars along the sides and shrinking your 5 mm grid down to ~4.3 mm. Generating your notebook
                  at the exact 157 × 209 mm (reMarkable 2) or 179 × 238 mm (Paper Pro) physical canvas keeps 5 mm dots and
                  squares true to life and reserves a thumb-friendly gutter for clickable index tabs.
                </p>
              </div>
              <figure className="mx-auto w-full max-w-[220px] rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/previews/remarkable-2-paper-pro-templates-pdf.png"
                  alt="Free reMarkable 2 and Paper Pro hyperlinked 5mm dot grid template PDF preview with clickable side tabs"
                  width={220}
                  height={293}
                  loading="lazy"
                  className="h-auto w-full rounded border border-slate-200 bg-white shadow-xs"
                />
                <figcaption className="mt-2 text-[11.5px] leading-snug text-slate-500">
                  reMarkable 2 &amp; Paper Pro · 3:4 Hyperlinked PDF
                </figcaption>
              </figure>
            </div>

            <div className="mt-6 grid gap-5 md:grid-cols-3">
              <div>
                <h3 className="text-[16px] font-bold text-slate-900">Left-handed &amp; right-handed tabs</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-slate-600">
                  Place section tabs along the right edge or flip them to the left edge so your palm never covers
                  navigation links while writing with the Marker.
                </p>
              </div>
              <div>
                <h3 className="text-[16px] font-bold text-slate-900">Tuned E-Ink contrast</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-slate-600">
                  Faint light-blue web grids vanish on reflective E-Ink screens. Pick Crisp E-Ink Gray or High-Contrast
                  Charcoal so dots and rulings stay visible without overpowering dark ink strokes.
                </p>
              </div>
              <div>
                <h3 className="text-[16px] font-bold text-slate-900">Instant desktop &amp; cloud import</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-slate-600">
                  Works out of the box with standard reMarkable OS — no SSH hacks, custom sleep-screen scripts, or
                  firmware updates that wipe built-in PNG templates.
                </p>
              </div>
            </div>

            <div className="mt-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-[20px] font-extrabold tracking-tight text-slate-900">
                  reMarkable 2 vs Paper Pro PDF Specs &amp; Free Vector vs Etsy Comparison
                </h2>
                <span className="text-[12px] font-medium text-slate-500">Specs verified December 2026</span>
              </div>
              <p className="mt-2 text-[14px] leading-relaxed text-slate-600">
                A free hyperlinked PDF notebook for reMarkable 2 or Paper Pro requires no paid Etsy bundle or SSH
                modification: importing a native 3:4 pure-vector PDF keeps file size near 100 KB, preserves instant page
                turns, and survives every reMarkable OS firmware update.
              </p>
              <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full border-collapse text-left text-[13.5px]">
                  <thead className="bg-slate-50 text-slate-700">
                    <tr>
                      <th className="border-b border-slate-200 px-3.5 py-2.5 font-bold">Attribute</th>
                      <th className="border-b border-slate-200 px-3.5 py-2.5 font-bold">MMGrid Vector PDF (Free)</th>
                      <th className="border-b border-slate-200 px-3.5 py-2.5 font-bold">Typical Paid Etsy Planner</th>
                      <th className="border-b border-slate-200 px-3.5 py-2.5 font-bold">Built-in reMarkable Templates</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-600">
                    <tr>
                      <td className="px-3.5 py-2.5 font-semibold text-slate-900">Typical 66-page file size</td>
                      <td className="px-3.5 py-2.5 font-semibold text-emerald-700">~90–150 KB (pure vector)</td>
                      <td className="px-3.5 py-2.5">30–80 MB (flattened PNGs)</td>
                      <td className="px-3.5 py-2.5">System PNG per page</td>
                    </tr>
                    <tr>
                      <td className="px-3.5 py-2.5 font-semibold text-slate-900">Clickable side tabs &amp; Master Index</td>
                      <td className="px-3.5 py-2.5 font-semibold text-emerald-700">Yes (6–12 custom tabs, left or right)</td>
                      <td className="px-3.5 py-2.5">Fixed tab names (usually right-only)</td>
                      <td className="px-3.5 py-2.5">No hyperlinks between sections</td>
                    </tr>
                    <tr>
                      <td className="px-3.5 py-2.5 font-semibold text-slate-900">Native screen dimensions</td>
                      <td className="px-3.5 py-2.5">157 × 209 mm (rM2, 226 PPI) / 179 × 238 mm (Pro, 229 PPI) / Move 954 × 1696 px ready</td>
                      <td className="px-3.5 py-2.5">Often generic Letter/A4 (side bars)</td>
                      <td className="px-3.5 py-2.5">Native 3:4</td>
                    </tr>
                    <tr>
                      <td className="px-3.5 py-2.5 font-semibold text-slate-900">Cost &amp; license</td>
                      <td className="px-3.5 py-2.5 font-semibold text-emerald-700">$0 · CC0 Public Domain · No login</td>
                      <td className="px-3.5 py-2.5">$8–$20 personal-use only</td>
                      <td className="px-3.5 py-2.5">Included (custom PNGs wiped on OS update)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <h2 className="mt-9 text-[20px] font-extrabold tracking-tight text-slate-900">reMarkable Template FAQ</h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {RM_FAQ.map((f) => (
                <div key={f.q} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                  <h3 className="text-[14.5px] font-bold text-slate-900">{f.q}</h3>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-slate-600">{f.a}</p>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[13.5px] font-semibold">
              <Link href="/kindle-scribe-templates" className="text-blue-600 hover:underline">
                Kindle Scribe templates →
              </Link>
              <Link href="/eink-notebook" className="text-blue-600 hover:underline">
                Supernote &amp; iPad GoodNotes builder →
              </Link>
              <Link href="/goodnotes-templates" className="text-blue-600 hover:underline">
                GoodNotes iPad templates →
              </Link>
              <Link href="/dot-grid-paper" className="text-blue-600 hover:underline">
                Printable 5 mm dot grid PDF →
              </Link>
              <Link href="/cornell-grid-notes" className="text-blue-600 hover:underline">
                Cornell graph paper notes →
              </Link>
              <a href="/sudoku/remarkable" className="text-blue-600 hover:underline">
                Free hyperlinked reMarkable Sudoku PDF →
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
