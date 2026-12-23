import type { Metadata } from 'next';
import Script from 'next/script';
import { STYLES } from '@/lib/grid';
import { SITE_URL } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Free Printable Graph Paper PDF – 48 Templates | MMGrid',
    template: '%s',
  },
  description:
    'Free printable graph paper & grid paper PDFs (8.5×11 Letter, A4, A5, 11×17). No watermark, no sign-up, exact 100% scale, 1–50 pages. Download in 1 click.',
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
    siteName: 'MMGrid',
    title: 'Free Printable Graph Paper PDF – 48 Templates | MMGrid',
    description: `Download blank 8.5×11 Letter, A4, A5, or 11×17 graph paper PDFs in 1 click. ${STYLES.length} vector templates at exact 100% scale, no watermark, no sign-up.`,
  },
};

const ORGANIZATION_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'MMGrid',
  url: SITE_URL,
  logo: `${SITE_URL}/icon.svg`,
  founder: {
    '@type': 'Person',
    name: 'Xin',
  },
  description:
    'Free CC0 browser-based generator for exact 1:1 true-scale printable graph paper (48 templates), K–6 math manipulatives (rulers, multiplication charts, hundreds charts, number lines, 240 mm fraction strips), and lightweight (~100 KB) hyperlinked E-Ink & iPad notebooks for reMarkable, Kindle Scribe, and GoodNotes — zero ads, zero login, zero watermarks.',
  knowsAbout: [
    'Printable Graph Paper PDF',
    '1:1 True-Scale PDF PrintScaling',
    'Hyperlinked reMarkable 2 and Paper Pro Templates',
    'Kindle Scribe Hyperlinked PDF Notebooks',
    'GoodNotes Vector Study Templates',
    'Printable Classroom Math Manipulatives',
    'CC0 Public Domain Educational Printables',
  ],
  sameAs: [
    'https://github.com/zj411463-afk/mmgrid-printable-templates',
    'https://www.pinterest.com/zj411463/',
    'https://zj411463-afk.itch.io/mmgrid-battle-map-graph-paper',
    'https://www.producthunt.com/products/mmgrid-2',
    'https://www.indiehackers.com/product/mmgrid',
    'https://medium.com/@zj411463',
    'https://mmgrid.hashnode.dev',
    'https://dev.to/_213450f37f86f959a3e5f',
    'https://www.uneed.best/tool/mmgrid',
    'https://sharemylesson.com/teaching-resource/free-10-page-printable-coordinate-plane-true-scale-graph-paper-pack-412641',
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const cfToken = process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN;
  const gaId = process.env.NEXT_PUBLIC_GA_ID ?? 'G-J7CCEVBMVV';

  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-white font-sans text-slate-900">
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_SCHEMA) }}
        />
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
