import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { GUIDES, findGuideBySlug } from '@/lib/guides';

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const guide = findGuideBySlug(slug);
  if (!guide) return {};
  const isP0 = guide.slug === 'how-to-print-graph-paper-at-actual-size';
  return {
    title: `${guide.title} — GridPaper`,
    description: guide.description,
    alternates: { canonical: `/guides/${guide.slug}` },
    robots: isP0 ? { index: true, follow: true } : { index: false, follow: true },
  };
}

export default async function GuideDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = findGuideBySlug(slug);
  if (!guide) notFound();

  return (
    <>
      <Navbar active="guides" />
      <main className="mx-auto w-full max-w-[780px] flex-1 px-5 py-12 sm:px-7">
        <div className="mb-3 text-[13.5px] text-slate-400">
          <Link href="/" className="hover:text-blue-600">
            Home
          </Link>
          {' / '}
          <Link href="/guides" className="hover:text-blue-600">
            Guides
          </Link>
          {' / '}
          <span className="text-slate-600">{guide.title}</span>
        </div>

        <span className="text-[12.5px] font-semibold tracking-wider text-blue-600 uppercase">
          {guide.readTime}
        </span>
        <h1 className="mt-2 text-[32px] leading-[1.15] font-extrabold tracking-tight text-slate-900 sm:text-[38px]">
          {guide.title}
        </h1>
        <p className="mt-3 text-[17px] leading-relaxed text-slate-600">{guide.description}</p>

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
    </>
  );
}
