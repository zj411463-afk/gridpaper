import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { LocalizedGridStudio } from '@/components/LocalizedGridStudio';
import { Navbar } from '@/components/Navbar';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Papier Millimétré et Quadrillé à Imprimer (PDF A4) | MMGrid',
  description:
    'Téléchargez gratuitement et immédiatement du papier millimétré (1 mm, 2 mm) et quadrillé (5×5 mm, 1 cm) en PDF vectoriel A4 à échelle exacte 100 %. Sans filigrane ni inscription.',
  alternates: {
    canonical: '/fr/papier-millimetre',
    languages: {
      fr: `${SITE_URL}/fr/papier-millimetre`,
      de: `${SITE_URL}/de/kariertes-papier`,
      es: `${SITE_URL}/es/papel-cuadriculado`,
      en: `${SITE_URL}/`,
      'x-default': `${SITE_URL}/`,
    },
  },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Papier Millimétré 1 mm et Quadrillé 5×5 à Imprimer (PDF A4) | MMGrid',
    description:
      'Générateur gratuit de papier millimétré (1 mm / 2 mm) et quadrillage 5×5 mm en PDF vectoriel A4 exact sans filigrane.',
    images: ['/previews/papier-millimetre-1mm-a4-pdf.png'],
  },
};

const FR_FAQ = [
  {
    q: 'Comment imprimer du papier millimétré à l’échelle exacte 100 % sur A4 ?',
    a: 'Chaque PDF MMGrid intègre /PrintScaling /None en unités vectorielles exactes. Choisissez « Taille réelle » ou « Échelle 100 % » dans votre imprimante pour que 10 carreaux de 1 mm mesurent exactement 1,0 cm.',
  },
  {
    q: 'Les feuilles quadrillées sont-elles gratuites pour les enseignants et projets commerciaux ?',
    a: 'Oui. Toutes les grilles vierges sont publiées sous licence CC0 1.0 Domaine Public : 100 % gratuites, sans filigrane et réutilisables librement en classe ou en entreprise.',
  },
];

export default function FrenchGraphPaperPage() {
  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'MMGrid Générateur de Papier Millimétré et Quadrillé PDF (A4)',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    inLanguage: 'fr',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
    url: `${SITE_URL}/fr/papier-millimetre`,
    description:
      'Générateur gratuit de papier millimétré (1 mm, 2 mm) et quadrillé (5×5 mm, 1 cm) en PDF vectoriel A4 à échelle 100 %.',
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FR_FAQ.map((f) => ({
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
      { '@type': 'ListItem', position: 2, name: 'Papier Millimétré (PDF A4)', item: `${SITE_URL}/fr/papier-millimetre` },
    ],
  };

  return (
    <>
      <Navbar />
      <main className="flex-1" lang="fr">
        <LocalizedGridStudio
          defaultSpacingIdx={3}
          t={{
            locale: 'fr',
            badge: '100 % Gratuit · Format A4 Exact · Sans Filigrane',
            h1: 'Papier Millimétré et Quadrillé 5×5 à Imprimer (PDF A4)',
            lead: 'Générez gratuitement du vrai papier millimétré (1 mm avec repères 5 mm et 1 cm), du papier 2 mm ou du quadrillage 5×5 mm en PDF vectoriel haute précision pour A4, A5 et A3.',
            paperLabel: 'Format de papier',
            spacingLabel: 'Quadrillage',
            marginLabel: 'Marges',
            marginStandard: 'Standard (10 mm)',
            marginFull: 'Pleine page (3 mm)',
            colorLabel: 'Couleur des lignes',
            pagesLabel: 'Pages',
            downloadPdf: 'Télécharger le PDF Vectoriel',
            buildingPdf: 'Création du PDF…',
            downloadPng: 'PNG 300 DPI (Word / Docs 1:1)',
            printTip: 'Astuce : sélectionnez « Taille réelle / 100 % » à l’impression (sans « Ajuster à la page »).',
            dotsLabel: 'Points 5 mm',
            fileStem: 'papier-millimetre',
            pdfTitle: 'MMGrid Papier Millimétré PDF',
          }}
        />

        <section className="mx-auto max-w-[1100px] px-5 pb-16 sm:px-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="grid gap-6 md:grid-cols-[1fr_200px] md:items-start">
              <div>
                <h2 className="text-[22px] font-extrabold text-slate-900">
                  Papier millimétré 1 mm vs petits carreaux 5×5 mm
                </h2>
                <p className="mt-2.5 text-[15px] leading-relaxed text-slate-600">
                  Le <strong>papier millimétré 1 mm</strong> distingue clairement les traits fins (1 mm), moyens (5 mm) et
                  épais (1 cm) pour les courbes scientifiques, schémas techniques et TP de physique-chimie. Pour les
                  exercices de mathématiques courants, basculez en un clic sur le <strong>quadrillage 5 mm</strong> ou{' '}
                  <strong>1 cm</strong>.
                </p>
              </div>
              <figure className="mx-auto w-full max-w-[200px] rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/previews/papier-millimetre-1mm-a4-pdf.png"
                  alt="Papier millimétré 1 mm format A4 à imprimer en PDF aperçu haute précision"
                  width={200}
                  height={283}
                  loading="lazy"
                  className="h-auto w-full rounded border border-slate-200 bg-white shadow-xs"
                />
                <figcaption className="mt-2 text-[11.5px] leading-snug text-slate-500">
                  Papier Millimétré 1 mm · A4 (Échelle 100 %)
                </figcaption>
              </figure>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {FR_FAQ.map((f) => (
                <div key={f.q} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                  <h3 className="text-[14.5px] font-bold text-slate-900">{f.q}</h3>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-slate-600">{f.a}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-4 text-[13.5px] font-semibold">
              <Link href="/millimeter-graph-paper" className="text-blue-600 hover:underline">
                1 mm Millimeter Paper (EN) →
              </Link>
              <Link href="/5mm-graph-paper" className="text-blue-600 hover:underline">
                Quadrillage 5 mm →
              </Link>
              <Link href="/de/kariertes-papier" className="text-blue-600 hover:underline">
                Deutsch →
              </Link>
              <Link href="/es/papel-cuadriculado" className="text-blue-600 hover:underline">
                Español →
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
