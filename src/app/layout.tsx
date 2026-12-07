import type { Metadata } from 'next';
import Script from 'next/script';
import { SITE_URL } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Free Printable Graph Paper (31 Styles, Vector PDF) — GridPaper',
    template: '%s',
  },
  description:
    'Free online graph paper generator with 31 printable styles: square, 1/4 inch, 1 cm, isometric, dot grid, coordinate plane, lined, music, calligraphy, and tables. Instant vector PDF download.',
  keywords: [
    'graph paper printable',
    'printable graph paper',
    'free graph paper pdf',
    '1/4 inch graph paper',
    '1cm graph paper',
    'isometric graph paper',
    'coordinate plane printable',
    'dot grid paper',
  ],
  openGraph: {
    type: 'website',
    siteName: 'GridPaper',
    title: 'Free Printable Graph Paper (31 Styles, Vector PDF) — GridPaper',
    description:
      'Customize grid size, paper and color — download a true-to-scale vector PDF in one click. No sign-up.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const cfToken = process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN;
  const gaId = process.env.NEXT_PUBLIC_GA_ID;

  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-white font-sans text-slate-900">
        {children}
        {cfToken ? (
          <Script
            defer
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: cfToken })}
            strategy="afterInteractive"
          />
        ) : null}
        {gaId ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  );
}
