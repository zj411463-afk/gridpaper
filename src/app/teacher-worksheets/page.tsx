import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { MysteryPictureSection } from '@/components/MysteryPictureSection';
import { Navbar } from '@/components/Navbar';
import { TeacherWorksheetStudio } from '@/components/TeacherWorksheetStudio';

export const metadata: Metadata = {
  title: 'Teacher Coordinate Plane & Trig Worksheets PDF | MMGrid',
  description:
    'Free classroom math worksheet maker: -20 to 20 coordinate planes, -2π to 2π trig axes, 6-up quizzes, Name/Date headers & 1–50 page class sets. Download in 1 click.',
  alternates: { canonical: '/teacher-worksheets' },
  robots: { index: true, follow: true },
};

const TEACHER_FAQ = [
  {
    q: 'Which coordinate plane should I print for each grade?',
    a: 'Use a numbered -10 to 10 four-quadrant plane for pre-algebra and linear equations, a -20 to 20 plane for larger ranges and transformations, and the -2π to 2π trig plane for graphing sine, cosine, and tangent in Algebra 2 and Precalculus. For grades 5–6 positive-only plotting, the 1st-quadrant layout is on our Coordinate Plane page.',
  },
  {
    q: 'Can I add Name and Date lines and a title to every worksheet?',
    a: 'Yes. Turn on Name and Date and place each one independently, and optionally type a worksheet title. The header is printed on every page of the PDF, so a 30-page class set comes out ready to hand out.',
  },
  {
    q: 'How do I save paper on quick quizzes and warm-ups?',
    a: 'Choose the 6-up layout to print six small numbered coordinate planes on one sheet — ideal for exit tickets, bell ringers, and short graphing quizzes.',
  },
  {
    q: 'Will the grid print at the right size for rulers and protractors?',
    a: 'Yes. PDFs are drawn in exact physical units and tell the printer not to scale. Print at 100% / Actual Size and squares measure exactly 1/4 inch, 5 mm, or 1 cm. See our actual-size printing guide if your printer shrinks pages.',
  },
  {
    q: 'Is it free to use for a whole school or commercial packets?',
    a: 'Yes. All MMGrid blank worksheets are released under CC0 1.0 Public Domain — free for personal, classroom, school-wide, and commercial use with no sign-up, watermark, or attribution required.',
  },
];

export default function TeacherWorksheetsPage() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: TEACHER_FAQ.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return (
    <>
      <Navbar active="teacher-worksheets" />
      <main className="flex-1">
        <TeacherWorksheetStudio />
        <MysteryPictureSection />

        <section className="mx-auto max-w-[1100px] px-5 pb-16 sm:px-7 print:hidden">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <h2 className="text-[22px] font-extrabold tracking-tight text-slate-900">
              Printable math worksheets built for real classrooms
            </h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-slate-600">
              Most free coordinate plane printables come as a single fixed image: one range, no header, and a
              watermark. This studio lets you choose the axis range, numbering, and layout, then prints a full class set
              in a single vector PDF that stays sharp on any printer or photocopier.
            </p>

            <div className="mt-6 grid gap-5 md:grid-cols-3">
              <div>
                <h3 className="text-[16px] font-bold text-slate-900">Algebra &amp; graphing</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-slate-600">
                  Numbered -10 to 10 and -20 to 20 four-quadrant planes for slope-intercept form, systems of equations,
                  inequalities, reflections, rotations, and translations.
                </p>
              </div>
              <div>
                <h3 className="text-[16px] font-bold text-slate-900">Trigonometry &amp; precalculus</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-slate-600">
                  A -2π to 2π trig plane with radian tick marks for graphing sine, cosine, and tangent, plus a blank
                  unit circle quiz sheet for degree and radian practice.
                </p>
              </div>
              <div>
                <h3 className="text-[16px] font-bold text-slate-900">Quizzes &amp; class sets</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-slate-600">
                  A 6-up layout for warm-ups and exit tickets, a Name/Date header on every page, and 1–50 page
                  PDFs so you print once instead of copying sheet by sheet.
                </p>
              </div>
            </div>

            <h2 className="mt-9 text-[20px] font-extrabold tracking-tight text-slate-900">How to print a class set</h2>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[14.5px] leading-relaxed text-slate-600">
              <li>Pick a worksheet type (coordinate plane, trig plane, unit circle, or multi-plane quiz).</li>
              <li>Turn on the Name / Date header and choose where each line appears.</li>
              <li>Set the number of pages to match your class size, then download the PDF.</li>
              <li>
                Print at <strong>100% / Actual Size</strong> (not &ldquo;Fit to page&rdquo;) so squares stay true to
                scale.
              </li>
            </ol>

            <h2 className="mt-9 text-[20px] font-extrabold tracking-tight text-slate-900">Teacher FAQ</h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {TEACHER_FAQ.map((f) => (
                <div key={f.q} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                  <h3 className="text-[14.5px] font-bold text-slate-900">{f.q}</h3>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-slate-600">{f.a}</p>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[13.5px] font-semibold">
              <Link href="/multiplication-chart" className="text-blue-600 hover:underline">
                Printable Multiplication Chart (0–20 + Bookmarks) →
              </Link>
              <a href="/sudoku/teacher-worksheets" className="text-blue-600 hover:underline">
                Anti-Cheat Classroom Sudoku Packs (1–30 Unique Sheets) →
              </a>
              <Link href="/printable-ruler" className="text-blue-600 hover:underline">
                1:1 Printable Ruler &amp; 180° Protractor →
              </Link>
              <Link href="/hundreds-chart" className="text-blue-600 hover:underline">
                Hundreds Chart (1–100 &amp; 1–120) →
              </Link>
              <Link href="/number-line" className="text-blue-600 hover:underline">
                Printable Number Line Strips →
              </Link>
              <Link href="/fraction-strips" className="text-blue-600 hover:underline">
                Printable Fraction Wall &amp; Strips →
              </Link>
              <Link href="/coordinate-plane" className="text-blue-600 hover:underline">
                Coordinate plane graph paper →
              </Link>
              <Link href="/guides/coordinate-plane-worksheets-for-teachers" className="text-blue-600 hover:underline">
                Choosing coordinate worksheets (guide) →
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
    </>
  );
}
