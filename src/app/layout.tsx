import type { Metadata } from 'next';
import Script from 'next/script';
import { STYLES } from '@/lib/grid';
import { SITE_URL } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Free Printable Graph Paper (PDF) — Grid Paper Templates | GridPaper',
    template: '%s',
  },
  description:
    'Download free printable graph paper & grid paper PDFs (8.5×11 US Letter & A4). Blank 1/4 inch, full-page, 1/2 inch, 1 inch, 1 cm, dot grid, isometric, coordinate plane & table templates at true 100% scale.',
  keywords: [
    'graph paper printable',
    'printable graph paper',
    'grid paper printable',
    'free printable graph paper',
    'full page free printable graph paper',
    'graph paper pdf',
    'blank graph paper',
    '8.5 x 11 graph paper printable',
    '1/4 inch graph paper',
    '1cm graph paper',
    'graph paper with x and y axis',
    'graph paper with numbers',
    'isometric graph paper',
    'coordinate plane printable',
    'dot grid paper',
  ],
  openGraph: {
    type: 'website',
    siteName: 'GridPaper',
    title: 'Free Printable Graph Paper (PDF) — Grid Paper Templates | GridPaper',
    description: `Download blank 8.5×11 Letter or A4 graph paper PDFs in one click, or customize ${STYLES.length} grid and table styles at true physical scale.`,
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
