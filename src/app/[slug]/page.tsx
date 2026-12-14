import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { PresetTemplateClient } from '@/components/PresetTemplateClient';
import { SheetPreview } from '@/components/SheetPreview';
import {
  buildGridScene,
  findPresetBySlug,
  getAllPresetPages,
  getMajorInterval,
  INDEXABLE_PRESET_SLUGS,
} from '@/lib/grid';
import { SITE_URL } from '@/lib/site';

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPresetPages().map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const preset = findPresetBySlug(slug);
  if (!preset) return {};
  const isIndexable = INDEXABLE_PRESET_SLUGS.has(preset.slug);
  return {
    title: preset.seoTitle,
    description: preset.seoDescription,
    alternates: { canonical: `/${preset.slug}` },
    robots: isIndexable ? { index: true, follow: true } : { index: false, follow: true },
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

  const baseStyleId = preset.config.styleId ?? 'square';
  const baseSizeMm = preset.config.sizeMm ?? 6.35;
  const baseOrient = preset.config.orient ?? 'p';
  const baseColor = preset.config.color ?? '#93C5FD';
  const baseMajor = preset.config.major ?? true;
  const majorInterval = getMajorInterval(baseSizeMm);

  const letterStandardScene = buildGridScene({
    styleId: baseStyleId,
    sizeMm: baseSizeMm,
    paper: 'letter',
    orient: baseOrient,
    color: baseColor,
    weight: 0.85,
    major: baseMajor,
    header: false,
    marginMm: 12.7,
  });

  const letterFullScene = buildGridScene({
    styleId: baseStyleId,
    sizeMm: baseSizeMm,
    paper: 'letter',
    orient: baseOrient,
    color: baseColor,
    weight: 0.85,
    major: baseMajor,
    header: false,
    marginMm: 3,
  });

  const a4StandardScene = buildGridScene({
    styleId: baseStyleId,
    sizeMm: baseSizeMm,
    paper: 'a4',
    orient: baseOrient,
    color: baseColor,
    weight: 0.85,
    major: baseMajor,
    header: false,
    marginMm: 10,
  });

  const inchSpacing = (baseSizeMm / 25.4).toFixed(baseSizeMm === 3.175 ? 3 : 2);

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
      { '@type': 'ListItem', position: 2, name: 'Graph Paper Library', item: `${SITE_URL}/#library` },
      { '@type': 'ListItem', position: 3, name: preset.breadcrumb, item: `${SITE_URL}/${preset.slug}` },
    ],
  };

  return (
    <>
      <Navbar active={preset.slug} />
      <main className="flex-1">
        <div className="mx-auto max-w-[1200px] px-5 pb-16 sm:px-7">
          <nav aria-label="Breadcrumb" className="pt-6 pb-3 text-[13.5px] text-slate-400 print:hidden">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <Link href="/" className="hover:text-blue-600">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/#library" className="hover:text-blue-600">
                  Graph Paper Library
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="font-medium text-slate-600" aria-current="page">
                {preset.breadcrumb}
              </li>
            </ol>
          </nav>

          <h1 className="text-[32px] leading-[1.1] font-extrabold tracking-[-0.03em] text-slate-900 sm:text-[42px] print:hidden">
            {preset.h1}
          </h1>
          <p className="mt-2.5 max-w-[740px] text-[16.5px] leading-relaxed text-slate-600 print:hidden">
            {preset.lead}
          </p>

          <PresetTemplateClient preset={preset} />

          {/* Print Accuracy Callout */}
          <div className="mt-7 flex items-start gap-4 rounded-[14px] border border-blue-100 bg-blue-50 px-5 py-4 print:hidden">
            <span className="text-[22px] leading-none" aria-hidden="true">
              🖨️
            </span>
            <div>
              <h2 className="text-[15px] font-bold text-slate-900">How to print at 100% actual size</h2>
              <p className="mt-1 text-[14px] leading-relaxed text-slate-600">
                In your printer dialog, select <strong className="text-slate-900">100% / Actual size</strong> and turn off{' '}
                <strong className="text-slate-900">Fit to page</strong>. Every vector line and cell stays true to exact
                physical dimensions (1 in = 72 pt = 25.4 mm).{' '}
                <Link href="/guides/how-to-print-graph-paper-at-actual-size" className="font-semibold text-blue-600 hover:underline">
                  Read step-by-step printing guide →
                </Link>
              </p>
            </div>
          </div>

          {/* Exact Physical Specifications Table + Indexable Print Preview Image */}
          <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 print:hidden">
            <div className={preset.previewImage ? 'grid gap-6 md:grid-cols-[1fr_210px] md:items-start' : ''}>
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-[19px] font-extrabold tracking-tight text-slate-900">
                    Exact Paper &amp; Print Specifications ({preset.breadcrumb})
                  </h2>
                  <span className="text-[12.5px] text-slate-500">
                    Unit Spacing: {baseSizeMm} mm ({inchSpacing} in)
                    {baseMajor && majorInterval > 0 ? ` · Bold major line every ${majorInterval} units` : ''}
                  </span>
                </div>
                <div className="mt-3.5 overflow-x-auto">
                  <table className="w-full border-collapse text-left text-[13.5px]">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-2 pr-4 font-semibold">Paper &amp; Margin Mode</th>
                        <th className="py-2 pr-4 font-semibold">Sheet Size</th>
                        <th className="py-2 pr-4 font-semibold">Border Margin</th>
                        <th className="py-2 font-semibold">Exact Printable Layout</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      <tr>
                        <td className="py-2.5 pr-4 font-semibold text-slate-900">US Letter · Standard</td>
                        <td className="py-2.5 pr-4">8.5 × 11 in (215.9 × 279.4 mm)</td>
                        <td className="py-2.5 pr-4">0.5 in (12.7 mm)</td>
                        <td className="py-2.5 font-medium text-slate-900">{letterStandardScene.info}</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-4 font-semibold text-slate-900">US Letter · Full Page</td>
                        <td className="py-2.5 pr-4">8.5 × 11 in (215.9 × 279.4 mm)</td>
                        <td className="py-2.5 pr-4">0.12 in (3.0 mm)</td>
                        <td className="py-2.5 font-medium text-slate-900">{letterFullScene.info}</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-4 font-semibold text-slate-900">ISO A4 · Standard</td>
                        <td className="py-2.5 pr-4">210 × 297 mm (8.27 × 11.69 in)</td>
                        <td className="py-2.5 pr-4">10.0 mm (0.39 in)</td>
                        <td className="py-2.5 font-medium text-slate-900">{a4StandardScene.info}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {preset.previewImage ? (
                <figure className="mx-auto w-full max-w-[210px] rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={preset.previewImage}
                    alt={preset.previewAlt || `${preset.breadcrumb} printable PDF preview`}
                    width={210}
                    height={272}
                    loading="eager"
                    className="h-auto w-full rounded border border-slate-200 bg-white shadow-xs"
                  />
                  <figcaption className="mt-2 text-[11.5px] leading-snug text-slate-500">
                    {preset.breadcrumb} · 100% Scale Preview
                  </figcaption>
                </figure>
              ) : null}
            </div>
          </section>

          {/* Uses + FAQ */}
          <div className="mt-12 grid gap-8 lg:grid-cols-[1.45fr_1fr] print:hidden">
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
              <h2 className="text-[24px] font-extrabold tracking-tight text-slate-900">Frequently Asked Questions</h2>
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
            <h2 className="mb-4 text-[24px] font-extrabold tracking-tight text-slate-900">Related printable templates</h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {related.map((rel) => {
                const relSize = rel.config.styleId === 'millimeter' ? 2 : (rel.config.sizeMm ?? 6.35);
                const thumbScene = buildGridScene({
                  styleId: rel.config.styleId ?? 'square',
                  sizeMm: relSize,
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
