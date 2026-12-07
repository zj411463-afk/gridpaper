import Link from 'next/link';

export function Navbar({ active }: { active?: string }) {
  const navItems = [
    { label: 'All Styles', href: '/#library', key: 'all' },
    { label: '1/4 Inch', href: '/quarter-inch-graph-paper', key: 'quarter-inch-graph-paper' },
    { label: '1 cm', href: '/centimeter-graph-paper', key: 'centimeter-graph-paper' },
    { label: 'Isometric', href: '/isometric-graph-paper', key: 'isometric-graph-paper' },
    { label: 'Coordinate Plane', href: '/coordinate-plane', key: 'coordinate-plane' },
    { label: 'Dot Grid', href: '/dot-grid-paper', key: 'dot-grid-paper' },
    { label: 'Print Guide', href: '/guides/how-to-print-graph-paper-at-actual-size', key: 'guides' },
  ];

  return (
    <nav className="sticky top-0 z-20 border-b border-slate-200 bg-white/88 backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-6 px-5 sm:px-7">
        <Link href="/" className="flex items-center gap-2.5 text-[19px] font-extrabold tracking-tight text-slate-900">
          <span className="grid h-7 w-7 place-items-center rounded-[7px] bg-blue-600 shadow-xs">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#fff" strokeWidth="1.6">
              <path d="M1 5.5h14M1 10.5h14M5.5 1v14M10.5 1v14" />
            </svg>
          </span>
          GridPaper
        </Link>

        <div className="hidden items-center gap-5 text-[14.5px] font-medium text-slate-600 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className={`transition-colors hover:text-slate-900 ${
                active === item.key ? 'font-semibold text-blue-600' : ''
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <Link
          href="/#generator"
          className="ml-auto inline-flex items-center justify-center rounded-[10px] bg-blue-600 px-4 py-2 text-[14px] font-semibold text-white shadow-xs transition hover:bg-blue-700"
        >
          Open Generator
        </Link>
      </div>
    </nav>
  );
}
