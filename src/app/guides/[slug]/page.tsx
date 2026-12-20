import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { GUIDES, findGuideBySlug } from '@/lib/guides';
import { SITE_URL } from '@/lib/site';

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const guide = findGuideBySlug(slug);
  if (!guide) return {};
  return {
    title: `${guide.title} | MMGrid`,
    description: guide.description,
    alternates: { canonical: `/guides/${guide.slug}` },
    robots: { index: true, follow: true },
  };
}

export default async function GuideDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = findGuideBySlug(slug);
  if (!guide) notFound();

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.title,
    description: guide.description,
    author: { '@type': 'Organization', name: 'MMGrid', url: SITE_URL },
    publisher: { '@type': 'Organization', name: 'MMGrid', url: SITE_URL },
    mainEntityOfPage: `${SITE_URL}/guides/${guide.slug}`,
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'Guides', item: `${SITE_URL}/guides` },
      { '@type': 'ListItem', position: 3, name: guide.title, item: `${SITE_URL}/guides/${guide.slug}` },
    ],
  };

  return (
    <>
      <Navbar active="guides" />
      <main className="mx-auto w-full max-w-[780px] flex-1 px-5 py-12 sm:px-7">
        <nav aria-label="Breadcrumb" className="mb-3 text-[13.5px] text-slate-400">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-blue-600">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/guides" className="hover:text-blue-600">
                Guides
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-slate-600" aria-current="page">
              {guide.title}
            </li>
          </ol>
        </nav>

        <span className="text-[12.5px] font-semibold tracking-wider text-blue-600 uppercase">
          {guide.readTime}
        </span>
        <h1 className="mt-2 text-[32px] leading-[1.15] font-extrabold tracking-tight text-slate-900 sm:text-[38px]">
          {guide.title}
        </h1>
        <p className="mt-3 text-[17px] leading-relaxed text-slate-600">{guide.description}</p>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200/80 bg-blue-50/60 px-4 py-3">
          <span className="text-[13.5px] font-medium text-slate-700">
            Need ready-to-print 100% scale sheets right now?
          </span>
          <Link
            href={guide.ctaHref}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-blue-600 px-3.5 py-1.5 text-[13px] font-bold text-white transition hover:bg-blue-700"
          >
            {guide.ctaLabel} →
          </Link>
        </div>

        <div className="mt-8 space-y-8">
          {guide.sections.map((sec) => (
            <section key={sec.heading}>
              <h2 className="text-[22px] font-bold text-slate-900">{sec.heading}</h2>
              <div className="mt-2.5 space-y-3 text-[15.5px] leading-[1.75] text-slate-600">
                {sec.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-10 space-y-4">
          {guide.slug === 'how-to-print-graph-paper-at-actual-size' ? (
            <>
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="text-[16px] font-bold text-slate-900">Quick Printer Setting Checklist by App</h3>
                <table className="mt-3 w-full border-collapse text-left text-[13.5px]">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-4 font-semibold">Browser / Viewer</th>
                      <th className="py-2 pr-4 font-semibold">Recommended Scale Setting</th>
                      <th className="py-2 font-semibold">Turn Off</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    <tr>
                      <td className="py-2 pr-4 font-semibold">Chrome / Edge</td>
                      <td className="py-2 pr-4">More settings → Scale → Custom: 100</td>
                      <td className="py-2">Default / Fit to printable area</td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-4 font-semibold">macOS Preview</td>
                      <td className="py-2 pr-4">Scale: 100%</td>
                      <td className="py-2">Scale to Fit</td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-4 font-semibold">Adobe Acrobat Reader</td>
                      <td className="py-2 pr-4">Page Sizing: Actual size</td>
                      <td className="py-2">Fit / Shrink oversized pages</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <div>
                  <h3 className="text-[16px] font-bold text-slate-900">50 mm &amp; 1 Inch Print Calibration Sheet</h3>
                  <p className="text-[14px] text-slate-600">
                    Print with a physical 50 mm &amp; 1 in ruler bar at the bottom to verify 100% scale with a ruler.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <a
                    href="/pdfs/print-calibration-50mm-letter.pdf"
                    download
                    className="rounded-[10px] border border-slate-200 bg-white px-4 py-2 text-[14px] font-semibold text-slate-800 hover:border-blue-600 hover:text-blue-600"
                  >
                    Letter Calibration PDF
                  </a>
                  <a
                    href="/pdfs/print-calibration-50mm-a4.pdf"
                    download
                    className="rounded-[10px] border border-slate-200 bg-white px-4 py-2 text-[14px] font-semibold text-slate-800 hover:border-blue-600 hover:text-blue-600"
                  >
                    A4 Calibration PDF
                  </a>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="text-[15px] font-bold text-slate-900">Popular Ready-to-Print Templates</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {[
                    ['1/4 Inch Graph Paper', '/quarter-inch-graph-paper'],
                    ['1/2 Inch Graph Paper', '/half-inch-graph-paper'],
                    ['1 Inch Graph Paper', '/one-inch-graph-paper'],
                    ['1 cm Graph Paper', '/centimeter-graph-paper'],
                    ['Coordinate Plane', '/coordinate-plane'],
                    ['Dot Grid Paper', '/dot-grid-paper'],
                    ['Isometric Graph Paper', '/isometric-graph-paper'],
                  ].map(([label, href]) => (
                    <Link
                      key={href}
                      href={href}
                      className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-[13px] font-medium text-slate-700 hover:border-blue-600 hover:bg-blue-50 hover:text-blue-600"
                    >
                      {label}
                    </Link>
                  ))}
                </div>
              </div>
            </>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-100 bg-blue-50 p-6">
            <div>
              <h3 className="text-[16px] font-bold text-slate-900">Ready to print?</h3>
              <p className="text-[14px] text-slate-600">Download a true-to-scale vector PDF in one click.</p>
            </div>
            <Link
              href={guide.ctaHref}
              className="rounded-[10px] bg-blue-600 px-5 py-2.5 text-[14px] font-semibold text-white transition hover:bg-blue-700"
            >
              {guide.ctaLabel} →
            </Link>
          </div>
        </div>
      </main>
      <Footer />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
    </>
  );
}
