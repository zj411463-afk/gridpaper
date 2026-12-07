import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { GeneratorApp } from '@/components/GeneratorApp';
import { Navbar } from '@/components/Navbar';
import { getAllPresetPages } from '@/lib/grid';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  robots: { index: true, follow: true },
  openGraph: {
    images: ['/previews/quarter-inch-graph-paper.png'],
  },
};

const AUDIENCE = [
  { icon: '🎓', title: 'Students & Teachers', desc: 'Coordinate planes, quad-ruled math grids, multi-plane quizzes, and Cornell notes.' },
  { icon: '📐', title: 'Engineers & Scientists', desc: 'Engineering pads, polar coordinates, semi-log, and log-log laboratory sheets.' },
  { icon: '🎨', title: 'Artists & Designers', desc: 'Isometric, 1-point perspective, hexagon, triangle, and 16:9 storyboard frames.' },
  { icon: '🧶', title: 'Crafters & Makers', desc: '5:4 knitting stitch grids, cross stitch center-mark charts, pixel art, and beadwork.' },
  { icon: '🗓️', title: 'Planners & Writers', desc: 'Accounting ledgers, checklists, monthly calendars, music staves, and calligraphy.' },
];

export default function HomePage() {
  const p0Pages = getAllPresetPages().filter((p) => p.tier === 'P0');
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'GridPaper — Free Printable Graph Paper Generator',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    description:
      'Download free printable graph paper PDFs or customize 31 styles in exact physical units.',
  };

  return (
    <>
      <Navbar active="all" />
      <main className="flex-1">
        <GeneratorApp />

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
        <section className="mx-auto max-w-[1240px] px-5 pt-6 pb-16 sm:px-7 print:hidden">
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
      </main>
      <Footer />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
