import Link from 'next/link';

export function Navbar({ active }: { active?: string }) {
  const navItems: Array<{ label: string; href: string; key: string; native?: boolean }> = [
    { label: 'All Styles', href: '/#library', key: 'all' },
    { label: '1/4"', href: '/quarter-inch-graph-paper', key: 'quarter-inch-graph-paper' },
    { label: '1 cm', href: '/centimeter-graph-paper', key: 'centimeter-graph-paper' },
    { label: 'Coordinate', href: '/coordinate-plane', key: 'coordinate-plane' },
    { label: 'Isometric', href: '/isometric-graph-paper', key: 'isometric-graph-paper' },
    { label: 'E-Ink PDF', href: '/eink-notebook', key: 'eink-notebook' },
    { label: 'Teachers', href: '/teacher-worksheets', key: 'teacher-worksheets' },
    { label: 'D&D Poster', href: '/battle-map-poster', key: 'battle-map-poster' },
    { label: 'Online Board', href: '/online-graph-paper', key: 'online-graph-paper' },
    { label: 'Sudoku', href: '/sudoku', key: 'sudoku', native: true },
  ];

  return (
    <nav aria-label="Main navigation" className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-15 max-w-[1240px] items-center gap-5 px-5 sm:h-16 sm:px-7">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-lg text-[19px] font-extrabold tracking-tight text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <span className="grid h-7 w-7 place-items-center rounded-[7px] bg-blue-600 shadow-xs">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#fff" strokeWidth="1.6" aria-hidden="true">
              <path d="M1 5.5h14M1 10.5h14M5.5 1v14M10.5 1v14" />
            </svg>
          </span>
          MMGrid
        </Link>

        <div className="hidden items-center gap-4.5 text-[14px] font-medium text-slate-600 lg:flex">
          {navItems.map((item) =>
            item.native ? (
              <a
                key={item.key}
                href={item.href}
                className="rounded-md px-1 py-0.5 transition-colors hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.key}
                href={item.href}
                aria-current={active === item.key ? 'page' : undefined}
                className={`rounded-md px-1 py-0.5 transition-colors hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  active === item.key ? 'font-semibold text-blue-600' : ''
                }`}
              >
                {item.label}
              </Link>
            )
          )}
        </div>

        <Link
          href="/#generator"
          className="ml-auto inline-flex items-center justify-center rounded-[10px] bg-blue-600 px-3.5 py-2 text-[13.5px] font-semibold text-white shadow-xs transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:px-4 sm:text-[14px]"
        >
          Open Generator
        </Link>
      </div>

      {/* Mobile & Tablet Horizontal Quick-Access Bar */}
      <div className="border-t border-slate-100 bg-slate-50/75 lg:hidden">
        <div className="mx-auto flex max-w-[1240px] items-center gap-1.5 overflow-x-auto px-4 py-2 text-[12.5px] font-medium whitespace-nowrap text-slate-600">
          {navItems.map((item) =>
            item.native ? (
              <a
                key={item.key}
                href={item.href}
                className="rounded-full border border-slate-200 bg-white px-2.5 py-1 transition hover:border-slate-300 hover:text-slate-900"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.key}
                href={item.href}
                aria-current={active === item.key ? 'page' : undefined}
                className={`rounded-full border px-2.5 py-1 transition ${
                  active === item.key
                    ? 'border-blue-600 bg-blue-50 font-semibold text-blue-600'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                {item.label}
              </Link>
            )
          )}
        </div>
      </div>
    </nav>
  );
}
