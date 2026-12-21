import Link from 'next/link';
import { STYLES } from '@/lib/grid';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-50/60 pt-10 pb-24 text-[13px] text-slate-600 md:pb-10 print:hidden">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-7">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2 text-[16px] font-extrabold tracking-tight text-slate-900">
              <span className="grid h-6 w-6 place-items-center rounded-[6px] bg-blue-600">
                <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="#fff" strokeWidth="1.7" aria-hidden="true">
                  <path d="M1 5.5h14M1 10.5h14M5.5 1v14M10.5 1v14" />
                </svg>
              </span>
              MMGrid
            </Link>
            <p className="mt-2.5 text-[12.5px] leading-relaxed text-slate-500">
              {STYLES.length} free printable graph paper, coordinate plane, and table PDF templates generated in exact physical vector units (72 pt/in).
            </p>
            <div className="mt-4">
              <a
                href="https://fazier.com/launches/mmgrid.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block opacity-90 transition-opacity hover:opacity-100"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://fazier.com/api/v1//public/badges/launch_badges.svg?badge_type=featured&theme=light"
                  width={250}
                  alt="Fazier badge"
                  className="h-auto w-[180px] max-w-full"
                />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-[12px] font-bold tracking-wider text-slate-900 uppercase">Square &amp; Metric Sizes</h3>
            <ul className="mt-2.5 space-y-1.5">
              <li><Link href="/quarter-inch-graph-paper" className="hover:text-blue-600">1/4 Inch Graph Paper (4×4)</Link></li>
              <li><Link href="/full-page-graph-paper" className="hover:text-blue-600">Full Page Graph Paper (No Margins)</Link></li>
              <li><Link href="/half-inch-graph-paper" className="hover:text-blue-600">1/2 Inch Large Square</Link></li>
              <li><Link href="/one-inch-graph-paper" className="hover:text-blue-600">1 Inch Grid Paper</Link></li>
              <li><Link href="/eighth-inch-graph-paper" className="hover:text-blue-600">1/8 Inch Fine Grid</Link></li>
              <li><Link href="/centimeter-graph-paper" className="hover:text-blue-600">1 cm Centimeter Paper</Link></li>
              <li><Link href="/5mm-graph-paper" className="hover:text-blue-600">5 mm Metric Grid</Link></li>
              <li><Link href="/2mm-graph-paper" className="hover:text-blue-600">2 mm Metric Paper (A4)</Link></li>
              <li><Link href="/millimeter-graph-paper" className="hover:text-blue-600">1 mm Millimeter Paper</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-[12px] font-bold tracking-wider text-slate-900 uppercase">Axes &amp; Special Grids</h3>
            <ul className="mt-2.5 space-y-1.5">
              <li><Link href="/coordinate-plane" className="hover:text-blue-600">Coordinate Plane (X &amp; Y Axis)</Link></li>
              <li><Link href="/trig-graph-paper" className="hover:text-blue-600">Trig Graph Paper (-2π to 2π)</Link></li>
              <li><Link href="/unit-circle-worksheet" className="hover:text-blue-600">Blank Unit Circle Worksheet</Link></li>
              <li><Link href="/low-vision-graph-paper" className="hover:text-blue-600">Low Vision Bold-Line Grid</Link></li>
              <li><Link href="/dot-grid-paper" className="hover:text-blue-600">Dot Grid Paper (5 mm &amp; 1/4&quot;)</Link></li>
              <li><Link href="/isometric-graph-paper" className="hover:text-blue-600">Isometric 3D Graph Paper</Link></li>
              <li><Link href="/engineering-graph-paper" className="hover:text-blue-600">Engineering Graph Paper</Link></li>
              <li><Link href="/polar-graph-paper" className="hover:text-blue-600">Polar Coordinate Paper</Link></li>
              <li><Link href="/hexagonal-graph-paper" className="hover:text-blue-600">Hexagonal Graph Paper</Link></li>
              <li><Link href="/logarithmic-graph-paper" className="hover:text-blue-600">Semi-Log &amp; Log-Log Paper</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-[12px] font-bold tracking-wider text-slate-900 uppercase">Notes &amp; Print Guides</h3>
            <ul className="mt-2.5 space-y-1.5">
              <li><Link href="/cornell-grid-notes" className="hover:text-blue-600">Cornell Graph Paper Notes</Link></li>
              <li><Link href="/guides" className="hover:text-blue-600">All Printing &amp; Grid Guides</Link></li>
              <li><Link href="/guides/how-to-print-graph-paper-at-actual-size" className="hover:text-blue-600">100% Actual Size Print Guide</Link></li>
              <li><Link href="/guides/graph-paper-sizes-explained" className="hover:text-blue-600">Graph Paper Sizes Explained</Link></li>
              <li><Link href="/guides/what-is-isometric-graph-paper-used-for" className="hover:text-blue-600">Isometric 3D Drawing Guide</Link></li>
              <li><Link href="/guides/coordinate-plane-worksheets-for-teachers" className="hover:text-blue-600">Teacher Coordinate Guide</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-[12px] font-bold tracking-wider text-slate-900 uppercase">Studios &amp; E-Ink Tablets</h3>
            <ul className="mt-2.5 space-y-1.5">
              <li><Link href="/eink-notebook" className="font-semibold text-slate-900 hover:underline">Hyperlinked E-Ink &amp; iPad PDF</Link></li>
              <li><Link href="/remarkable-templates" className="hover:text-blue-600">reMarkable 2 &amp; Paper Pro PDF</Link></li>
              <li><Link href="/kindle-scribe-templates" className="hover:text-blue-600">Kindle Scribe Hyperlinked PDF</Link></li>
              <li><Link href="/goodnotes-templates" className="hover:text-blue-600">GoodNotes &amp; iPad Notebook PDF</Link></li>
              <li><Link href="/teacher-worksheets" className="font-semibold text-blue-600 hover:underline">Teacher Math &amp; Trig Studio</Link></li>
              <li><Link href="/multiplication-chart" className="font-semibold text-amber-700 hover:underline">Multiplication Chart (0–20 PDF)</Link></li>
              <li><Link href="/printable-ruler" className="hover:text-blue-600">1:1 Printable Ruler &amp; Protractor</Link></li>
              <li><Link href="/hundreds-chart" className="hover:text-blue-600">Hundreds Chart (1–100 &amp; 1–120)</Link></li>
              <li><Link href="/number-line" className="hover:text-blue-600">Number Line Strips (Integers &amp; Fractions)</Link></li>
              <li><Link href="/fraction-strips" className="hover:text-blue-600">Fraction Strips &amp; Fraction Wall</Link></li>
              <li><Link href="/battle-map-poster" className="font-semibold text-emerald-700 hover:underline">D&amp;D Battle Map &amp; Poster Tiling</Link></li>
              <li><Link href="/online-graph-paper" className="font-semibold text-violet-700 hover:underline">Online Graph Paper Board</Link></li>
              <li><a href="/sudoku" className="font-semibold text-blue-600 hover:underline">Printable &amp; E-Ink Sudoku Studio</a></li>
              <li><a href="/sudoku/eink" className="hover:text-blue-600">Hyperlinked E-Ink Sudoku PDF</a></li>
              <li><a href="/sudoku/teacher-worksheets" className="hover:text-blue-600">Anti-Cheat Teacher Sudoku Packs</a></li>
              <li><Link href="/#library" className="hover:text-blue-600">Browse All {STYLES.length} Templates</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-slate-200/80 pt-5 text-[12px] text-slate-400 sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} MMGrid · True physical vector scale · CC0 1.0 Public Domain (Free personal, classroom &amp; commercial use)</span>
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link href="/de/kariertes-papier" className="hover:text-blue-600">Deutsch (A4)</Link>
            <Link href="/es/papel-cuadriculado" className="hover:text-blue-600">Español (A4)</Link>
            <Link href="/fr/papier-millimetre" className="hover:text-blue-600">Français (A4)</Link>
            <Link href="/incompetech-alternative" className="hover:text-blue-600">Compare</Link>
            <Link href="/about#embed" className="hover:text-blue-600">Embed</Link>
            <Link href="/about" className="hover:text-blue-600">About</Link>
            <Link href="/contact" className="hover:text-blue-600">Contact</Link>
            <Link href="/privacy" className="hover:text-blue-600">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-blue-600">Terms of Use</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
