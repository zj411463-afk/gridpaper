'use client';

import { useMemo, useState } from 'react';
import { Download, Layers, Package, Printer } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { triggerBlobDownload } from '@/lib/grid/download';
import {
  DEFAULT_FRACTION_STRIPS_CONFIG,
  buildFractionStripsScene,
  type FractionStripsConfig,
  type FractionStripsMode,
} from '@/lib/grid/mathTools';
import { exportSceneToPng } from '@/lib/grid/png';
import { printPdfBytes } from '@/lib/grid/print';
import { SheetPreview } from './SheetPreview';

const MODE_OPTIONS: { id: FractionStripsMode; label: string; desc: string }[] = [
  { id: 'color', label: 'Color Labeled Wall', desc: 'Pastel rows with 1 Whole down to 1/12' },
  { id: 'decimals', label: 'Fractions + Decimals & %', desc: 'Shows 1/4 = 0.25 · 25% on every tile' },
  { id: 'bw', label: 'B&W Color-In Strips', desc: 'Copier-friendly outlines for students to color' },
  { id: 'blank', label: 'Blank Quiz Wall', desc: 'Unlabeled proportional strips for assessment' },
];

export function FractionStripsStudio() {
  const [config, setConfig] = useState<FractionStripsConfig>(DEFAULT_FRACTION_STRIPS_CONFIG);
  const [pageCopies, setPageCopies] = useState<number>(1);
  const [busy, setBusy] = useState<'pdf' | 'png' | 'print' | 'pack' | null>(null);

  const scene = useMemo(() => buildFractionStripsScene(config), [config]);

  const handleDownloadPdf = async () => {
    setBusy('pdf');
    try {
      const { generateVectorPdfBytes } = await import('@/lib/grid/pdf');
      const bytes = await generateVectorPdfBytes(
        scene,
        `MMGrid Printable Fraction Strips (${config.mode} · ${config.paper.toUpperCase()})`,
        pageCopies,
      );
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      triggerBlobDownload(
        new Blob([copy.buffer], { type: 'application/pdf' }),
        `mmgrid-fraction-strips-${config.mode}-${config.paper}.pdf`,
      );
      trackEvent('download_pdf', {
        style_id: `fraction-strips-${config.mode}`,
        paper: config.paper,
        size_mm: 240,
        source: 'fraction_strips_studio',
      });
    } finally {
      setBusy(null);
    }
  };

  const handleDownloadPack = async () => {
    setBusy('pack');
    try {
      const { generateMultiPagePdfBytes } = await import('@/lib/grid/pdf');
      const scenes = (['color', 'decimals', 'bw', 'blank'] as FractionStripsMode[]).map((mode) =>
        buildFractionStripsScene({ ...config, mode }),
      );
      const bytes = await generateMultiPagePdfBytes(
        scenes,
        `MMGrid Complete 4-Page Fraction Wall & Cut-Out Strips Pack (${config.paper.toUpperCase()})`,
      );
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      triggerBlobDownload(
        new Blob([copy.buffer], { type: 'application/pdf' }),
        `mmgrid-fraction-strips-4page-pack-${config.paper}.pdf`,
      );
      trackEvent('download_pdf', {
        style_id: 'fraction-strips-4page-pack',
        paper: config.paper,
        size_mm: 240,
        source: 'fraction_strips_pack',
      });
    } finally {
      setBusy(null);
    }
  };

  const handleDownloadPng = async () => {
    setBusy('png');
    try {
      await exportSceneToPng(scene, `mmgrid-fraction-strips-${config.mode}-${config.paper}-300dpi.png`, 300);
      trackEvent('download_png', { style_id: `fraction-strips-${config.mode}`, paper: config.paper, size_mm: 240 });
    } finally {
      setBusy(null);
    }
  };

  const handlePrint = async () => {
    setBusy('print');
    try {
      const { generateVectorPdfBytes } = await import('@/lib/grid/pdf');
      const bytes = await generateVectorPdfBytes(scene, 'MMGrid Printable Fraction Strips');
      await printPdfBytes(bytes);
      trackEvent('print_click', { style_id: `fraction-strips-${config.mode}`, paper: config.paper, size_mm: 240 });
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="mx-auto max-w-[1240px] px-5 pt-6 pb-12 sm:px-7 print:hidden">
      <div className="mb-5 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-blue-700 ring-1 ring-blue-100 uppercase">
            Exact 240 mm Alignment · Zero Rounding Drift · CC0 Commercial Safe
          </span>
          <h1 className="mt-2 text-[26px] leading-[1.15] font-extrabold tracking-[-0.03em] text-slate-900 sm:text-[34px]">
            Free Printable Fraction Strips &amp; Fraction Wall{' '}
            <span className="text-blue-600">(1 to 1/12 PDF)</span>
          </h1>
          <p className="mt-1.5 max-w-[690px] text-[14.5px] leading-relaxed text-slate-600">
            Every row spans an exact <strong>240.00 mm</strong>—evenly divisible by 1, 2, 3, 4, 5, 6, 8, 10, and 12—so
            equivalent fractions (1/2 = 2/4 = 3/6 = 4/8 = 5/10 = 6/12) line up to the exact millimeter when cut out as
            hands-on manipulatives.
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
              {busy === 'pack' ? 'Building 4-Page Pack…' : 'Download 4-Page Fraction Wall Pack'}
            </span>
            <span className="mt-0.5 text-[11.5px] font-medium text-slate-300">
              Color · Decimals &amp; % · B&amp;W Color-In · Blank Quiz
            </span>
          </span>
        </button>
      </div>

      <div className="overflow-hidden rounded-[22px] border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04),0_20px_48px_-24px_rgba(15,23,42,0.16)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/75 px-5 py-3">
          <div className="inline-flex items-center gap-2 text-[13px] font-bold text-slate-800">
            <Layers className="h-4 w-4 text-blue-600" />
            <span>Exact-Width Fraction Manipulative Studio</span>
          </div>
          <div className="text-[12px] font-medium text-slate-500">Landscape Letter / A4 · Exact integer mm tiles</div>
        </div>

        <div className="grid lg:grid-cols-[368px_1fr]">
          <div className="divide-y divide-slate-100 border-b border-slate-200 bg-white lg:border-r lg:border-b-0">
            <div className="space-y-2.5 p-5">
              <div className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">Strip Edition</div>
              <div className="flex flex-col gap-2">
                {MODE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, mode: opt.id }))}
                    className={`cursor-pointer rounded-xl border p-3 text-left transition ${
                      config.mode === opt.id
                        ? 'border-blue-600 bg-blue-50/75 ring-1 ring-blue-600/20'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="text-[13px] font-bold text-slate-900">{opt.label}</div>
                    <div className="mt-0.5 text-[11.5px] text-slate-500">{opt.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 p-5 text-[12.5px] text-slate-700">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={config.includeTwelfths}
                  onChange={(e) => setConfig((prev) => ({ ...prev, includeTwelfths: e.target.checked }))}
                  className="rounded border-slate-300 text-blue-600"
                />
                <span>Include 1/10 &amp; 1/12 rows (Full 9-row wall)</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={config.showCutLines}
                  onChange={(e) => setConfig((prev) => ({ ...prev, showCutLines: e.target.checked }))}
                  className="rounded border-slate-300 text-blue-600"
                />
                <span>Dashed horizontal scissor cut guides</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={config.showHeader}
                  onChange={(e) => setConfig((prev) => ({ ...prev, showHeader: e.target.checked }))}
                  className="rounded border-slate-300 text-blue-600"
                />
                <span>Include Name &amp; Date Header</span>
              </label>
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
                    ? 'Building Vector PDF…'
                    : pageCopies > 1
                      ? `Download Vector PDF (${pageCopies} pages)`
                      : 'Download Vector PDF'}
                </span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  disabled={busy !== null}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-[12.5px] font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-60"
                >
                  {busy === 'png' ? 'Exporting…' : 'PNG (Word/Docs)'}
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  disabled={busy !== null}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[12.5px] font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-60"
                >
                  <Printer className="h-3.5 w-3.5 text-slate-500" />
                  <span>{busy === 'print' ? 'Preparing…' : 'Print'}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] bg-slate-100/70 [background-size:18px_18px] p-5 sm:p-7">
            <SheetPreview
              scene={scene}
              widthPx={580}
              heightPx={Math.round((580 * scene.heightMm) / scene.widthMm)}
              clipId={`fracstrips-${config.mode}-${config.includeTwelfths ? '9' : '7'}`}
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
