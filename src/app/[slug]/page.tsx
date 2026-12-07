import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { PresetTemplateClient } from '@/components/PresetTemplateClient';
import { SheetPreview } from '@/components/SheetPreview';
import { buildGridScene, findPresetBySlug, getAllPresetPages } from '@/lib/grid';
import { SITE_URL } from '@/lib/site';

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPresetPages().map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const preset = findPresetBySlug(slug);
  if (!preset) return {};
  const isP0 = preset.tier === 'P0';
  return {
    title: preset.seoTitle,
    description: preset.seoDescription,
    alternates: { canonical: `/${preset.slug}` },
    robots: isP0 ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      title: preset.seoTitle,
      description: preset.seoDescription,
      type: 'article',
      ...(preset.previewImage ? { images: [preset.previewImage] } : {}),
    },
  };
}

export default async function PresetTemplatePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const preset = findPresetBySlug(slug);
  if (!preset) notFound();

  const related = preset.relatedSlugs
    .map((s) => findPresetBySlug(s))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: preset.faq.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: preset.breadcrumb, item: `${SITE_URL}/${preset.slug}` },
    ],
  };

  return (
    <>
      <Navbar active={preset.slug} />
      <main className="flex-1">
        <div className="mx-auto max-w-[1200px] px-5 pb-16 sm:px-7">
          <div className="pt-6 pb-3 text-[13.5px] text-slate-400 print:hidden">
            <Link href="/" className="hover:text-blue-600">
              Home
            </Link>
            {' / '}
            <Link href="/#library" className="hover:text-blue-600">
              Graph Paper
            </Link>
            {' / '}
            <span className="text-slate-600">{preset.breadcrumb}</span>
          </div>

          <h1 className="text-[32px] leading-[1.1] font-extrabold tracking-[-0.03em] text-slate-900 sm:text-[42px] print:hidden">
            {preset.h1}
          </h1>
          <p className="mt-2.5 max-w-[720px] text-[16.5px] leading-relaxed text-slate-600 print:hidden">
            {preset.lead}
          </p>

          <PresetTemplateClient preset={preset} />

          {/* Print Accuracy Callout */}
          <div className="mt-7 flex items-start gap-4 rounded-[14px] border border-blue-100 bg-blue-50 px-5 py-4 print:hidden">
            <span className="text-[22px] leading-none" aria-hidden="true">
              🖨️
            </span>
            <div>
              <h2 className="text-[15px] font-bold text-slate-900">How to print at actual size</h2>
              <p className="mt-1 text-[14px] leading-relaxed text-slate-600">
                In the print dialog, choose <strong className="text-slate-900">100% / Actual size</strong> and disable{' '}
                <strong className="text-slate-900">Fit to page</strong>. This keeps every line and square true to physical
                measurements.{' '}
                <Link href="/guides/how-to-print-graph-paper-at-actual-size" className="font-semibold text-blue-600 hover:underline">
                  Read printing guide →
                </Link>
              </p>
            </div>
          </div>

          {/* Uses + FAQ */}
          <div className="mt-14 grid gap-8 lg:grid-cols-[1.5fr_1fr] print:hidden">
            <div>
              <h2 className="text-[24px] font-extrabold tracking-tight text-slate-900">{preset.aboutTitle}</h2>
              <div className="mt-3 space-y-3 text-[15.5px] leading-[1.75] text-slate-600">
                {preset.aboutParagraphs.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
              <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {preset.uses.map((u) => (
                  <div
                    key={u}
                    className="rounded-[10px] border border-slate-200 bg-slate-50 px-3.5 py-3 text-[14px] font-medium text-slate-800"
                  >
                    ✓ {u}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-[24px] font-extrabold tracking-tight text-slate-900">FAQ</h2>
              <div className="mt-3 space-y-2.5">
                {preset.faq.map((item, idx) => (
                  <details
                    key={item.q}
                    open={idx === 0}
                    className="group rounded-xl border border-slate-200 bg-white px-5 py-4 open:bg-slate-50"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between text-[15px] font-semibold text-slate-900">
                      {item.q}
                      <span className="ml-3 text-lg text-slate-400 group-open:hidden">+</span>
                      <span className="ml-3 hidden text-lg text-slate-400 group-open:inline">–</span>
                    </summary>
                    <p className="mt-2.5 text-[14.5px] leading-relaxed text-slate-600">{item.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>

          {/* Related Templates */}
          <section className="mt-14 print:hidden">
            <h2 className="mb-4 text-[24px] font-extrabold tracking-tight text-slate-900">Related templates</h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {related.map((rel) => {
                const thumbScene = buildGridScene({
                  styleId: rel.config.styleId ?? 'square',
                  sizeMm: rel.config.sizeMm ?? 6.35,
                  paper: rel.config.paper ?? 'letter',
                  orient: 'p',
                  color: rel.config.color ?? '#93C5FD',
                  weight: 1.8,
                  major: rel.config.major ?? true,
                  header: false,
                  marginMm: 8,
                });
                return (
                  <Link
                    key={rel.slug}
                    href={`/${rel.slug}`}
                    className="overflow-hidden rounded-[14px] border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-14px_rgba(15,23,42,0.25)]"
                  >
                    <div className="grid h-[150px] place-items-center border-b border-slate-200 bg-slate-50">
                      <SheetPreview
                        scene={thumbScene}
                        widthPx={90}
                        heightPx={116}
                        clipId={`rel-${rel.slug}`}
                        className="shadow-[0_6px_16px_-6px_rgba(15,23,42,0.25)]"
                      />
                    </div>
                    <div className="p-3.5">
                      <h3 className="truncate text-[14.5px] font-bold text-slate-900">{rel.breadcrumb}</h3>
                      <span className="text-[12.5px] text-slate-400">{rel.gridLabel}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      </main>
      <Footer />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
    </>
  );
}
