import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { LocalizedGridStudio } from '@/components/LocalizedGridStudio';
import { Navbar } from '@/components/Navbar';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Papel Cuadriculado para Imprimir (PDF A4) – 5mm y 1cm | MMGrid',
  description:
    'Descarga gratis al instante papel cuadriculado y milimetrado en PDF (A4, A5 y Carta) con cuadros exactos de 5 mm, 1 cm, 2 mm y 1 mm a escala 100 %. Sin registro ni marca de agua.',
  alternates: {
    canonical: '/es/papel-cuadriculado',
    languages: {
      es: `${SITE_URL}/es/papel-cuadriculado`,
      de: `${SITE_URL}/de/kariertes-papier`,
      fr: `${SITE_URL}/fr/papier-millimetre`,
      en: `${SITE_URL}/`,
      'x-default': `${SITE_URL}/`,
    },
  },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Papel Cuadriculado y Milimetrado para Imprimir (PDF Gratis A4) | MMGrid',
    description:
      'Hojas cuadriculadas de 5 mm, 1 cm y papel milimetrado en PDF vectorial exacto para imprimir en A4 o Carta sin marca de agua.',
    images: ['/previews/papel-cuadriculado-5mm-a4-pdf.png'],
  },
};

const ES_FAQ = [
  {
    q: '¿Cómo imprimir hojas cuadriculadas a escala exacta 100 % en A4 o Carta?',
    a: 'Todos los PDF de MMGrid incluyen /PrintScaling /None en formato vectorial real. Selecciona «Tamaño real» o «Escala 100 %» en tu impresora para que cada cuadro de 5 mm mida exactamente 5,0 mm.',
  },
  {
    q: '¿Qué diferencia hay entre una hoja cuadriculada A4 de 5 mm, 1 cm y papel milimetrado?',
    a: 'La hoja cuadriculada A4 de 5 mm es el estándar escolar para matemáticas, álgebra y física; la cuadrícula grande de 1 cm facilita el trazo en primaria y geometría básica; y el papel milimetrado (1 mm o 2 mm con líneas principales cada 1 cm) se usa para gráficas científicas e ingeniería.',
  },
  {
    q: '¿Qué tamaño elegir: hoja cuadriculada A4, A5 o Carta (US Letter)?',
    a: 'A4 (210 × 297 mm) es el formato habitual en España y Europa, Carta (8.5 × 11 in) se utiliza en México y América, y A5 (148 × 210 mm) resulta práctico para libretas compactas. Puedes alternar margen estándar de 10 mm para archivar o página completa.',
  },
  {
    q: '¿Puedo usar estas plantillas gratis en clases o cuadernos comerciales?',
    a: 'Sí. Todas las hojas en blanco tienen licencia CC0 1.0 Dominio Público: 100 % gratis para uso personal, escolar, universitario y comercial sin registro ni marca de agua.',
  },
];

export default function SpanishGraphPaperPage() {
  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'MMGrid Generador de Papel Cuadriculado y Milimetrado PDF (A4)',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    inLanguage: 'es',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
    url: `${SITE_URL}/es/papel-cuadriculado`,
    description:
      'Generador gratuito de hojas cuadriculadas (5 mm, 1 cm) y papel milimetrado (1 mm, 2 mm) en PDF vectorial a escala exacta 100 %.',
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: ES_FAQ.map((f) => ({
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
      { '@type': 'ListItem', position: 2, name: 'Papel Cuadriculado (PDF A4)', item: `${SITE_URL}/es/papel-cuadriculado` },
    ],
  };

  return (
    <>
      <Navbar />
      <main className="flex-1" lang="es">
        <LocalizedGridStudio
          defaultSpacingIdx={0}
          t={{
            locale: 'es',
            badge: '100 % Gratis · Escala Real A4 / Carta · Sin Marca de Agua',
            h1: 'Papel Cuadriculado y Milimetrado para Imprimir (PDF Gratis)',
            lead: 'Genera hojas cuadriculadas de 5 mm, 1 cm, 2 mm o papel milimetrado de 1 mm en PDF vectorial de alta precisión para imprimir en A4, A5 o Carta sin registro.',
            paperLabel: 'Tamaño de papel',
            spacingLabel: 'Tamaño de cuadrícula',
            marginLabel: 'Margen',
            marginStandard: 'Estándar (10 mm)',
            marginFull: 'Página completa',
            colorLabel: 'Color de línea',
            pagesLabel: 'Páginas',
            downloadPdf: 'Descargar PDF Vectorial',
            buildingPdf: 'Generando PDF…',
            downloadPng: 'PNG 300 DPI (Word / Docs 1:1)',
            printTip: 'Consejo: imprime al 100 % (Tamaño real) y desactiva «Ajustar a la página» para mantener medidas exactas.',
            dotsLabel: 'Puntos 5 mm',
            fileStem: 'papel-cuadriculado',
            pdfTitle: 'MMGrid Papel Cuadriculado PDF',
          }}
        />

        <section className="mx-auto max-w-[1100px] px-5 pb-16 sm:px-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="grid gap-6 md:grid-cols-[1fr_200px] md:items-start">
              <div>
                <h2 className="text-[22px] font-extrabold text-slate-900">
                  Guía rápida: cuadrícula de 5 mm, 1 cm y papel milimetrado
                </h2>
                <p className="mt-2.5 text-[15px] leading-relaxed text-slate-600">
                  La cuadrícula de <strong>5 mm en A4</strong> es el estándar para matemáticas, física y apuntes escolares.
                  Elige <strong>1 cm</strong> para primaria, geometría o planos sencillos, y{' '}
                  <strong>papel milimetrado (1 mm / 2 mm)</strong> para gráficas de laboratorio e ingeniería.
                </p>
              </div>
              <figure className="mx-auto w-full max-w-[200px] rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/previews/papel-cuadriculado-5mm-a4-pdf.png"
                  alt="Papel cuadriculado 5 mm A4 para imprimir gratis en PDF vista previa"
                  width={200}
                  height={283}
                  loading="lazy"
                  className="h-auto w-full rounded border border-slate-200 bg-white shadow-xs"
                />
                <figcaption className="mt-2 text-[11.5px] leading-snug text-slate-500">
                  Cuadrícula 5 mm · A4 (Escala 100 %)
                </figcaption>
              </figure>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {ES_FAQ.map((f) => (
                <div key={f.q} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                  <h3 className="text-[14.5px] font-bold text-slate-900">{f.q}</h3>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-slate-600">{f.a}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-4 text-[13.5px] font-semibold">
              <Link href="/centimeter-graph-paper" className="text-blue-600 hover:underline">
                1 cm Graph Paper →
              </Link>
              <Link href="/coordinate-plane" className="text-blue-600 hover:underline">
                Plano Cartesiano (X/Y) →
              </Link>
              <Link href="/de/kariertes-papier" className="text-blue-600 hover:underline">
                Deutsch →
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
