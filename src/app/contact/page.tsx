import type { Metadata } from 'next';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'Contact MMGrid',
  description: 'Contact MMGrid about printable graph paper templates, printing problems, or template requests.',
  alternates: { canonical: '/contact' },
  robots: { index: true, follow: true },
};

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-[780px] flex-1 px-5 py-12 sm:px-7">
        <h1 className="text-[34px] font-extrabold tracking-tight text-slate-900 sm:text-[40px]">Contact MMGrid</h1>
        <div className="mt-5 space-y-4 text-[16px] leading-relaxed text-slate-600">
          <p>
            Have a question about a template, found a printing problem, or want a grid size we don&apos;t
            offer yet?
          </p>
          <p>
            Email us at:{' '}
            <a href="mailto:hello@mmgrid.com" className="font-semibold text-blue-600 hover:underline">
              hello@mmgrid.com
            </a>
          </p>
          <p>
            When reporting a printing issue, please include the template name, your paper size (Letter or
            A4), and whether you printed at 100% / Actual Size. Most scale problems come from &ldquo;Fit to
            Page&rdquo; being left on in the printer dialog.
          </p>
          <p>We read every message and reply as time allows.</p>
        </div>
      </main>
      <Footer />
    </>
  );
}
