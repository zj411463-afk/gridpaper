import Link from 'next/link';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white py-8 text-[13px] text-slate-500 print:hidden">
      <div className="mx-auto flex max-w-[1240px] flex-col items-start justify-between gap-4 px-5 sm:flex-row sm:items-center sm:px-7">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-semibold text-slate-700">GridPaper</span>
          <span>Free printable graph paper · Vector PDFs in exact physical units</span>
        </div>
        <div className="flex flex-wrap gap-5">
          <Link href="/quarter-inch-graph-paper" className="hover:text-slate-900">1/4 Inch</Link>
          <Link href="/half-inch-graph-paper" className="hover:text-slate-900">1/2 Inch</Link>
          <Link href="/one-inch-graph-paper" className="hover:text-slate-900">1 Inch</Link>
          <Link href="/centimeter-graph-paper" className="hover:text-slate-900">1 cm</Link>
          <Link href="/coordinate-plane" className="hover:text-slate-900">Coordinate Plane</Link>
          <Link href="/isometric-graph-paper" className="hover:text-slate-900">Isometric</Link>
          <Link href="/dot-grid-paper" className="hover:text-slate-900">Dot Grid</Link>
          <Link href="/guides/how-to-print-graph-paper-at-actual-size" className="hover:text-slate-900">Print Guide</Link>
        </div>
      </div>
    </footer>
  );
}
