import Link from 'next/link';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white py-8 text-[13px] text-slate-500 print:hidden">
      <div className="mx-auto flex max-w-[1240px] flex-col items-start justify-between gap-4 px-5 sm:flex-row sm:items-center sm:px-7">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-semibold text-slate-700">GridPaper</span>
          <span>Free printable graph paper · 31 vector PDF styles</span>
        </div>
        <div className="flex flex-wrap gap-5">
          <Link href="/1-4-inch-graph-paper" className="hover:text-slate-900">1/4 Inch</Link>
          <Link href="/1cm-graph-paper" className="hover:text-slate-900">1 cm</Link>
          <Link href="/isometric-graph-paper" className="hover:text-slate-900">Isometric</Link>
          <Link href="/coordinate-plane" className="hover:text-slate-900">Coordinate Plane</Link>
          <Link href="/guides" className="hover:text-slate-900">Print Guides</Link>
        </div>
      </div>
    </footer>
  );
}
