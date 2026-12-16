import type { Metadata } from 'next';
import Link from 'next/link';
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
          <p>
            Questions or template requests? See our{' '}
            <Link href="/contact" className="font-semibold text-blue-600 hover:underline">
              Contact page
            </Link>
            .
          </p>
        </div>

        <section id="embed" className="mt-10 rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
          <h2 className="text-[20px] font-bold text-slate-900">
            Embed Free Graph Paper Generator on Your Blog or School Page
          </h2>
          <p className="mt-2 text-[14.5px] leading-relaxed text-slate-600">
            Teachers, homeschool bloggers, and math departments can embed a lightweight, ad-free MMGrid PDF widget on
            any webpage using the snippet below:
          </p>
          <pre className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-white p-3.5 text-[12.5px] leading-relaxed text-slate-800">
            {`<iframe src="https://mmgrid.com/embed" width="100%" height="310" style="border:0;max-width:560px;" title="MMGrid Free Printable Graph Paper Generator" loading="lazy"></iframe>\n<p style="font-size:12px;">Free printable graph paper by <a href="https://mmgrid.com/">MMGrid</a></p>`}
          </pre>
        </section>
      </main>
      <Footer />
    </>
  );
}
