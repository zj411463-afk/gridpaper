import type { Metadata } from 'next';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'Terms of Use — MMGrid',
  description:
    'Terms of use for MMGrid free printable graph paper templates: CC0 1.0 public domain license, no warranty, and acceptable use.',
  alternates: { canonical: '/terms' },
  robots: { index: true, follow: true },
};

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-[780px] flex-1 px-5 py-12 sm:px-7">
        <h1 className="text-[34px] font-extrabold tracking-tight text-slate-900 sm:text-[40px]">Terms of Use</h1>
        <p className="mt-3 text-[14px] text-slate-400">Last updated: December 16, 2026</p>
        <div className="mt-5 space-y-6 text-[16px] leading-relaxed text-slate-600">
          <p>
            MMGrid provides free printable graph paper templates. By using this site, you agree to
            these terms.
          </p>
          <section>
            <h2 className="text-[20px] font-bold text-slate-900">License for templates</h2>
            <p className="mt-2">
              All blank templates on MMGrid are dedicated to the public domain under CC0 1.0
              Universal. You may copy, modify, distribute, and use them for personal, classroom,
              office, and commercial purposes — including Teachers Pay Teachers packets, Etsy
              printables, and Amazon KDP interiors — without asking permission, paying royalties, or
              giving attribution.
            </p>
          </section>
          <section>
            <h2 className="text-[20px] font-bold text-slate-900">No warranty</h2>
            <p className="mt-2">
              Templates are provided &ldquo;as is&rdquo;, without warranty of any kind. We work to keep
              every grid at its exact stated size, but printing results depend on your printer
              settings. Print at 100% / Actual Size with &ldquo;Fit to Page&rdquo; turned off, and
              check the first sheet with a ruler before printing a class set.
            </p>
          </section>
          <section>
            <h2 className="text-[20px] font-bold text-slate-900">Acceptable use</h2>
            <p className="mt-2">
              Do not use MMGrid to distribute unlawful content, and do not attempt to disrupt or
              overload the site. The CC0 dedication covers the blank templates; it does not grant
              rights to the MMGrid name or logo.
            </p>
          </section>
          <section>
            <h2 className="text-[20px] font-bold text-slate-900">Changes</h2>
            <p className="mt-2">
              We may update these terms as the site changes. The updated version will be posted on
              this page with a new &ldquo;Last updated&rdquo; date.
            </p>
          </section>
          <section>
            <h2 className="text-[20px] font-bold text-slate-900">Contact</h2>
            <p className="mt-2">
              Questions about these terms:{' '}
              <a href="mailto:hello@mmgrid.com" className="font-semibold text-blue-600 hover:underline">
                hello@mmgrid.com
              </a>
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
