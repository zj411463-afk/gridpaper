import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { GeneratorApp } from '@/components/GeneratorApp';
import { Navbar } from '@/components/Navbar';
import { STYLES, getAllPresetPages } from '@/lib/grid';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  robots: { index: true, follow: true },
  openGraph: {
    images: ['/previews/quarter-inch-graph-paper-8.5x11.png'],
  },
};

const AUDIENCE = [
  {
    icon: '🎓',
    title: 'Students & Teachers',
    desc: '4-quadrant X/Y coordinate planes, numbered grids, 6-up quizzes, and Cornell graph paper notes.',
  },
  {
    icon: '📐',
    title: 'Engineers & Scientists',
    desc: '1 mm millimeter plots, 5-square engineering pads, polar rings, semi-log, and log-log lab sheets.',
  },
  {
    icon: '🎨',
    title: 'Artists & Designers',
    desc: 'Isometric 3D triangles, 1-point & 2-point perspective, 12-column UI wireframes, and 16:9 storyboards.',
  },
  {
    icon: '🧶',
    title: 'Crafters & Makers',
    desc: '5:4 knitting stitch charts, 10×10 cross-stitch center grids, HST quilt blocks, and 8×8 pixel art.',
  },
  {
    icon: '🗓️',
    title: 'Planners & Tables',
    desc: 'Weekly hourly schedules, 31-day habit trackers, 8-week Gantt timelines, sign-in sheets, and ledgers.',
  },
];

const HOME_FAQ = [
  {
    q: 'What is the difference between graph paper and grid paper?',
    a: 'Graph paper and grid paper refer to the same quad-ruled square sheets. Choose 1/4 inch or 1/8 inch (small square) for algebra and technical drawing, 1/2 inch or 1 inch (large square) for elementary math and RPG maps, or 1 cm / 5 mm / 1 mm for metric work.',
  },
  {
    q: 'How do I print full-page graph paper on 8.5 × 11 Letter?',
    a: 'Click "1/4\\" Full Page" above the generator or switch Page Margins to "Full Page" (3 mm border) to expand a 1/4-inch Letter grid from 30 × 40 squares to 33 × 43 squares, or download the prebuilt Full-Page 1/4" PDF directly.',
  },
  {
    q: 'Do you have graph paper with X and Y axis or with numbers?',
    a: 'Yes. Open our Coordinate Plane template for numbered or blank 4-quadrant X & Y axes, 1st-quadrant positive axes, and 6-per-page quizzes — or pick Numbered Grid for numbered rows and columns along the page border.',
  },
  {
    q: 'How do I print graph paper PDFs at exact 100% actual size?',
    a: 'Select 100% or Actual Size in your printer dialog and disable Fit to Page. You can also check "50 mm / 1 in ruler check" to print a physical verification scale bar at the bottom margin.',
  },
  {
    q: 'Are all blank graph paper and table PDFs completely free?',
    a: 'Yes. Every blank grid, coordinate plane, and printable table PDF on MMGrid is 100% free for personal, classroom, and office use with no sign-up or watermark.',
  },
];

export default function HomePage() {
  const p0Pages = getAllPresetPages().filter((p) => p.tier === 'P0');
  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'MMGrid — Free Printable Graph Paper & Grid Paper PDFs',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    description: `Download free printable graph paper & grid paper PDFs in 8.5×11 Letter and A4, or customize ${STYLES.length} grid and table templates in exact physical units.`,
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

        {/* Dedicated Specialty Workflows Section: Classrooms, D&D Battle Maps & Online Board */}
        <section className="mx-auto max-w-[1240px] px-5 pt-6 pb-2 sm:px-7 print:hidden">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <span className="inline-block rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-blue-700 uppercase">
                  Pro Workflows · 100% Free
                </span>
                <h2 className="mt-1.5 text-[18px] font-extrabold tracking-tight text-slate-900">
                  Specialty Hubs: Classrooms, D&amp;D Poster Maps &amp; Online Board
                </h2>
              </div>
              <p className="text-[13px] text-slate-500">
                1-click presets for teachers, tabletop RPG DMs, digital tablets, and instant browser drawing.
              </p>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {/* Card 1: Classroom Math & Trig */}
              <div className="flex flex-col rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-100 text-[16px]" aria-hidden="true">
                    🎓
                  </span>
                  <div>
                    <h3 className="text-[14.5px] font-bold text-slate-900">Classroom Math &amp; Trig</h3>
                    <p className="text-[12px] text-slate-500">Name/Date headers · -20 to 20 · -2π to 2π</p>
                  </div>
                </div>
                <p className="mt-2.5 text-[12.5px] leading-relaxed text-slate-600">
                  Ready-to-photocopy coordinate planes with Name / Date / Period headers, full -20 to 20 algebra grids, and labeled π/2 trigonometric axes.
                </p>
                <div className="mt-3.5 flex flex-col gap-1.5 text-[12.5px] font-semibold">
                  <a
                    href="/?style=coord20&size=5&paper=letter&header=1#generator"
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-800 transition hover:border-blue-600 hover:text-blue-700"
                  >
                    <span>-20 to 20 Plane + Name/Date</span>
                    <span className="text-blue-600">→</span>
                  </a>
                  <a
                    href="/?style=coordtrig&size=6.35&paper=letter&header=1#generator"
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-800 transition hover:border-blue-600 hover:text-blue-700"
                  >
                    <span>Trig -2π to 2π Axes (π/2 Ticks)</span>
                    <span className="text-blue-600">→</span>
                  </a>
                  <a
                    href="/pdfs/coordinate-plane-teacher-pack-letter.pdf"
                    download
                    className="flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50/70 px-3 py-2 text-blue-700 transition hover:bg-blue-100"
                  >
                    <span>Download 10-Page Teacher Pack PDF</span>
                    <span>↓</span>
                  </a>
                </div>
              </div>

              {/* Card 2: D&D Battle Maps & Poster Tiling */}
              <div className="flex flex-col rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-100 text-[16px]" aria-hidden="true">
                    🗺️
                  </span>
                  <div>
                    <h3 className="text-[14.5px] font-bold text-slate-900">D&amp;D Battle Maps &amp; Poster Tiling</h3>
                    <p className="text-[12px] text-slate-500">Multi-page tiled PDFs · 24×36&quot; Arch D</p>
                  </div>
                </div>
                <p className="mt-2.5 text-[12.5px] leading-relaxed text-slate-600">
                  Print true 1-inch (28 mm miniature) tabletop maps on home Letter/A4 printers with corner trim &amp; alignment crosshairs, or export 24×36&quot; blueprints.
                </p>
                <div className="mt-3.5 flex flex-col gap-1.5 text-[12.5px] font-semibold">
                  <a
                    href="/?style=square&size=25.4&paper=letter&poster=2x2#generator"
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-800 transition hover:border-emerald-600 hover:text-emerald-700"
                  >
                    <span>2×2 Tiled 1&quot; Map (4 Letter Sheets)</span>
                    <span className="text-emerald-600">→</span>
                  </a>
                  <a
                    href="/?style=square&size=25.4&paper=letter&poster=3x2#generator"
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-800 transition hover:border-emerald-600 hover:text-emerald-700"
                  >
                    <span>3×2 Giant Battle Map (6 Sheets)</span>
                    <span className="text-emerald-600">→</span>
                  </a>
                  <a
                    href="/?style=square&size=25.4&paper=archd#generator"
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-800 transition hover:border-emerald-600 hover:text-emerald-700"
                  >
                    <span>24×36&quot; Arch D Print-Shop Blueprint</span>
                    <span className="text-emerald-600">→</span>
                  </a>
                </div>
              </div>

              {/* Card 3: Online Drawing Board & Digital E-Ink */}
              <div className="flex flex-col rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-violet-100 text-[16px]" aria-hidden="true">
                    ✏️
                  </span>
                  <div>
                    <h3 className="text-[14.5px] font-bold text-slate-900">Online Board &amp; E-Ink Tablets</h3>
                    <p className="text-[12px] text-slate-500">Draw in browser · reMarkable · 2-Up A5</p>
                  </div>
                </div>
                <p className="mt-2.5 text-[12.5px] leading-relaxed text-slate-600">
                  Color cells, snap straight lines, and add text labels directly in your browser—or export crisp high-contrast templates for E-Ink &amp; A5 notebooks.
                </p>
                <div className="mt-3.5 flex flex-col gap-1.5 text-[12.5px] font-semibold">
                  <Link
                    href="/online-graph-paper"
                    className="flex items-center justify-between rounded-lg border border-violet-200 bg-violet-600 px-3 py-2 text-white transition hover:bg-violet-700"
                  >
                    <span>Open Online Graph Paper Board</span>
                    <span>→</span>
                  </Link>
                  <a
                    href="/?style=dot&size=5&paper=a4&twoup=1#generator"
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-800 transition hover:border-violet-600 hover:text-violet-700"
                  >
                    <span>2-Up A5 BuJo Cut-Sheet (A4)</span>
                    <span className="text-violet-600">→</span>
                  </a>
                  <a
                    href="/?style=dot&size=3&paper=remarkable&color=%231E293B#generator"
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-800 transition hover:border-violet-600 hover:text-violet-700"
                  >
                    <span>reMarkable 3 mm E-Ink Dot Grid</span>
                    <span className="text-violet-600">→</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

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
                      loading="lazy"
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

        {/* Quick Size Comparison Table & Homepage FAQ */}
        <section className="mx-auto max-w-[1240px] px-5 pt-4 pb-16 sm:px-7 print:hidden">
          <div className="grid gap-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:grid-cols-[1.3fr_1fr]">
            <div>
              <h2 className="text-[22px] font-extrabold tracking-tight text-slate-900">
                Graph Paper Size Comparison (8.5 × 11 Letter &amp; A4)
              </h2>
              <p className="mt-2.5 text-[14.5px] leading-relaxed text-slate-600">
                Every MMGrid PDF is authored in exact physical points (1 in = 72 pt = 25.4 mm). Choose standard
                binder margins (0.5 in / 10 mm) or switch to <strong>Full Page</strong> (3 mm border) for maximum
                edge-to-edge squares without stretching.
              </p>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-3 font-semibold">Template Size</th>
                      <th className="py-2 pr-3 font-semibold">Metric</th>
                      <th className="py-2 pr-3 font-semibold">8.5 × 11 Letter</th>
                      <th className="py-2 font-semibold">Primary Use</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    <tr>
                      <td className="py-2 pr-3 font-semibold">
                        <Link href="/quarter-inch-graph-paper" className="text-blue-600 hover:underline">
                          1/4 Inch (4×4 Standard)
                        </Link>
                      </td>
                      <td className="py-2 pr-3">6.35 mm</td>
                      <td className="py-2 pr-3">30 × 40 (Full: 33×43)</td>
                      <td className="py-2">Algebra, geometry, daily plotting</td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-3 font-semibold">
                        <Link href="/half-inch-graph-paper" className="text-blue-600 hover:underline">
                          1/2 Inch (Large Square)
                        </Link>
                      </td>
                      <td className="py-2 pr-3">12.7 mm</td>
                      <td className="py-2 pr-3">15 × 20 squares</td>
                      <td className="py-2">Elementary math, large digit grids</td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-3 font-semibold">
                        <Link href="/one-inch-graph-paper" className="text-blue-600 hover:underline">
                          1 Inch (Extra Large)
                        </Link>
                      </td>
                      <td className="py-2 pr-3">25.4 mm</td>
                      <td className="py-2 pr-3">7 × 10 squares</td>
                      <td className="py-2">28mm RPG battle maps, counting mats</td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-3 font-semibold">
                        <Link href="/eighth-inch-graph-paper" className="text-blue-600 hover:underline">
                          1/8 Inch (Small Square)
                        </Link>
                      </td>
                      <td className="py-2 pr-3">3.175 mm</td>
                      <td className="py-2 pr-3">60 × 80 squares</td>
                      <td className="py-2">Detailed architectural &amp; CAD sketches</td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-3 font-semibold">
                        <Link href="/centimeter-graph-paper" className="text-blue-600 hover:underline">
                          1 cm Centimeter
                        </Link>
                      </td>
                      <td className="py-2 pr-3">10.0 mm</td>
                      <td className="py-2 pr-3">19 × 25 (A4: 19×27)</td>
                      <td className="py-2">1 cm² area, perimeter, metric labs</td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-3 font-semibold">
                        <Link href="/5mm-graph-paper" className="text-blue-600 hover:underline">
                          5 mm &amp; 1 mm Metric
                        </Link>
                      </td>
                      <td className="py-2 pr-3">5.0 / 1.0 mm</td>
                      <td className="py-2 pr-3">A4: 38 × 55 (5 mm)</td>
                      <td className="py-2">Engineering pads, scientific plots</td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-3 font-semibold">
                        <Link href="/coordinate-plane" className="text-blue-600 hover:underline">
                          Coordinate &amp; Numbered
                        </Link>
                      </td>
                      <td className="py-2 pr-3">6.35 mm</td>
                      <td className="py-2 pr-3">4-Quad, 1st-Quad, 6-Up</td>
                      <td className="py-2">X &amp; Y axis graphing, numbered grids</td>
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
