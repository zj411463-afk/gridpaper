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
  return {
    title: `${guide.title} — GridPaper`,
    description: guide.description,
    alternates: { canonical: `/guides/${guide.slug}` },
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

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-100 bg-blue-50 p-6">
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
      </main>
      <Footer />
    </>
  );
}
