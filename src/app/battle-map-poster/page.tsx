import type { Metadata } from 'next';
import Link from 'next/link';
import { BattleMapPosterStudio } from '@/components/BattleMapPosterStudio';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'D&D Battle Map & Multi-Page Poster Tiling PDF | MMGrid',
  description:
    'Print giant 1-inch (28mm) D&D battle maps on home Letter/A4 printers with 2×2, 3×2 & 3×3 poster tiling alignment marks, or export 24×36" Arch D blueprints. Free PDF.',
  alternates: { canonical: '/battle-map-poster' },
  robots: { index: true, follow: true },
};

const MAP_FAQ = [
  {
    q: 'What grid size do D&D and Pathfinder battle maps use?',
    a: 'Standard tabletop battle maps use 1-inch squares (25.4 mm), which fit 25–28 mm miniatures. Choose the 1-inch square or 1-inch hex preset; use the 1/2-inch dungeon grid when you want a larger area on fewer sheets.',
  },
  {
    q: 'How do I print a big battle map on a normal home printer?',
    a: 'Pick a 2×2 (4 sheets), 3×2 (6 sheets), or 3×3 (9 sheets) poster layout. The map is split across Letter or A4 pages with corner crosshairs, so you trim along the border and tape the sheets together into one continuous grid.',
  },
  {
    q: 'Will the squares stay exactly 1 inch after tiling?',
    a: 'Yes, as long as you print at 100% / Actual Size. Each tile is drawn in exact physical units, so squares line up across sheet edges instead of drifting.',
  },
  {
    q: 'Can I get a single large print from a print shop?',
    a: 'Yes. Export a single-sheet 24×36 inch Arch D or 18×24 inch Arch C PDF, or an 11×17 inch tabloid sheet, and take it to any copy shop that prints engineering or blueprint sizes.',
  },
  {
    q: 'Do you support numbered hex crawl maps?',
    a: 'Yes. The 1-inch hex preset can print numbered hex coordinates (0101, 0102, …) for wilderness hex crawls and sandbox campaigns.',
  },
];

export default function BattleMapPosterPage() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: MAP_FAQ.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return (
    <>
      <Navbar active="battle-map-poster" />
      <main className="flex-1">
        <BattleMapPosterStudio />

        <section className="mx-auto max-w-[1100px] px-5 pb-16 sm:px-7 print:hidden">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <h2 className="text-[22px] font-extrabold tracking-tight text-slate-900">
              Printable battle maps that line up across every sheet
            </h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-slate-600">
              A single Letter page only holds about 8 × 10 one-inch squares — too small for most encounters. This tool
              tiles one continuous grid across several pages with alignment marks, so you can build a table-sized map
              with a home printer and tape, or send one large sheet to a print shop.
            </p>

            <div className="mt-6 grid gap-5 md:grid-cols-3">
              <div>
                <h3 className="text-[16px] font-bold text-slate-900">Square &amp; hex grids</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-slate-600">
                  1-inch square grids for 5e and Pathfinder combat, 1-inch hex grids for overland travel, a 1/2-inch
                  dungeon grid, and an isometric grid for 3D terrain sketches.
                </p>
              </div>
              <div>
                <h3 className="text-[16px] font-bold text-slate-900">Home-printer posters</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-slate-600">
                  2×2, 3×2, and 3×3 layouts on Letter or A4 with corner crosshairs and a trim border — roughly 15×20 in
                  up to 23×30 in once assembled.
                </p>
              </div>
              <div>
                <h3 className="text-[16px] font-bold text-slate-900">Print-shop sizes</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-slate-600">
                  Single-sheet 24×36&quot; Arch D, 18×24&quot; Arch C, and 11×17&quot; tabloid PDFs for blueprint and
                  wide-format printers.
                </p>
              </div>
            </div>

            <h2 className="mt-9 text-[20px] font-extrabold tracking-tight text-slate-900">
              How to assemble a tiled battle map
            </h2>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[14.5px] leading-relaxed text-slate-600">
              <li>Choose a grid preset and a poster layout, then download the multi-page PDF.</li>
              <li>
                Print every page at <strong>100% / Actual Size</strong> — never &ldquo;Fit to page&rdquo;.
              </li>
              <li>Trim each sheet along the dashed border.</li>
              <li>Line up the corner crosshairs and tape the sheets together from the back.</li>
            </ol>

            <h2 className="mt-9 text-[20px] font-extrabold tracking-tight text-slate-900">Battle map FAQ</h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {MAP_FAQ.map((f) => (
                <div key={f.q} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                  <h3 className="text-[14.5px] font-bold text-slate-900">{f.q}</h3>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-slate-600">{f.a}</p>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[13.5px] font-semibold">
              <Link href="/one-inch-graph-paper" className="text-blue-600 hover:underline">
                1 inch graph paper →
              </Link>
              <Link href="/hexagonal-graph-paper" className="text-blue-600 hover:underline">
                Hexagonal graph paper →
              </Link>
              <Link href="/isometric-graph-paper" className="text-blue-600 hover:underline">
                Isometric graph paper →
              </Link>
              <Link href="/online-graph-paper" className="text-blue-600 hover:underline">
                Sketch a map online →
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
    </>
  );
}
