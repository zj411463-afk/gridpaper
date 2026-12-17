'use client';

import { useMemo, useState } from 'react';
import { Download, MoveHorizontal, Printer } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { triggerBlobDownload } from '@/lib/grid/download';
import {
  DEFAULT_NUMBER_LINE_CONFIG,
  NUMBER_LINE_PRESET_LABELS,
  buildNumberLineScene,
  type NumberLineConfig,
  type NumberLinePreset,
} from '@/lib/grid/mathTools';
import { exportSceneToPng } from '@/lib/grid/png';
import { printPdfBytes } from '@/lib/grid/print';
import { SheetPreview } from './SheetPreview';

const PRESET_GROUPS: { group: string; items: NumberLinePreset[] }[] = [
  { group: 'Whole Numbers & Integers', items: ['0-10', '0-20', '-10-10', '-20-20'] },
  { group: 'Fractions & Decimals (0 to 1)', items: ['frac-4', 'frac-8', 'frac-3', 'frac-10'] },
  { group: 'Open / Custom', items: ['blank'] },
];

export function NumberLineStudio() {
  const [config, setConfig] = useState<NumberLineConfig>(DEFAULT_NUMBER_LINE_CONFIG);
  const [pageCopies, setPageCopies] = useState<number>(1);
  const [busy, setBusy] = useState<'pdf' | 'png' | 'print' | null>(null);

  const scene = useMemo(() => buildNumberLineScene(config), [config]);

  const handleDownloadPdf = async () => {
    setBusy('pdf');
    try {
      const { generateVectorPdfBytes } = await import('@/lib/grid/pdf');
      const bytes = await generateVectorPdfBytes(
        scene,
        `MMGrid Printable Number Lines (${NUMBER_LINE_PRESET_LABELS[config.preset]})`,
        pageCopies,
      );
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      triggerBlobDownload(
        new Blob([copy.buffer], { type: 'application/pdf' }),
        `mmgrid-number-line-${config.preset}-${config.linesPerPage}perpage-${config.paper}.pdf`,
      );
      trackEvent('download_pdf', {
        style_id: `number-line-${config.preset}`,
        paper: config.paper,
        size_mm: config.linesPerPage,
        source: 'number_line_studio',
      });
    } finally {
      setBusy(null);
    }
  };

  const handleDownloadPng = async () => {
    setBusy('png');
    try {
      await exportSceneToPng(scene, `mmgrid-number-line-${config.preset}-${config.paper}-300dpi.png`, 300);
      trackEvent('download_png', { style_id: `number-line-${config.preset}`, paper: config.paper, size_mm: config.linesPerPage });
    } finally {
      setBusy(null);
    }
  };

  const handlePrint = async () => {
    setBusy('print');
    try {
      const { generateVectorPdfBytes } = await import('@/lib/grid/pdf');
      const bytes = await generateVectorPdfBytes(scene, 'MMGrid Printable Number Lines');
      await printPdfBytes(bytes);
      trackEvent('print_click', { style_id: `number-line-${config.preset}`, paper: config.paper, size_mm: config.linesPerPage });
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="mx-auto max-w-[1240px] px-5 pt-6 pb-12 sm:px-7 print:hidden">
      <div className="mb-5">
        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-blue-700 ring-1 ring-blue-100 uppercase">
          K–8 Math · Integers, Fractions &amp; Blank Open Lines · CC0 Free
        </span>
        <h1 className="mt-2 text-[26px] leading-[1.15] font-extrabold tracking-[-0.03em] text-slate-900 sm:text-[34px]">
          Free Printable Number Line Generator{' '}
          <span className="text-blue-600">(0–20, Negative &amp; Fractions)</span>
        </h1>
        <p className="mt-1.5 max-w-[700px] text-[14.5px] leading-relaxed text-slate-600">
          Generate crisp vector cut-out number line strips for student desks or homework worksheets: 0–10, 0–20, -10 to
          10, -20 to 20, <strong>0–1 Fraction &amp; Decimal Number Lines</strong> (fourths, eighths, thirds, tenths), or
          blank open lines.
        </p>
      </div>

      <div className="overflow-hidden rounded-[22px] border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04),0_20px_48px_-24px_rgba(15,23,42,0.16)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/75 px-5 py-3">
          <div className="inline-flex items-center gap-2 text-[13px] font-bold text-slate-800">
            <MoveHorizontal className="h-4 w-4 text-blue-600" />
            <span>Classroom Number Line Designer</span>
          </div>
          <div className="text-[12px] font-medium text-slate-500">Dashed desk-strip cut lines · Zero watermark</div>
        </div>

        <div className="grid lg:grid-cols-[368px_1fr]">
          <div className="divide-y divide-slate-100 border-b border-slate-200 bg-white lg:border-r lg:border-b-0">
            <div className="space-y-4 p-5">
              {PRESET_GROUPS.map((grp) => (
                <div key={grp.group}>
                  <div className="mb-1.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                    {grp.group}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {grp.items.map((id) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setConfig((prev) => ({ ...prev, preset: id }))}
                        className={`cursor-pointer rounded-lg border px-2.5 py-2 text-left text-[12px] font-bold transition ${
                          id === 'blank' ? 'col-span-2' : ''
                        } ${
                          config.preset === id
                            ? 'border-blue-600 bg-blue-600 text-white shadow-2xs'
                            : 'border-slate-200 bg-slate-50/80 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {NUMBER_LINE_PRESET_LABELS[id]}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3 p-5">
              <div>
                <div className="mb-1.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                  Lines Per Page
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {([4, 6, 8] as const).map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setConfig((prev) => ({ ...prev, linesPerPage: cnt }))}
                      className={`cursor-pointer rounded-lg border py-1.5 tabular-nums text-[12px] font-bold transition ${
                        config.linesPerPage === cnt
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-slate-50/80 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {cnt} Strips
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5 text-[12.5px] text-slate-700">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={config.cutLines}
                    onChange={(e) => setConfig((prev) => ({ ...prev, cutLines: e.target.checked }))}
                    className="rounded border-slate-300 text-blue-600"
                  />
                  <span>Dashed horizontal scissor cut guides</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={config.showSubTicks}
                    onChange={(e) => setConfig((prev) => ({ ...prev, showSubTicks: e.target.checked }))}
                    className="rounded border-slate-300 text-blue-600"
                  />
                  <span>Show half-unit sub-ticks (on 0–10 / 0–20)</span>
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
              widthPx={430}
              heightPx={Math.round((430 * scene.heightMm) / scene.widthMm)}
              clipId={`numline-${config.preset}-${config.linesPerPage}`}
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
