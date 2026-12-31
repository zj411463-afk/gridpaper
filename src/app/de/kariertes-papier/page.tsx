import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { LocalizedGridStudio } from '@/components/LocalizedGridStudio';
import { Navbar } from '@/components/Navbar';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Kariertes Papier zum Ausdrucken (PDF A4) – 5mm, 1cm & 1mm | MMGrid',
  description:
    'Sofort kostenlos kariertes Papier (5 mm Rechenkästchen, 1 cm, 2 mm & 1 mm Millimeterpapier) im exakten DIN-A4-Maßstab als Vektor-PDF ohne Anmeldung & ohne Wasserzeichen drucken.',
  alternates: {
    canonical: '/de/kariertes-papier',
    languages: {
      de: `${SITE_URL}/de/kariertes-papier`,
      es: `${SITE_URL}/es/papel-cuadriculado`,
      fr: `${SITE_URL}/fr/papier-millimetre`,
      en: `${SITE_URL}/`,
      'x-default': `${SITE_URL}/`,
    },
  },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Kariertes Papier zum Ausdrucken (PDF A4 – 5mm, 1cm & 1mm) | MMGrid',
    description:
      'Maßstabsgetreues kariertes Rechenpapier (5 mm), 1-cm-Kästchen und Millimeterpapier für DIN A4 als kostenloses Vektor-PDF ohne Wasserzeichen.',
    images: ['/previews/kariertes-papier-5mm-a4-pdf.png'],
  },
};

const DE_FAQ = [
  {
    q: 'Wie drucke ich kariertes Papier im exakten 5-mm-Maßstab auf DIN A4?',
    a: 'Jedes MMGrid-PDF enthält die PDF-Anweisung /PrintScaling /None. Wählen Sie im Druckdialog zusätzlich „Tatsächliche Größe“ bzw. „100 %“ (nicht „An Seite anpassen“), damit 10 Kästchen genau 5,0 cm messen.',
  },
  {
    q: 'Welcher Unterschied besteht zwischen 5-mm-Kästchenpapier (Lineatur 26/28) und Millimeterpapier?',
    a: 'Klassisches 5-mm-Karopapier (Rechenkästchen) ist der Standard für Mathe- und Übungshefte in Schule und Studium. Millimeterpapier bietet ein feines 1-mm- oder 2-mm-Raster mit betonten 1-cm-Hauptlinien für exakte Diagramme, Physik und Technik.',
  },
  {
    q: 'Kann ich kariertes Papier als PDF mit Standardrand oder randlos drucken?',
    a: 'Ja. Sie können im Generator zwischen einem sauberen 10-mm-Standardrand zum Abheften im Ordner und einem schmalen 3-mm-Rand für vollflächige Skizzen auf DIN A4, A5 oder A3 wechseln.',
  },
  {
    q: 'Ist das karierte Papier für Schule, Studium und kommerzielle Arbeitsblätter kostenlos?',
    a: 'Ja. Alle Vorlagen stehen unter CC0 1.0 Public Domain – 100 % kostenlos, ohne Anmeldung, ohne Wasserzeichen und frei für Unterricht, Büro und eigene Materialien.',
  },
];

export default function GermanGraphPaperPage() {
  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'MMGrid Kariertes Papier & Millimeterpapier PDF-Generator (DIN A4)',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    inLanguage: 'de',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
    url: `${SITE_URL}/de/kariertes-papier`,
    description:
      'Kostenloser Vektor-PDF-Generator für kariertes Papier (5 mm, 1 cm) und Millimeterpapier (1 mm, 2 mm) im exakten DIN-A4-Maßstab.',
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: DE_FAQ.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'Kariertes Papier (DIN A4)', item: `${SITE_URL}/de/kariertes-papier` },
    ],
  };

  return (
    <>
      <Navbar />
      <main className="flex-1" lang="de">
        <LocalizedGridStudio
          defaultSpacingIdx={0}
          t={{
            locale: 'de',
            badge: '100 % Kostenlos · DIN A4 Exakt · CC0 Ohne Wasserzeichen',
            h1: 'Kariertes Papier zum Ausdrucken (PDF A4 – 5 mm, 1 cm & 1 mm)',
            lead: 'Erstellen Sie maßstabsgetreues kariertes Rechenpapier (5 mm), 1-cm-Kästchen, 2-mm- oder 1-mm-Millimeterpapier für DIN A4, A5 und A3 als gestochen scharfes Vektor-PDF.',
            paperLabel: 'Papierformat',
            spacingLabel: 'Kästchengröße',
            marginLabel: 'Seitenrand',
            marginStandard: 'Standard (10 mm)',
            marginFull: 'Randlos (3 mm)',
            colorLabel: 'Linienfarbe',
            pagesLabel: 'Seiten',
            downloadPdf: 'Vektor-PDF herunterladen',
            buildingPdf: 'PDF wird erstellt…',
            downloadPng: '300 DPI PNG (Word / Docs 1:1)',
            printTip: 'Drucktipp: Im Druckdialog „100 % / Tatsächliche Größe“ wählen, damit alle Kästchen exakt maßstabsgetreu bleiben.',
            dotsLabel: '5 mm Punkte',
            fileStem: 'kariertes-papier',
            pdfTitle: 'MMGrid Kariertes Papier PDF',
          }}
        />

        <section className="mx-auto max-w-[1100px] px-5 pb-16 sm:px-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="grid gap-6 md:grid-cols-[1fr_200px] md:items-start">
              <div>
                <h2 className="text-[22px] font-extrabold text-slate-900">
                  Welches Karopapier passt für Mathe, Studium und Technik?
                </h2>
                <p className="mt-2.5 text-[15px] leading-relaxed text-slate-600">
                  In Deutschland, Österreich und der Schweiz sind <strong>5-mm-Kästchen auf DIN A4</strong> (Lineatur 26 /
                  28) der Standard für Mathematik, Schule und Uni. Für Grundschüler eignen sich größere{' '}
                  <strong>1-cm-Kästchen</strong>, während Ingenieure und Physik-Praktika{' '}
                  <strong>1-mm- oder 2-mm-Millimeterpapier</strong> mit hervorgehobenen 1-cm-Hauptlinien nutzen.
                </p>
              </div>
              <figure className="mx-auto w-full max-w-[200px] rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/previews/kariertes-papier-5mm-a4-pdf.png"
                  alt="Kariertes Papier 5 mm DIN A4 zum Ausdrucken als maßstabsgetreues PDF Vorschau"
                  width={200}
                  height={283}
                  loading="lazy"
                  className="h-auto w-full rounded border border-slate-200 bg-white shadow-xs"
                />
                <figcaption className="mt-2 text-[11.5px] leading-snug text-slate-500">
                  5 mm Karopapier · DIN A4 (100 % Maßstab)
                </figcaption>
              </figure>
            </div>
            <div className="mt-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-[20px] font-extrabold tracking-tight text-slate-900">
                  DIN A4 Karopapier &amp; Lineatur im Vergleich
                </h2>
                <span className="text-[12px] font-medium text-slate-500">Stand: 2026-12 (100 % Vektor)</span>
              </div>
              <p className="mt-2 text-[14px] leading-relaxed text-slate-600">
                Alle deutschen DIN-A4-PDFs (210 &times; 297 mm) betten automatisch <code>/PrintScaling /None</code> und eine
                optionale 50-mm-Kontrollskala ein, damit 5-mm-Rechenk&auml;stchen und 10-mm-K&auml;stchen beim Ausdruck ohne
                Druckerverkleinerung exakt stimmen.
              </p>
              <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full border-collapse text-left text-[13.5px]">
                  <thead className="bg-slate-50 text-slate-700">
                    <tr>
                      <th className="border-b border-slate-200 px-3.5 py-2.5 font-bold">Variante</th>
                      <th className="border-b border-slate-200 px-3.5 py-2.5 font-bold">K&auml;stchengr&ouml;&szlig;e</th>
                      <th className="border-b border-slate-200 px-3.5 py-2.5 font-bold">Schulstandard / Einsatz</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-600">
                    <tr>
                      <td className="px-3.5 py-2 font-semibold text-slate-900">Rechenk&auml;stchen Standard</td>
                      <td className="px-3.5 py-2 font-semibold text-emerald-700">5 mm &times; 5 mm</td>
                      <td className="px-3.5 py-2">Lineatur 26 (ohne Rand) &amp; Lineatur 28 (mit Rand), Sekundarstufe &amp; Studium</td>
                    </tr>
                    <tr>
                      <td className="px-3.5 py-2 font-semibold text-slate-900">Grundschul-Karopapier</td>
                      <td className="px-3.5 py-2 font-semibold text-emerald-700">10 mm &times; 10 mm (1 cm)</td>
                      <td className="px-3.5 py-2">1.&ndash;2. Klasse, Stellenwerttafeln &amp; erste Rechenaufgaben</td>
                    </tr>
                    <tr>
                      <td className="px-3.5 py-2 font-semibold text-slate-900">Millimeterpapier</td>
                      <td className="px-3.5 py-2 font-semibold text-emerald-700">1 mm / 2 mm (1 cm fett)</td>
                      <td className="px-3.5 py-2">Physik-Praktikum, technische Skizzen &amp; Funktionsgraphen</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {DE_FAQ.map((f) => (
                <div key={f.q} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                  <h3 className="text-[14.5px] font-bold text-slate-900">{f.q}</h3>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-slate-600">{f.a}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-4 text-[13.5px] font-semibold">
              <Link href="/5mm-graph-paper" className="text-blue-600 hover:underline">
                5 mm Grid (EN) →
              </Link>
              <Link href="/millimeter-graph-paper" className="text-blue-600 hover:underline">
                1 mm Millimeterpapier →
              </Link>
              <Link href="/es/papel-cuadriculado" className="text-blue-600 hover:underline">
                Español →
              </Link>
              <Link href="/fr/papier-millimetre" className="text-blue-600 hover:underline">
                Français →
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
    </>
  );
}
