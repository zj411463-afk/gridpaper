import { GUIDES } from '@/lib/guides';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

function esc(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const FEATURED_TOOLS = [
  {
    title: 'Free Printable 1:1 Ruler & 180° Protractor (With Credit Card Scale Check)',
    link: `${SITE_URL}/printable-ruler`,
    description:
      'Print exact-scale 1/16" + 1 mm dual rulers, a 12-inch / 30 cm tape-together ruler, or 2-up 180° protractors with an 85.60 mm ISO bank-card scale verification box.',
    pubDate: 'Thu, 17 Dec 2026 10:00:00 GMT',
  },
  {
    title: 'Free Printable Cut-Out Fraction Strips & 240 mm Exact-Aligned Fraction Wall',
    link: `${SITE_URL}/fraction-strips`,
    description:
      'Every bar spans an exact 240.00 mm (divisible by 1–12) so cut-out tiles align flush. Color labeled, decimals & %, B&W color-in, and blank quiz wall PDFs.',
    pubDate: 'Thu, 17 Dec 2026 09:30:00 GMT',
  },
  {
    title: 'Free Printable Number Line Strips (0–20, Negative Integers & 0–1 Fractions)',
    link: `${SITE_URL}/number-line`,
    description:
      'Print 4, 6, or 8 student desk number lines per sheet with dashed scissor guides, blue 0 anchor for negatives, and fraction/decimal ticks.',
    pubDate: 'Thu, 17 Dec 2026 09:00:00 GMT',
  },
  {
    title: 'Free Printable Hundreds & 120 Chart Generator (Skip Counting & Fill-In Quizzes)',
    link: `${SITE_URL}/hundreds-chart`,
    description:
      'Generate 1–100 and Grade 1 1–120 charts with skip-counting highlights (2s, 3s, 5s, 10s, primes), shuffled missing-number quizzes + Page 2 answer keys, and 4-up desk cards.',
    pubDate: 'Thu, 17 Dec 2026 08:30:00 GMT',
  },
  {
    title: 'Free Printable Multiplication Chart Generator (Shrink 144 Facts to 36 + Bookmarks)',
    link: `${SITE_URL}/multiplication-chart`,
    description:
      'Build 0–10, 1–12, 1–15, and 1–20 times tables, hide easy & duplicate rows with the Shrink Method, or print 4-strip desk bookmarks and fill-in quizzes with answer keys.',
    pubDate: 'Thu, 17 Dec 2026 08:00:00 GMT',
  },
  {
    title: 'Free reMarkable 2 & Paper Pro Hyperlinked Notebook Templates (~100 KB PDF)',
    link: `${SITE_URL}/remarkable-templates`,
    description:
      'Build native 3:4 hyperlinked dot grid, Cornell, and square notebooks for reMarkable 2 & Paper Pro with custom left or right clickable tabs and zero lag.',
    pubDate: 'Wed, 16 Dec 2026 10:00:00 GMT',
  },
  {
    title: 'Free Kindle Scribe Hyperlinked Notebook Templates (Send to Kindle Ready)',
    link: `${SITE_URL}/kindle-scribe-templates`,
    description:
      'Exact 10.2-inch (155×207 mm) tabbed Cornell, dot-grid, and square PDFs built for Kindle Scribe.',
    pubDate: 'Wed, 16 Dec 2026 09:30:00 GMT',
  },
  {
    title: 'Free GoodNotes 6 & Notability Pastel Tabbed Vector Notebooks',
    link: `${SITE_URL}/goodnotes-templates`,
    description:
      'Pure vector 3:4 iPad study notebooks with 6–12 customizable pastel tabs — stays around 100 KB with zero Apple Pencil zoom blur.',
    pubDate: 'Wed, 16 Dec 2026 09:00:00 GMT',
  },
];

export function GET() {
  const guideItems = GUIDES.map((g, idx) => ({
    title: g.title,
    link: `${SITE_URL}/guides/${g.slug}`,
    description: g.description,
    pubDate: new Date(Date.UTC(2026, 11, 10 + (idx % 10), 12, 0, 0)).toUTCString(),
  }));

  const items = [...FEATURED_TOOLS, ...guideItems];
  const lastBuild = new Date().toUTCString();

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>MMGrid — Free Printable Graph Paper, Math Tools &amp; E-Ink Templates</title>
    <link>${SITE_URL}</link>
    <description>Exact 1:1 true-scale printable graph paper PDFs, classroom math manipulatives, and lightweight hyperlinked E-Ink notebooks. Free CC0 Public Domain, zero watermarks, no sign-up.</description>
    <language>en-us</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
    <atom:link href="https://pubsubhubbub.appspot.com/" rel="hub" />
${items
  .map(
    (item) => `    <item>
      <title>${esc(item.title)}</title>
      <link>${esc(item.link)}</link>
      <guid isPermaLink="true">${esc(item.link)}</guid>
      <description>${esc(item.description)}</description>
      <pubDate>${item.pubDate}</pubDate>
    </item>`,
  )
  .join('\n')}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
