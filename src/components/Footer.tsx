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
              <li><Link href="/half-inch-graph-paper" className="hover:text-blue-600">1/2 Inch Large Square</Link></li>
              <li><Link href="/one-inch-graph-paper" className="hover:text-blue-600">1 Inch Grid Paper</Link></li>
              <li><Link href="/eighth-inch-graph-paper" className="hover:text-blue-600">1/8 Inch Fine Grid</Link></li>
              <li><Link href="/centimeter-graph-paper" className="hover:text-blue-600">1 cm Centimeter Paper</Link></li>
              <li><Link href="/5mm-graph-paper" className="hover:text-blue-600">5 mm Metric Grid</Link></li>
              <li><Link href="/millimeter-graph-paper" className="hover:text-blue-600">1 mm Millimeter Paper</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-[12px] font-bold tracking-wider text-slate-900 uppercase">Axes &amp; Special Grids</h3>
            <ul className="mt-2.5 space-y-1.5">
              <li><Link href="/coordinate-plane" className="hover:text-blue-600">Coordinate Plane (X &amp; Y Axis)</Link></li>
              <li><Link href="/numbered-grid-paper" className="hover:text-blue-600">Numbered Graph Paper</Link></li>
              <li><Link href="/dot-grid-paper" className="hover:text-blue-600">Dot Grid Paper (5 mm &amp; 1/4&quot;)</Link></li>
              <li><Link href="/isometric-graph-paper" className="hover:text-blue-600">Isometric 3D Graph Paper</Link></li>
              <li><Link href="/engineering-graph-paper" className="hover:text-blue-600">Engineering Graph Paper</Link></li>
              <li><Link href="/polar-graph-paper" className="hover:text-blue-600">Polar Coordinate Paper</Link></li>
              <li><Link href="/hexagonal-graph-paper" className="hover:text-blue-600">Hexagonal &amp; Logarithmic</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-[12px] font-bold tracking-wider text-slate-900 uppercase">Tables, Notes &amp; Crafts</h3>
            <ul className="mt-2.5 space-y-1.5">
              <li><Link href="/weekly-schedule-template" className="hover:text-blue-600">Weekly Schedule Table</Link></li>
              <li><Link href="/habit-tracker-template" className="hover:text-blue-600">31-Day Habit Tracker</Link></li>
              <li><Link href="/accounting-ledger-paper" className="hover:text-blue-600">6-Column Accounting Ledger</Link></li>
              <li><Link href="/sign-in-sheet-template" className="hover:text-blue-600">Sign-In &amp; Roster Table</Link></li>
              <li><Link href="/cornell-grid-notes" className="hover:text-blue-600">Cornell Graph Paper Notes</Link></li>
              <li><Link href="/cross-stitch-graph-paper" className="hover:text-blue-600">Cross Stitch &amp; Knitting</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-[12px] font-bold tracking-wider text-slate-900 uppercase">Studios &amp; Print Accuracy</h3>
            <ul className="mt-2.5 space-y-1.5">
              <li><Link href="/eink-notebook" className="font-semibold text-slate-900 hover:underline">Hyperlinked E-Ink &amp; iPad PDF</Link></li>
              <li><Link href="/teacher-worksheets" className="font-semibold text-blue-600 hover:underline">Teacher Math &amp; Trig Studio</Link></li>
              <li><Link href="/battle-map-poster" className="font-semibold text-emerald-700 hover:underline">D&amp;D Battle Map &amp; Poster Tiling</Link></li>
              <li><Link href="/online-graph-paper" className="font-semibold text-violet-700 hover:underline">Online Graph Paper Board</Link></li>
              <li><Link href="/guides/how-to-print-graph-paper-at-actual-size" className="hover:text-blue-600">100% Actual Size Print Guide</Link></li>
              <li><Link href="/#library" className="hover:text-blue-600">Browse All {STYLES.length} Templates</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-slate-200/80 pt-5 text-[12px] text-slate-400 sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} MMGrid · True physical vector scale · Free for personal, classroom &amp; office printing</span>
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link href="/about" className="hover:text-blue-600">About</Link>
            <Link href="/contact" className="hover:text-blue-600">Contact</Link>
            <Link href="/privacy" className="hover:text-blue-600">Privacy Policy</Link>
            <span>US Letter · A4 · A5 · Tabloid · A3 · Arch C / D (24×36 in) · E-Ink Tablets</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
