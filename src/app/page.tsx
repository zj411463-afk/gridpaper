import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { GeneratorApp } from '@/components/GeneratorApp';
import { Navbar } from '@/components/Navbar';
import { getAllPresetPages } from '@/lib/grid';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  robots: { index: true, follow: true },
  openGraph: {
    images: ['/previews/quarter-inch-graph-paper.png'],
  },
};

const AUDIENCE = [
  { icon: '🎓', title: 'Students & Teachers', desc: 'Coordinate planes, quad-ruled math grids, multi-plane quizzes, and Cornell notes.' },
  { icon: '📐', title: 'Engineers & Scientists', desc: 'Engineering pads, polar coordinates, semi-log, and log-log laboratory sheets.' },
  { icon: '🎨', title: 'Artists & Designers', desc: 'Isometric, 1-point perspective, hexagon, triangle, and 16:9 storyboard frames.' },
  { icon: '🧶', title: 'Crafters & Makers', desc: '5:4 knitting stitch grids, cross stitch center-mark charts, pixel art, and beadwork.' },
  { icon: '🗓️', title: 'Planners & Writers', desc: 'Accounting ledgers, checklists, monthly calendars, music staves, and calligraphy.' },
];

const HOME_FAQ = [
  {
    q: 'What is the difference between graph paper and grid paper?',
    a: 'Graph paper and grid paper usually refer to the same square quad-ruled sheets. Use 1/4 inch (small squares) for algebra and plotting, 1/2 inch or 1 inch (large squares) for elementary math and RPG maps, or 1 cm / 5 mm for metric work.',
  },
  {
    q: 'Are these blank 8.5 × 11 printable graph paper PDFs really free?',
    a: 'Yes. Every blank full-page PDF template on GridPaper is 100% free to download and print for homework, classroom handouts, crafts, and personal projects with no sign-up.',
  },
  {
    q: 'How do I print graph paper PDFs at exact actual size?',
    a: 'Choose 100% or Actual Size in your printer dialog and turn off Fit to Page. You can also toggle our 50 mm / 1 in calibration ruler bar to verify true physical measurements with a ruler.',
  },
  {
    q: 'Can I download prebuilt graph paper PDFs without customizing?',
    a: 'Yes. Click Letter 1/4" or A4 1 cm right below the preview, or open any dedicated size page above for direct static PDF links.',
  },
];

export default function HomePage() {
  const p0Pages = getAllPresetPages().filter((p) => p.tier === 'P0');
  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'GridPaper — Free Printable Graph Paper & Grid Paper PDFs',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    description:
      'Download free printable graph paper & grid paper PDFs in 8.5×11 Letter and A4, or customize 31 grid templates in exact physical units.',
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: HOME_FAQ.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return (
    <>
      <Navbar active="all" />
      <main className="flex-1">
        <GeneratorApp />

        {/* Core P0 Templates & Direct Static Downloads */}
        <section className="mx-auto max-w-[1240px] px-5 pt-6 pb-4 sm:px-7 print:hidden">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[16px] font-bold text-slate-900">Most Popular Printable Graph Paper Templates</h2>
              <Link
                href="/guides/how-to-print-graph-paper-at-actual-size"
                className="text-[13.5px] font-semibold text-blue-600 hover:underline"
              >
                How to print at 100% actual size →
              </Link>
            </div>
            <div className="mt-3.5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {p0Pages.map((p) => (
                <Link
                  key={p.slug}
                  href={`/${p.slug}`}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 transition hover:border-blue-600 hover:shadow-xs"
                >
                  {p.previewImage ? (
                    <img
                      src={p.previewImage}
                      alt={p.previewAlt ?? `${p.breadcrumb} preview`}
                      width={42}
                      height={54}
                      className="rounded border border-slate-200 bg-white object-cover"
                    />
                  ) : null}
                  <div className="min-w-0">
                    <span className="block truncate text-[14px] font-bold text-slate-900">{p.breadcrumb}</span>
                    <span className="block truncate text-[12px] text-slate-500">{p.gridLabel}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Audience Grid */}
        <section className="mx-auto max-w-[1240px] px-5 pt-6 pb-6 sm:px-7 print:hidden">
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
            {AUDIENCE.map((item) => (
              <div key={item.title} className="rounded-[14px] border border-slate-200 bg-slate-50 p-5">
                <span className="text-[22px]" aria-hidden="true">
                  {item.icon}
                </span>
                <h3 className="mt-2.5 text-[15px] font-bold text-slate-900">{item.title}</h3>
                <p className="mt-1 text-[13px] leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Quick Size Guide & Homepage FAQ */}
        <section className="mx-auto max-w-[1240px] px-5 pt-4 pb-16 sm:px-7 print:hidden">
          <div className="grid gap-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:grid-cols-[1.25fr_1fr]">
            <div>
              <h2 className="text-[22px] font-extrabold tracking-tight text-slate-900">
                Blank Grid &amp; Graph Paper Sizes (8.5 × 11 Letter &amp; A4)
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-slate-600">
                Need a full-page blank graph paper template ready to print? All GridPaper PDFs are authored in real
                physical points (72 pt/in) with clean 0.5-inch (Letter) or 10 mm (A4) margins so grids never stretch or
                clip at the edges.
              </p>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full border-collapse text-left text-[13.5px]">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-4 font-semibold">Grid Size</th>
                      <th className="py-2 pr-4 font-semibold">Exact Metric</th>
                      <th className="py-2 pr-4 font-semibold">8.5 × 11 Letter</th>
                      <th className="py-2 font-semibold">Best For</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    <tr>
                      <td className="py-2 pr-4 font-semibold">
                        <Link href="/quarter-inch-graph-paper" className="text-blue-600 hover:underline">
                          1/4 Inch (4×4)
                        </Link>
                      </td>
                      <td className="py-2 pr-4">6.35 mm</td>
                      <td className="py-2 pr-4">30 × 40 squares</td>
                      <td className="py-2">Algebra, geometry, general plotting</td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-4 font-semibold">
                        <Link href="/half-inch-graph-paper" className="text-blue-600 hover:underline">
                          1/2 Inch (Large)
                        </Link>
                      </td>
                      <td className="py-2 pr-4">12.7 mm</td>
                      <td className="py-2 pr-4">15 × 20 squares</td>
                      <td className="py-2">Elementary math, large square grids</td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-4 font-semibold">
                        <Link href="/one-inch-graph-paper" className="text-blue-600 hover:underline">
                          1 Inch (Extra Large)
                        </Link>
                      </td>
                      <td className="py-2 pr-4">25.4 mm</td>
                      <td className="py-2 pr-4">7 × 10 squares</td>
                      <td className="py-2">RPG battle maps, counting tiles</td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-4 font-semibold">
                        <Link href="/centimeter-graph-paper" className="text-blue-600 hover:underline">
                          1 cm Metric
                        </Link>
                      </td>
                      <td className="py-2 pr-4">10.0 mm</td>
                      <td className="py-2 pr-4">19 × 25 (A4: 19×27)</td>
                      <td className="py-2">Area &amp; perimeter, metric science</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h2 className="text-[22px] font-extrabold tracking-tight text-slate-900">Frequently Asked Questions</h2>
              <div className="mt-3 space-y-2.5">
                {HOME_FAQ.map((item, idx) => (
                  <details
                    key={item.q}
                    open={idx === 0}
                    className="group rounded-xl border border-slate-200 bg-white px-4 py-3.5 open:bg-slate-50"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between text-[14.5px] font-semibold text-slate-900">
                      {item.q}
                      <span className="ml-3 text-lg text-slate-400 group-open:hidden">+</span>
                      <span className="ml-3 hidden text-lg text-slate-400 group-open:inline">–</span>
                    </summary>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-slate-600">{item.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
    </>
  );
}
