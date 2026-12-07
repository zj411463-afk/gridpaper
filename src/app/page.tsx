import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { GeneratorApp } from '@/components/GeneratorApp';
import { Navbar } from '@/components/Navbar';
import { PRESET_PAGES } from '@/lib/grid';

const AUDIENCE = [
  { icon: '🎓', title: 'Students & Teachers', desc: 'Coordinate planes, quad-ruled math grids, multi-plane quizzes, and Cornell notes.' },
  { icon: '📐', title: 'Engineers & Scientists', desc: 'Engineering pads, polar coordinates, semi-log, and log-log laboratory sheets.' },
  { icon: '🎨', title: 'Artists & Designers', desc: 'Isometric, 1-point perspective, hexagon, triangle, and 16:9 storyboard frames.' },
  { icon: '🧶', title: 'Crafters & Makers', desc: '5:4 knitting stitch grids, cross stitch center-mark charts, pixel art, and beadwork.' },
  { icon: '🗓️', title: 'Planners & Writers', desc: 'Accounting ledgers, checklists, monthly calendars, music staves, and calligraphy.' },
];

export default function HomePage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'GridPaper — Free Printable Graph Paper Generator',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    description:
      'Generate custom printable graph paper across 31 styles in your browser and download true-to-scale vector PDFs.',
  };

  return (
    <>
      <Navbar active="all" />
      <main className="flex-1">
        <GeneratorApp />

        {/* Popular Size & Format Shortcuts (SEO Internal Links) */}
        <section className="mx-auto max-w-[1240px] px-5 pt-6 pb-4 sm:px-7 print:hidden">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6">
            <h2 className="text-[16px] font-bold text-slate-900">Popular Printable Sizes &amp; Formats</h2>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {PRESET_PAGES.map((p) => (
                <Link
                  key={p.slug}
                  href={`/${p.slug}`}
                  className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[13.5px] font-medium text-slate-700 transition hover:border-blue-600 hover:bg-blue-50 hover:text-blue-600"
                >
                  {p.breadcrumb}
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
