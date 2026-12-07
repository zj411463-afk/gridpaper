import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { GUIDES } from '@/lib/guides';

export const metadata: Metadata = {
  title: 'Printing & Graph Paper Guides — GridPaper',
  description:
    'Practical guides on printing graph paper at exact 100% scale, comparing metric vs imperial grid sizes, isometric 3D sketching, and classroom coordinate grids.',
  alternates: { canonical: '/guides' },
  robots: { index: false, follow: true },
};

export default function GuidesIndexPage() {
  return (
    <>
      <Navbar active="guides" />
      <main className="mx-auto w-full max-w-[960px] flex-1 px-5 py-12 sm:px-7">
        <div className="mb-8">
          <div className="mb-3 text-[13.5px] text-slate-400">
            <Link href="/" className="hover:text-blue-600">
              Home
            </Link>
            {' / Guides'}
          </div>
          <h1 className="text-[34px] font-extrabold tracking-tight text-slate-900 sm:text-[40px]">
            Graph Paper &amp; Printing Guides
          </h1>
          <p className="mt-2 text-[17px] text-slate-600">
            Tips for exact-scale printing, choosing grid spacing, and using specialized graph sheets.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {GUIDES.map((g) => (
            <Link
              key={g.slug}
              href={`/guides/${g.slug}`}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
            >
              <div>
                <span className="text-[12px] font-semibold tracking-wider text-blue-600 uppercase">
                  {g.readTime}
                </span>
                <h2 className="mt-2 text-[19px] font-bold leading-snug text-slate-900">{g.title}</h2>
                <p className="mt-2 text-[14.5px] leading-relaxed text-slate-600">{g.description}</p>
              </div>
              <span className="mt-4 text-[13.5px] font-semibold text-blue-600">Read guide →</span>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
