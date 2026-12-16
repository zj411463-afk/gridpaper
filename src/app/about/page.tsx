import type { Metadata } from 'next';
import Link from 'next/link';
import { CopyEmbedBox } from '@/components/CopyEmbedBox';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { STYLES } from '@/lib/grid';

export const metadata: Metadata = {
  title: 'About MMGrid — Free Printable Graph Paper',
  description:
    'MMGrid offers free printable graph paper and grid paper templates in exact physical scale for classrooms, engineering, design, and crafts. No sign-up, no watermark.',
  alternates: { canonical: '/about' },
  robots: { index: true, follow: true },
};

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-[780px] flex-1 px-5 py-12 sm:px-7">
        <h1 className="text-[34px] font-extrabold tracking-tight text-slate-900 sm:text-[40px]">About MMGrid</h1>
        <div className="mt-5 space-y-4 text-[16px] leading-relaxed text-slate-600">
          <p>
            MMGrid is a free printable graph paper library. We provide {STYLES.length} vector templates —
            quarter-inch, half-inch, one-inch, centimeter, millimeter, dot grid, isometric, hexagonal,
            coordinate planes, and more — in US Letter (8.5 × 11 in) and A4 sizes.
          </p>
          <p>
            Every template is authored in exact physical units (1 inch = 72 pt = 25.4 mm), so a printed
            square measures what it claims to measure. Print at 100% / Actual Size and the grid on paper
            matches the grid on screen.
          </p>
          <p>
            All blank templates are dedicated to the public domain under{' '}
            <strong>CC0 1.0 Universal (Public Domain)</strong> — 100% royalty-free for personal, classroom, office, and
            commercial use (including <strong>Teachers Pay Teachers (TpT)</strong> packets, <strong>Etsy</strong>{' '}
            printables, and <strong>Amazon KDP</strong> interior notebooks) with no sign-up, no watermark, and no
            attribution required.
          </p>
          <section>
            <h2 className="text-[20px] font-bold text-slate-900">Who maintains MMGrid</h2>
            <p className="mt-2">
              MMGrid is maintained by an independent maker who builds small, free tools for teachers,
              students, and anyone who still works on paper. It is not a big company or a template
              marketplace — just one person keeping the templates accurate, adding new grid sizes when
              people ask for them, and fixing printing issues as they are reported.
            </p>
          </section>
          <section>
            <h2 className="text-[20px] font-bold text-slate-900">Why we built it</h2>
            <p className="mt-2">
              We kept running into the same problem: printable graph paper found online often prints at
              the wrong scale, hides the good templates behind sign-ups or watermarks, or only offers
              one paper size. A grid that claims to be 5mm but prints at 4.8mm is useless for math
              homework, drafting, or knitting patterns. MMGrid was built to fix that — every template
              is free, with no sign-up and no watermark, in both US Letter and A4.
            </p>
          </section>
          <section>
            <h2 className="text-[20px] font-bold text-slate-900">How we calibrate the size</h2>
            <p className="mt-2">
              Every template is authored as vector graphics in exact physical units, not pixels: 1 inch
              = 72 pt = 25.4 mm. A quarter-inch square is drawn at exactly 18 pt, a 5mm square at
              exactly 5mm, and so on, with the page size set to true Letter (8.5 × 11 in) or A4 (210 ×
              297 mm). When you print at 100% / Actual Size and turn off &ldquo;Fit to Page&rdquo;, the
              printed grid measures what it claims to measure — you can check it with a ruler. If a
              template ever prints at the wrong scale, tell us the template name and your paper size,
              and we will fix it.
            </p>
          </section>
          <p>
            Questions or template requests? See our{' '}
            <Link href="/contact" className="font-semibold text-blue-600 hover:underline">
              Contact page
            </Link>
            .
          </p>
        </div>

        <section id="embed" className="mt-10 scroll-mt-24 rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
          <h2 className="text-[20px] font-bold text-slate-900">
            Embed Free Graph Paper Generator on Your Blog or School Page
          </h2>
          <p className="mt-2 text-[14.5px] leading-relaxed text-slate-600">
            Teachers, homeschool bloggers, and math departments can embed a lightweight, ad-free MMGrid PDF widget on
            any webpage using the snippet below:
          </p>
          <CopyEmbedBox />
        </section>
      </main>
      <Footer />
    </>
  );
}
