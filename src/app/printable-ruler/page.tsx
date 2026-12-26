import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { PrintableRulerStudio } from '@/components/PrintableRulerStudio';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Free Printable Ruler & 180° Protractor PDF (1:1 Actual Size) | MMGrid',
  description:
    'Print exact 1:1 true-scale rulers (inches 1/16" + centimeters 1 mm), 12-inch / 30 cm tape-together strips, and 180° precision protractors on US Letter or A4. Includes 85.60 mm credit-card scale check.',
  alternates: { canonical: '/printable-ruler' },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Free Printable Ruler & 180° Protractor PDF (Actual Size) | MMGrid',
    description:
      'Exact 1:1 scale printable rulers (1/16" & 1 mm), 12-inch tape-together ruler, and 2-Up 180° protractors with credit-card scale verification. Zero watermark, CC0 free.',
    images: ['/previews/printable-ruler-actual-size-pdf.png'],
  },
};

const RULER_FAQ = [
  {
    q: 'How can I verify my printable ruler printed at true 100% actual size if I do not own a ruler?',
    a: 'Every MMGrid ruler sheet includes a blue ISO/IEC 7810 ID-1 Credit Card / ID Width Check box measuring an exact 85.60 mm wide. Place any standard credit card, debit card, or driver’s license horizontally against that box—if both edges match flush, your 1/16" and 1 mm markings are physically accurate across the entire page.',
  },
  {
    q: 'Why do most printable ruler PDFs from the web print 3–5% too small?',
    a: 'Most PDF viewers default to "Fit to Printable Area" or "Shrink Oversized Pages" to protect home printer margins, silently shrinking every inch by 4%. MMGrid embeds ISO /PrintScaling /None inside the PDF catalog and keeps all ruler markings safely inside standard printer margins. Still verify "Actual Size" or "Scale: 100%" in your print dialog.',
  },
  {
    q: 'How do I print a full 12-inch (30 cm) ruler on standard 8.5 × 11 US Letter or A4 paper?',
    a: 'Select "12-Inch / 30 cm Tape-Together" mode. Part A covers 0–6 inches (0–15.2 cm) with a highlighted amber glue/tape tab and a red 6" alignment line; Part B continues seamlessly from 6–12 inches (15.3–30 cm). Overlap Part B cleanly on the red 6" seam and tape for a rigid full-length 12-inch / 30 cm ruler.',
  },
  {
    q: 'Can I print the 180° protractor on clear transparency film for geometry class?',
    a: 'Yes. Switch to "2-Up 180° Precision Protractors" and print onto inkjet/laser overhead transparency sheets (or heavy cardstock and cut out the inner semicircle window). Both clockwise (inner blue) and counter-clockwise (outer black) scales are marked every 1°, 5°, and 10°, with a red vertex crosshair and 10 cm straightedge base.',
  },
  {
    q: 'What paper weight works best for durable cut-out classroom rulers?',
    a: 'Standard 20 lb (75 gsm) copy paper works for quick measuring, while 65 lb–110 lb cardstock (176–200 gsm) or laminated sheets hold up for an entire school semester without bending along the measuring edge.',
  },
  {
    q: 'Are MMGrid printable rulers and protractors free for classroom and commercial use?',
    a: 'Yes. Every sheet generated on MMGrid is CC0 1.0 Public Domain—free for personal, workshop, school, homeschool, and commercial printables (including Teachers Pay Teachers and Etsy) with zero watermarks.',
  },
];

export default function PrintableRulerPage() {
  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'MMGrid 1:1 Printable Ruler & 180° Protractor PDF Generator',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    url: `${SITE_URL}/printable-ruler`,
    description:
      'Generate exact 1:1 true-scale printable rulers in inches (1/16") and centimeters (1 mm), 12-inch / 30 cm tape-together rulers, and 2-Up 180° protractors with an 85.60 mm credit-card calibration check.',
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: RULER_FAQ.map((f) => ({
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
      { '@type': 'ListItem', position: 2, name: 'Printable Ruler & Protractor', item: `${SITE_URL}/printable-ruler` },
    ],
  };

  return (
    <>
      <Navbar active="teacher-worksheets" />
      <main className="flex-1">
        <PrintableRulerStudio />

        <section className="mx-auto max-w-[1100px] px-5 pb-16 sm:px-7 print:hidden">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="grid gap-6 md:grid-cols-[1fr_260px] md:items-start">
              <div>
                <h2 className="text-[22px] font-extrabold tracking-tight text-slate-900">
                  Engineered to exact physical millimeters—no blurry scans, no scale drift
                </h2>
                <p className="mt-2.5 text-[15px] leading-relaxed text-slate-600">
                  Many online printable rulers are recycled low-DPI images that stretch slightly between US Letter and A4
                  printers. MMGrid draws every 1/16-inch tick (1.5875 mm), every 1-millimeter line, and every 1-degree
                  protractor chord directly in vector PDF points (72 pt = 25.4 mm) with ISO{' '}
                  <code>/PrintScaling /None</code> locked in.
                </p>
              </div>
              <figure className="mx-auto w-full max-w-[260px] rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/previews/printable-ruler-actual-size-pdf.png"
                  alt="Free 1:1 actual size printable ruler PDF with 1/16 inch, 1 mm metric ticks, and 85.60 mm credit card scale check"
                  width={260}
                  height={201}
                  loading="lazy"
                  className="h-auto w-full rounded border border-slate-200 bg-white shadow-xs"
                />
                <figcaption className="mt-2 text-[11.5px] leading-snug text-slate-500">
                  4-Up Dual Ruler · Exact 1:1 Scale PDF
                </figcaption>
              </figure>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-blue-200/80 bg-blue-50/40 p-4">
                <h3 className="text-[15.5px] font-bold text-slate-900">No-Ruler Credit Card Check</h3>
                <p className="mt-1 text-[13.5px] leading-relaxed text-slate-600">
                  Every bank card and national ID follows the global ISO 7810 ID-1 width of{' '}
                  <strong>85.60 mm (3.370&quot;)</strong>. Lay any card on our blue verification box to confirm 1:1
                  print calibration in 2 seconds.
                </p>
              </div>
              <div className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-4">
                <h3 className="text-[15.5px] font-bold text-slate-900">Full 12&quot; / 30 cm on Home Paper</h3>
                <p className="mt-1 text-[13.5px] leading-relaxed text-slate-600">
                  US Letter is only 11&quot; long, so a single strip tops out at 10&quot;. Our precision tape-together
                  edition aligns cleanly at 6.0000&quot; (152.4 mm) for two full 12-inch / 30 cm rulers per sheet.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <h3 className="text-[15.5px] font-bold text-slate-900">Dual-Scale 180° Protractors</h3>
                <p className="mt-1 text-[13.5px] leading-relaxed text-slate-600">
                  Two classroom-size protractors per page with 1° / 5° / 10° radial ticks, outer black CCW and inner
                  blue CW degree readings, red origin crosshair, and a 10 cm metric base edge.
                </p>
              </div>
            </div>

            <div className="mt-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-[20px] font-extrabold tracking-tight text-slate-900">
                  How to Verify 1:1 Print Scale Without Owning a Physical Ruler
                </h2>
                <span className="text-[12px] font-medium text-slate-500">Standards verified December 2026</span>
              </div>
              <p className="mt-2 text-[14px] leading-relaxed text-slate-600">
                To verify a printable paper ruler at exact 1:1 physical scale without another ruler nearby, print at
                100% Actual Size (never Fit to Page) and place any standard bank card or driver&apos;s license over the
                printed ISO/IEC 7810 ID-1 box (85.60 × 53.98 mm): flush edges confirm zero browser print shrinkage across
                all 1/16&quot; and 1 mm markings.
              </p>
              <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full border-collapse text-left text-[13.5px]">
                  <thead className="bg-slate-50 text-slate-700">
                    <tr>
                      <th className="border-b border-slate-200 px-3.5 py-2.5 font-bold">Measurement Reference</th>
                      <th className="border-b border-slate-200 px-3.5 py-2.5 font-bold">Exact Physical Spec</th>
                      <th className="border-b border-slate-200 px-3.5 py-2.5 font-bold">PDF Vector Unit (72 pt/in)</th>
                      <th className="border-b border-slate-200 px-3.5 py-2.5 font-bold">If Browser Auto-Fits (~96%)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-600">
                    <tr>
                      <td className="px-3.5 py-2.5 font-semibold text-slate-900">ISO/IEC 7810 ID-1 Bank Card</td>
                      <td className="px-3.5 py-2.5 font-semibold text-emerald-700">85.60 × 53.98 mm (3.370&quot;)</td>
                      <td className="px-3.5 py-2.5">242.646 × 153.014 pt</td>
                      <td className="px-3.5 py-2.5 text-rose-700">Shrinks to ~82.2 mm (visible 3.4 mm gap)</td>
                    </tr>
                    <tr>
                      <td className="px-3.5 py-2.5 font-semibold text-slate-900">10-Inch Single-Strip Ruler</td>
                      <td className="px-3.5 py-2.5 font-semibold text-emerald-700">254.00 mm (1/16&quot; &amp; 1 mm)</td>
                      <td className="px-3.5 py-2.5">720.000 pt</td>
                      <td className="px-3.5 py-2.5 text-rose-700">Shrinks to ~9.6&quot; (loses ~10 mm)</td>
                    </tr>
                    <tr>
                      <td className="px-3.5 py-2.5 font-semibold text-slate-900">12&quot; / 30 cm Tape-Together Ruler</td>
                      <td className="px-3.5 py-2.5 font-semibold text-emerald-700">304.80 mm (join at 6.0000&quot;)</td>
                      <td className="px-3.5 py-2.5">864.000 pt total</td>
                      <td className="px-3.5 py-2.5 text-rose-700">Misaligned join &amp; ~12 mm short</td>
                    </tr>
                    <tr>
                      <td className="px-3.5 py-2.5 font-semibold text-slate-900">PDF Viewer Scaling Flag</td>
                      <td className="px-3.5 py-2.5 font-semibold text-emerald-700">ISO 32000-1 <code>/PrintScaling /None</code></td>
                      <td className="px-3.5 py-2.5">Embedded in PDF Catalog</td>
                      <td className="px-3.5 py-2.5">Defaults Acrobat/Chrome/Edge to 100%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <h2 className="mt-9 text-[20px] font-extrabold tracking-tight text-slate-900">
              Printable Ruler &amp; Protractor FAQ
            </h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {RULER_FAQ.map((f) => (
                <div key={f.q} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                  <h3 className="text-[14.5px] font-bold text-slate-900">{f.q}</h3>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-slate-600">{f.a}</p>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[13.5px] font-semibold">
              <Link href="/millimeter-graph-paper" className="text-blue-600 hover:underline">
                1 mm Millimeter Graph Paper →
              </Link>
              <Link href="/quarter-inch-graph-paper" className="text-blue-600 hover:underline">
                1/4-Inch True-Scale Graph Paper →
              </Link>
              <Link href="/unit-circle-worksheet" className="text-blue-600 hover:underline">
                Unit Circle &amp; Angles Worksheet →
              </Link>
              <Link href="/fraction-strips" className="text-blue-600 hover:underline">
                Printable Fraction Strips &amp; Wall →
              </Link>
              <Link href="/number-line" className="text-blue-600 hover:underline">
                Printable Number Lines (0–20 &amp; Fractions) →
              </Link>
              <Link href="/guides/how-to-print-graph-paper-at-actual-size" className="text-blue-600 hover:underline">
                How to Print at 100% Actual Size →
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
    </>
  );
}
