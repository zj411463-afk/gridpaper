import type { Metadata } from 'next';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'Privacy Policy — MMGrid',
  description:
    'How MMGrid handles data: no accounts, no sign-up, and how cookies and third-party services such as Google Analytics are used.',
  alternates: { canonical: '/privacy' },
  robots: { index: true, follow: true },
};

export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-[780px] flex-1 px-5 py-12 sm:px-7">
        <h1 className="text-[34px] font-extrabold tracking-tight text-slate-900 sm:text-[40px]">Privacy Policy</h1>
        <p className="mt-3 text-[14px] text-slate-400">Last updated: December 16, 2026</p>
        <div className="mt-5 space-y-6 text-[16px] leading-relaxed text-slate-600">
          <p>
            MMGrid (mmgrid.com) provides free printable graph paper templates. This policy explains what
            data is collected when you visit the site.
          </p>
          <section>
            <h2 className="text-[20px] font-bold text-slate-900">No accounts, no sign-up</h2>
            <p className="mt-2">
              You can use every template on MMGrid without creating an account. We do not ask for your
              name, email address, or payment details to download or print a template.
            </p>
          </section>
          <section>
            <h2 className="text-[20px] font-bold text-slate-900">Cookies and third-party services</h2>
            <ul className="mt-2 list-disc space-y-2 pl-5">
              <li>
                Analytics: We use Google Analytics 4 to count page views and understand which templates
                are popular. Google Analytics uses cookies and collects usage data such as pages
                visited, approximate location, and device and browser type. We may also use Cloudflare
                Web Analytics, which is designed to measure traffic without cookies or fingerprinting.
                This data is aggregated and is not used to identify individual visitors.
              </li>
              <li>
                Advertising: We do not currently display advertising on MMGrid. If we add ads served by
                Google AdSense in the future, we will update this policy first. Google and its partners may use
                cookies, including the DoubleClick cookie, to serve ads based on your visits to this and
                other websites. You can opt out of personalized advertising in{' '}
                <a
                  href="https://adssettings.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  Google Ads Settings
                </a>{' '}
                and learn how Google uses data at{' '}
                <a
                  href="https://policies.google.com/technologies/partner-sites"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  policies.google.com/technologies/partner-sites
                </a>
                .
              </li>
            </ul>
          </section>
          <section>
            <h2 className="text-[20px] font-bold text-slate-900">Server logs</h2>
            <p className="mt-2">
              Our hosting provider may record standard server logs (IP address, browser type, pages
              requested, timestamps) for security and reliability. These logs are not sold or shared for
              marketing.
            </p>
          </section>
          <section>
            <h2 className="text-[20px] font-bold text-slate-900">Children&apos;s privacy</h2>
            <p className="mt-2">
              MMGrid templates are used in classrooms, but the site itself is directed at teachers,
              students, and general users, and we do not knowingly collect personal information from
              children.
            </p>
          </section>
          <section>
            <h2 className="text-[20px] font-bold text-slate-900">Changes to this policy</h2>
            <p className="mt-2">
              If this policy changes, the updated version will be posted on this page with a new
              &ldquo;Last updated&rdquo; date.
            </p>
          </section>
          <section>
            <h2 className="text-[20px] font-bold text-slate-900">Contact</h2>
            <p className="mt-2">
              Questions about this policy:{' '}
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
