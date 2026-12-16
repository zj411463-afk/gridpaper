'use client';

import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import {
  LINE_COLORS,
  buildGridScene,
  getMarginMm,
  type GridConfig,
  type MarginPreset,
  type PaperId,
} from '@/lib/grid';
import { triggerBlobDownload } from '@/lib/grid/download';
import { exportSceneToPng } from '@/lib/grid/png';
import { SheetPreview } from './SheetPreview';

export interface LocalizedStrings {
  locale: 'de' | 'es' | 'fr';
  badge: string;
  h1: string;
  lead: string;
  paperLabel: string;
  spacingLabel: string;
  marginLabel: string;
  marginStandard: string;
  marginFull: string;
  colorLabel: string;
  pagesLabel: string;
  downloadPdf: string;
  buildingPdf: string;
  downloadPng: string;
  printTip: string;
  dotsLabel?: string;
  fileStem: string;
  pdfTitle: string;
}

const SPACING_OPTS = [
  { label: '5 mm', mm: 5, styleId: 'square' },
  { label: '1 cm (10 mm)', mm: 10, styleId: 'square' },
  { label: '2 mm', mm: 2, styleId: 'millimeter' },
  { label: '1 mm', mm: 1, styleId: 'millimeter' },
  { label: '5 mm Dots', mm: 5, styleId: 'dot' },
] as const;

const PAPER_OPTS: { id: PaperId; label: string }[] = [
  { id: 'a4', label: 'A4 (210×297 mm)' },
  { id: 'a5', label: 'A5 (148×210 mm)' },
  { id: 'a3', label: 'A3 (297×420 mm)' },
  { id: 'letter', label: 'US Letter' },
];

export function LocalizedGridStudio({
  t,
  defaultSpacingIdx = 0,
}: {
  t: LocalizedStrings;
  defaultSpacingIdx?: number;
}) {
  const [paper, setPaper] = useState<PaperId>('a4');
  const [spacingIdx, setSpacingIdx] = useState<number>(defaultSpacingIdx);
  const [marginPreset, setMarginPreset] = useState<MarginPreset>('standard');
  const [color, setColor] = useState<string>(defaultSpacingIdx === 3 ? '#86C9A0' : '#93C5FD');
  const [pageCount, setPageCount] = useState<number>(1);
  const [busy, setBusy] = useState<'pdf' | 'png' | null>(null);

  const spacing = SPACING_OPTS[spacingIdx] ?? SPACING_OPTS[0];

  const config = useMemo<GridConfig>(
    () => ({
      styleId: spacing.styleId,
      sizeMm: spacing.mm,
      paper,
      orient: 'p',
      color,
      weight: 0.85,
      major: spacing.styleId !== 'dot',
      header: false,
      marginMm: getMarginMm(paper, marginPreset),
    }),
    [spacing, paper, color, marginPreset],
  );

  const scene = useMemo(() => buildGridScene(config), [config]);

  const handleDownloadPdf = async () => {
    setBusy('pdf');
    try {
      const { generateVectorPdfBytes } = await import('@/lib/grid/pdf');
      const bytes = await generateVectorPdfBytes(scene, t.pdfTitle, pageCount);
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      triggerBlobDownload(
        new Blob([copy.buffer], { type: 'application/pdf' }),
        `${t.fileStem}-${spacing.mm}mm-${paper}.pdf`,
      );
    } finally {
      setBusy(null);
    }
  };

  const handleDownloadPng = async () => {
    setBusy('png');
    try {
      await exportSceneToPng(scene, `${t.fileStem}-${spacing.mm}mm-${paper}-300dpi.png`, 300);
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="mx-auto max-w-[1100px] px-5 pt-8 pb-10 sm:px-7">
      <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-[11.5px] font-bold tracking-wide text-blue-700 uppercase">
        {t.badge}
      </span>
      <h1 className="mt-2.5 text-[30px] leading-[1.12] font-extrabold tracking-[-0.03em] text-slate-900 sm:text-[40px]">
        {t.h1}
      </h1>
      <p className="mt-2.5 max-w-[760px] text-[15.5px] leading-relaxed text-slate-600">{t.lead}</p>

      <div className="mt-6 grid gap-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 lg:grid-cols-[380px_1fr]">
        <div className="space-y-4">
          <div>
            <div className="mb-1.5 text-[12px] font-bold tracking-wider text-slate-600 uppercase">{t.spacingLabel}</div>
            <div className="flex flex-wrap gap-1.5">
              {SPACING_OPTS.map((opt, idx) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setSpacingIdx(idx)}
                  className={`cursor-pointer rounded-lg border px-3 py-1.5 text-[13px] font-semibold transition ${
                    spacingIdx === idx
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  {opt.styleId === 'dot' && t.dotsLabel ? t.dotsLabel : opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 text-[12px] font-bold tracking-wider text-slate-600 uppercase">{t.paperLabel}</div>
            <div className="flex flex-wrap gap-1.5">
              {PAPER_OPTS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPaper(p.id)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-[12.5px] font-semibold transition ${
                    paper === p.id
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="mb-1.5 text-[12px] font-bold tracking-wider text-slate-600 uppercase">{t.marginLabel}</div>
              <div className="flex gap-1.5">
                {(['standard', 'full'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMarginPreset(m)}
                    className={`flex-1 cursor-pointer rounded-lg border px-2 py-1.5 text-[12px] font-semibold ${
                      marginPreset === m
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    {m === 'standard' ? t.marginStandard : t.marginFull}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 text-[12px] font-bold tracking-wider text-slate-600 uppercase">{t.pagesLabel}</div>
              <div className="flex gap-1">
                {[1, 5, 10, 25].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setPageCount(n)}
                    className={`flex-1 cursor-pointer rounded-lg border py-1.5 text-[12px] font-semibold ${
                      pageCount === n
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <div className="mb-1.5 text-[12px] font-bold tracking-wider text-slate-600 uppercase">{t.colorLabel}</div>
            <div className="flex flex-wrap gap-2">
              {LINE_COLORS.slice(0, 7).map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  title={c.name}
                  onClick={() => setColor(c.hex)}
                  style={{ backgroundColor: c.hex }}
                  className={`h-7 w-7 cursor-pointer rounded-full border-2 transition ${
                    color === c.hex ? 'scale-110 border-slate-900 ring-2 ring-blue-500 ring-offset-1' : 'border-slate-300'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-2">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={busy !== null}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-[14.5px] font-bold text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-60"
            >
              <Download className="h-4 w-4" />
              <span>{busy === 'pdf' ? t.buildingPdf : `${t.downloadPdf} (${pageCount}p)`}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={busy !== null}
              className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-[13px] font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 disabled:opacity-60"
            >
              {t.downloadPng}
            </button>
          </div>
          <p className="text-[12px] leading-relaxed text-slate-500">{t.printTip}</p>
        </div>

        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/80 p-5">
          <SheetPreview
            scene={scene}
            widthPx={310}
            heightPx={Math.round((310 * scene.heightMm) / scene.widthMm)}
            clipId={`loc-${t.locale}`}
            className="rounded shadow-[0_12px_30px_-10px_rgba(15,23,42,0.28)]"
          />
          <span className="mt-3 text-[12px] font-medium text-slate-500">{scene.info}</span>
        </div>
      </div>
    </section>
  );
}
