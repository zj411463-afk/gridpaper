import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { OnlineGraphBoard } from '@/components/OnlineGraphBoard';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Online Graph Paper – Free Interactive Grid Drawing | MMGrid',
  description:
    'Draw directly on free online graph paper in your browser. Click-to-fill cells, snap-to-grid walls & lines, add labels, toggle X/Y axes, and export vector PDF or PNG.',
  alternates: { canonical: '/online-graph-paper' },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Online Graph Paper – Free Interactive Grid Drawing | MMGrid',
    description:
      'Interactive virtual graph paper for floor plans, D&D dungeon maps, city-builder layouts, and math tutoring. Zero sign-up, exports vector PDF & PNG.',
    images: ['/previews/quarter-inch-graph-paper-8.5x11.png'],
  },
};

const ONLINE_FAQ = [
  {
    q: 'How do I draw on graph paper online without installing anything?',
    a: 'Select Fill Cell to click or drag-fill squares, or choose Snap Line to draw crisp straight walls and edges along grid intersections. Everything runs interactively in your browser with zero sign-up.',
  },
  {
    q: 'Can I use this interactive grid plotter for math and X/Y coordinate graphing?',
    a: 'Yes. Toggle X/Y Coordinate Axes in the toolbar to turn the canvas into an online coordinate plane, plot points or polygons, add text labels, and export a clean vector PDF.',
  },
  {
    q: 'Can I fill in graph paper online for room floor plans or D&D maps?',
    a: 'Yes. Switch between fine, standard, or 16 × 12 large grid presets to sketch floor plans, city-builder layouts, pixel art, or tabletop RPG dungeon maps, then download as vector PDF or PNG.',
  },
  {
    q: 'Are exported PDFs from the online graph paper board printable at 100% scale?',
    a: 'Yes. Exported PDFs are true vector files authored with ISO /PrintScaling /None so your grid drawing prints cleanly at full scale.',
  },
  {
    q: 'What can I create with this online graph paper sketch board?',
    a: 'Use the interactive graph with grid lines to sketch pixel art, quilt or cross-stitch blocks, deck and room dimensions, isometric layouts, or labeled math diagrams directly in your browser—with undo/redo and instant PNG or vector PDF export.',
  },
  {
    q: 'Can I clear the canvas or switch to blank printable graph paper PDFs?',
    a: 'Yes. Reset the board or toggle grid presets anytime, or jump to our printable generator for 48 blank square, numbered coordinate plane, dot grid, isometric, and hex templates in 1–50 page PDFs.',
  },
];

export default function OnlineGraphPaperPage() {
  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'MMGrid Online Graph Paper Drawing Board',
    applicationCategory: 'DesignApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    url: `${SITE_URL}/online-graph-paper`,
    description:
      'Free browser-based interactable graph paper drawing board to fill cells, draw on graph grids, plot X/Y coordinates, add labels, and export vector PDF/PNG.',
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: ONLINE_FAQ.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return (
    <>
      <Navbar active="online" />
      <main className="flex-1">
        <div className="mx-auto max-w-[1200px] px-5 pt-7 pb-16 sm:px-7">
          <nav aria-label="Breadcrumb" className="mb-3 text-[13.5px] text-slate-400 print:hidden">
            <Link href="/" className="hover:text-blue-600">
              Home
            </Link>
            {' / '}
            <span className="font-medium text-slate-600">Online Graph Paper</span>
          </nav>

          <div className="mb-6 flex flex-wrap items-end justify-between gap-4 print:hidden">
            <div>
              <h1 className="text-[30px] leading-[1.12] font-extrabold tracking-[-0.03em] text-slate-900 sm:text-[40px]">
                Free <span className="text-blue-600">Online Graph Paper</span> Drawing Board
              </h1>
              <p className="mt-2 max-w-[740px] text-[15.5px] leading-relaxed text-slate-600">
                Sketch room floor plans, D&amp;D dungeon maps, city-builder grids, pixel art, or math diagrams right in
                your browser — no spreadsheets or sign-up required. Export clean vector PDF or PNG in one click.
              </p>
            </div>
            <Link
              href="/#generator"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-[13.5px] font-semibold text-slate-700 hover:border-blue-600 hover:text-blue-600"
            >
              Need blank printable grids? →
            </Link>
          </div>

          <OnlineGraphBoard />

          <section className="mt-10 grid gap-4 sm:grid-cols-3 print:hidden">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-[16px] font-bold text-slate-900">Floor Plans &amp; Game Layouts</h2>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-600">
                Paint rooms with Fill Cell, snap crisp walls between grid intersections with Snap Line, and drop room
                names directly onto cells — much faster than hacking Excel spreadsheets.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-[16px] font-bold text-slate-900">D&amp;D Dungeons &amp; Math Tutoring</h2>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-600">
                Switch to the 16 × 12 large grid for quick tabletop encounter sketching, or toggle X/Y Coordinate Axes
                for live online algebra and geometry walkthroughs.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-[16px] font-bold text-slate-900">Vector PDF &amp; Print Ready</h2>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-600">
                Every drawing exports to a crisp vector PDF (with ISO <code>/PrintScaling /None</code>) or high-res PNG
                100% client-side in your browser with zero watermarks.
              </p>
            </div>
          </section>

          <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 print:hidden">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[19px] font-bold text-slate-900">Online Graph Paper FAQ</h2>
              <div className="flex flex-wrap gap-3 text-[13px] font-semibold">
                <Link href="/coordinate-plane" className="text-blue-600 hover:underline">
                  Printable Coordinate Plane →
                </Link>
                <Link href="/battle-map-poster" className="text-blue-600 hover:underline">
                  D&amp;D Battle Map Posters →
                </Link>
              </div>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {ONLINE_FAQ.map((f) => (
                <div key={f.q} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                  <h3 className="text-[14.5px] font-bold text-slate-900">{f.q}</h3>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-slate-600">{f.a}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
    </>
  );
}
