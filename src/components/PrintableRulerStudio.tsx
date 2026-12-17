'use client';

import { useMemo, useState } from 'react';
import { CheckCircle2, Download, Package, Printer, Ruler } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { triggerBlobDownload } from '@/lib/grid/download';
import {
  DEFAULT_RULER_CONFIG,
  buildPrintableRulerScene,
  type PrintableRulerConfig,
  type RulerMode,
} from '@/lib/grid/mathTools';
import { exportSceneToPng } from '@/lib/grid/png';
import { printPdfBytes } from '@/lib/grid/print';
import { SheetPreview } from './SheetPreview';

const MODE_CARDS: { id: RulerMode; title: string; subtitle: string; badge: string }[] = [
  {
    id: '4up-dual',
    title: '4-Up Dual Rulers (Inches + cm)',
    subtitle: '4 cut-out 10" / 25 cm rulers · 1/16" & 1 mm precision ticks',
    badge: 'Most Popular',
  },
  {
    id: 'tape-12in',
    title: '12-Inch / 30 cm Tape-Together',
    subtitle: '2 full 12" (30 cm) rulers · aligned 6" seam & glue overlap tab',
    badge: 'Full 12"',
  },
  {
    id: 'protractor-2up',
    title: '2-Up 180° Precision Protractors',
    subtitle: 'Dual CW & CCW 1° / 5° / 10° ticks · origin crosshair + 10 cm base',
    badge: 'Geometry',
  },
];

export function PrintableRulerStudio() {
  const [config, setConfig] = useState<PrintableRulerConfig>(DEFAULT_RULER_CONFIG);
  const [pageCopies, setPageCopies] = useState<number>(1);
  const [busy, setBusy] = useState<'pdf' | 'png' | 'print' | 'pack' | null>(null);

  const scene = useMemo(() => buildPrintableRulerScene(config), [config]);

  const handleDownloadPdf = async () => {
    setBusy('pdf');
    try {
      const { generateVectorPdfBytes } = await import('@/lib/grid/pdf');
      const bytes = await generateVectorPdfBytes(
        scene,
        `MMGrid 1:1 Printable ${config.mode === 'protractor-2up' ? '180° Protractor' : 'Ruler'} (${config.paper.toUpperCase()})`,
        pageCopies,
      );
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      triggerBlobDownload(
        new Blob([copy.buffer], { type: 'application/pdf' }),
        `mmgrid-printable-${config.mode}-${config.paper}-100pct.pdf`,
      );
      trackEvent('download_pdf', {
        style_id: `ruler-${config.mode}`,
        paper: config.paper,
        size_mm: 1,
        source: 'printable_ruler_studio',
      });
    } finally {
      setBusy(null);
    }
  };

  const handleDownloadPack = async () => {
    setBusy('pack');
    try {
      const { generateMultiPagePdfBytes } = await import('@/lib/grid/pdf');
      const scenes = (['4up-dual', 'tape-12in', 'protractor-2up'] as RulerMode[]).map((mode) =>
        buildPrintableRulerScene({ mode, paper: config.paper, showVerificationBar: true }),
      );
      const bytes = await generateMultiPagePdfBytes(
        scenes,
        `MMGrid Complete 3-Page 1:1 Printable Ruler & Protractor Pack (${config.paper.toUpperCase()})`,
      );
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      triggerBlobDownload(
        new Blob([copy.buffer], { type: 'application/pdf' }),
        `mmgrid-complete-ruler-and-protractor-pack-${config.paper}.pdf`,
      );
      trackEvent('download_pdf', {
        style_id: 'ruler-3page-pack',
        paper: config.paper,
        size_mm: 1,
        source: 'printable_ruler_pack',
      });
    } finally {
      setBusy(null);
    }
  };

  const handleDownloadPng = async () => {
    setBusy('png');
    try {
      await exportSceneToPng(scene, `mmgrid-printable-${config.mode}-${config.paper}-300dpi.png`, 300);
      trackEvent('download_png', { style_id: `ruler-${config.mode}`, paper: config.paper, size_mm: 1 });
    } finally {
      setBusy(null);
    }
  };

  const handlePrint = async () => {
    setBusy('print');
    try {
      const { generateVectorPdfBytes } = await import('@/lib/grid/pdf');
      const bytes = await generateVectorPdfBytes(scene, 'MMGrid 1:1 Printable Ruler');
      await printPdfBytes(bytes);
      trackEvent('print_click', { style_id: `ruler-${config.mode}`, paper: config.paper, size_mm: 1 });
    } finally {
      setBusy(null);
    }
  };

  const previewW = config.mode === 'protractor-2up' ? 430 : 580;
  const previewH = Math.round((previewW * scene.heightMm) / scene.widthMm);

  return (
    <section className="mx-auto max-w-[1240px] px-5 pt-6 pb-12 sm:px-7 print:hidden">
      <div className="mb-5 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-blue-700 ring-1 ring-blue-100 uppercase">
            ISO /PrintScaling /None · Exact 1:1 True-Scale Vector PDF
          </span>
          <h1 className="mt-2 text-[26px] leading-[1.15] font-extrabold tracking-[-0.03em] text-slate-900 sm:text-[34px]">
            Free Printable Ruler &amp; 180° Protractor{' '}
            <span className="text-blue-600">(Actual Size PDF)</span>
          </h1>
          <p className="mt-1.5 max-w-[690px] text-[14.5px] leading-relaxed text-slate-600">
            Print exact 1:1 scale rulers (1/16&quot; imperial + 1 mm metric), 12-inch / 30 cm tape-together strips, or
            dual-scale 180° protractors—with an <strong>85.60 mm credit-card scale check</strong> so you can verify
            accuracy even without owning a physical ruler.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadPack}
          disabled={busy !== null}
          className="group inline-flex shrink-0 cursor-pointer items-center gap-3 rounded-2xl bg-slate-900 px-5 py-3 text-left text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-60"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/12 text-blue-300 transition group-hover:bg-white/18">
            <Package className="h-4.5 w-4.5" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="whitespace-nowrap text-[13.5px] font-bold">
              {busy === 'pack' ? 'Building 3-Page Pack…' : 'Download 3-Page Ruler + Protractor Pack'}
            </span>
            <span className="mt-0.5 text-[11.5px] font-medium text-slate-300">
              4-Up Rulers · 12&quot;/30 cm Set · 2-Up 180° Protractor
            </span>
          </span>
        </button>
      </div>

      <div className="overflow-hidden rounded-[22px] border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04),0_20px_48px_-24px_rgba(15,23,42,0.16)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/75 px-5 py-3">
          <div className="inline-flex items-center gap-2 text-[13px] font-bold text-slate-800">
            <Ruler className="h-4 w-4 text-blue-600" />
            <span>True-Scale Measuring Tool Studio</span>
          </div>
          <div className="flex items-center gap-3 text-[12px] font-medium text-slate-500">
            <span>0.0001 mm vector ticks</span>
            <span className="text-slate-300">·</span>
            <span>Zero watermark · CC0 free</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-[368px_1fr]">
          {/* Controls */}
          <div className="divide-y divide-slate-100 border-b border-slate-200 bg-white lg:border-r lg:border-b-0">
            <div className="space-y-2.5 p-5">
              <div className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">Measuring Tool Mode</div>
              <div className="flex flex-col gap-2">
                {MODE_CARDS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, mode: m.id }))}
                    className={`cursor-pointer rounded-xl border p-3 text-left transition ${
                      config.mode === m.id
                        ? 'border-blue-600 bg-blue-50/75 ring-1 ring-blue-600/20'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-bold text-slate-900">{m.title}</span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          config.mode === m.id ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {m.badge}
                      </span>
                    </div>
                    <p className="mt-1 text-[11.5px] leading-snug text-slate-500">{m.subtitle}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 bg-emerald-50/35 p-5">
              <label className="flex cursor-pointer items-start gap-2.5 text-[12.5px] text-slate-700">
                <input
                  type="checkbox"
                  checked={config.showVerificationBar}
                  onChange={(e) => setConfig((prev) => ({ ...prev, showVerificationBar: e.target.checked }))}
                  className="mt-0.5 rounded border-slate-300 text-blue-600"
                />
                <span>
                  <strong className="text-slate-900">Include 50 mm + Credit Card (85.60 mm) Verification Strip</strong>
                  <span className="mt-0.5 block text-[11.5px] text-slate-500">
                    Lay any standard bank card or ID against the blue box to prove 100% actual print size.
                  </span>
                </span>
              </label>

              <div className="rounded-xl border border-emerald-200/80 bg-white p-3 text-[12px] leading-relaxed text-slate-600">
                <div className="flex items-center gap-1.5 font-bold text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>100% Scale Print Checklist</span>
                </div>
                <p className="mt-1 text-[11.5px]">
                  In Chrome, Acrobat, or macOS Preview, verify Scale is set to <strong>Actual Size / 100%</strong>{' '}
                  (never &quot;Fit to Printable Area&quot;). Every PDF embeds ISO <code>/PrintScaling /None</code>.
                </p>
              </div>
            </div>

            <div className="space-y-3 p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                  {(['letter', 'a4'] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setConfig((prev) => ({ ...prev, paper: p }))}
                      className={`cursor-pointer rounded-md px-2.5 py-1 text-[11.5px] font-bold transition ${
                        config.paper === p ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {p === 'letter' ? 'US Letter' : 'A4'}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1">
                  <span className="text-[11px] font-semibold text-slate-400">Pages:</span>
                  {[1, 5, 10, 25].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setPageCopies(n)}
                      className={`w-7 cursor-pointer rounded-md border py-1 tabular-nums text-[11.5px] font-bold transition ${
                        pageCopies === n
                          ? 'border-blue-600 bg-blue-50 text-blue-700'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={busy !== null}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-[14px] font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
              >
                <Download className="h-4 w-4 shrink-0" />
                <span>
                  {busy === 'pdf'
                    ? 'Building 1:1 Vector PDF…'
                    : pageCopies > 1
                      ? `Download 1:1 Vector PDF (${pageCopies} pages)`
                      : 'Download 1:1 Vector PDF'}
                </span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  disabled={busy !== null}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-[12.5px] font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-60"
                >
                  {busy === 'png' ? 'Exporting…' : 'PNG (300 DPI)'}
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  disabled={busy !== null}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[12.5px] font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-60"
                >
                  <Printer className="h-3.5 w-3.5 text-slate-500" />
                  <span>{busy === 'print' ? 'Preparing…' : 'Print Now'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Live Vector Preview */}
          <div className="flex flex-col items-center justify-center bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] bg-slate-100/70 [background-size:18px_18px] p-5 sm:p-7">
            <SheetPreview
              scene={scene}
              widthPx={previewW}
              heightPx={previewH}
              clipId={`ruler-${config.mode}-${config.paper}`}
              className="max-w-full rounded-lg shadow-[0_2px_6px_rgba(15,23,42,0.04),0_20px_48px_-16px_rgba(15,23,42,0.2)]"
            />
            <span className="mt-3.5 rounded-full bg-white/90 px-3.5 py-1 text-[11.5px] font-medium text-slate-600 ring-1 ring-slate-200/80">
              {scene.info}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
