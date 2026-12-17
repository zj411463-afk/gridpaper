'use client';

import { useMemo, useState } from 'react';
import { Download, Grid3x3, Printer, RefreshCw, Sparkles } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { triggerBlobDownload } from '@/lib/grid/download';
import {
  DEFAULT_HUNDREDS_CONFIG,
  buildHundredsChartScene,
  isHundredsCellHighlighted,
  isHundredsQuizBlank,
  type HundredsChartConfig,
  type HundredsLayout,
  type HundredsMax,
  type HundredsMode,
  type HundredsTheme,
  type SkipHighlight,
} from '@/lib/grid/mathTools';
import { exportSceneToPng } from '@/lib/grid/png';
import { printPdfBytes } from '@/lib/grid/print';
import { SheetPreview } from './SheetPreview';

const SKIP_OPTIONS: { id: SkipHighlight; label: string }[] = [
  { id: 'none', label: 'Off' },
  { id: '2', label: 'By 2s' },
  { id: '3', label: 'By 3s' },
  { id: '4', label: 'By 4s' },
  { id: '5', label: 'By 5s' },
  { id: '10', label: 'By 10s' },
  { id: 'even', label: 'Even' },
  { id: 'odd', label: 'Odd' },
  { id: 'primes', label: 'Primes' },
];

const COL_BG = [
  'bg-rose-50',
  'bg-orange-50',
  'bg-amber-50',
  'bg-lime-50',
  'bg-green-50',
  'bg-teal-50',
  'bg-sky-50',
  'bg-blue-50',
  'bg-indigo-50',
  'bg-violet-50',
];

export function HundredsChartStudio() {
  const [config, setConfig] = useState<HundredsChartConfig>(DEFAULT_HUNDREDS_CONFIG);
  const [pageCopies, setPageCopies] = useState<number>(1);
  const [viewMode, setViewMode] = useState<'interactive' | 'pdf'>('interactive');
  const [quizPreviewKey, setQuizPreviewKey] = useState<boolean>(false);
  const [busy, setBusy] = useState<'pdf' | 'png' | 'print' | null>(null);

  const primaryScene = useMemo(() => buildHundredsChartScene(config, { isAnswerKey: false }), [config]);
  const answerKeyScene = useMemo(
    () => (config.mode === 'quiz' ? buildHundredsChartScene(config, { isAnswerKey: true }) : null),
    [config],
  );
  const activeScene = config.mode === 'quiz' && quizPreviewKey && answerKeyScene ? answerKeyScene : primaryScene;

  const handleDownloadPdf = async () => {
    setBusy('pdf');
    try {
      let bytes: Uint8Array;
      if (config.mode === 'quiz' && answerKeyScene) {
        const { generateMultiPagePdfBytes } = await import('@/lib/grid/pdf');
        bytes = await generateMultiPagePdfBytes(
          [primaryScene, answerKeyScene],
          `MMGrid 1-${config.maxNum} Hundreds Chart Quiz + Answer Key`,
        );
      } else {
        const { generateVectorPdfBytes } = await import('@/lib/grid/pdf');
        bytes = await generateVectorPdfBytes(
          primaryScene,
          `MMGrid 1-${config.maxNum} Hundreds Chart`,
          pageCopies,
        );
      }
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      triggerBlobDownload(
        new Blob([copy.buffer], { type: 'application/pdf' }),
        `mmgrid-hundreds-chart-1-${config.maxNum}-${config.mode}-${config.layout}-${config.paper}.pdf`,
      );
      trackEvent('download_pdf', {
        style_id: `hundreds-${config.maxNum}-${config.mode}`,
        paper: config.paper,
        size_mm: config.maxNum,
        source: 'hundreds_chart_studio',
      });
    } finally {
      setBusy(null);
    }
  };

  const handleDownloadPng = async () => {
    setBusy('png');
    try {
      await exportSceneToPng(activeScene, `mmgrid-hundreds-chart-1-${config.maxNum}-${config.paper}-300dpi.png`, 300);
      trackEvent('download_png', { style_id: `hundreds-${config.maxNum}`, paper: config.paper, size_mm: config.maxNum });
    } finally {
      setBusy(null);
    }
  };

  const handlePrint = async () => {
    setBusy('print');
    try {
      const { generateVectorPdfBytes } = await import('@/lib/grid/pdf');
      const bytes = await generateVectorPdfBytes(activeScene, `MMGrid 1-${config.maxNum} Hundreds Chart`);
      await printPdfBytes(bytes);
      trackEvent('print_click', { style_id: `hundreds-${config.maxNum}`, paper: config.paper, size_mm: config.maxNum });
    } finally {
      setBusy(null);
    }
  };

  const showHtmlBoard = config.layout === 'full' && viewMode === 'interactive' && !quizPreviewKey;

  return (
    <section className="mx-auto max-w-[1240px] px-5 pt-6 pb-12 sm:px-7 print:hidden">
      <div className="mb-5">
        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-blue-700 ring-1 ring-blue-100 uppercase">
          Common Core K–2 · 1–100 &amp; 1–120 · CC0 Commercial Safe
        </span>
        <h1 className="mt-2 text-[26px] leading-[1.15] font-extrabold tracking-[-0.03em] text-slate-900 sm:text-[34px]">
          Free Printable Hundreds Chart Generator{' '}
          <span className="text-blue-600">(1–100 &amp; 1–120 PDF)</span>
        </h1>
        <p className="mt-1.5 max-w-[700px] text-[14.5px] leading-relaxed text-slate-600">
          Customize completed, blank, or missing-number quiz charts (with auto Page 2 Answer Key), highlight{' '}
          <strong>skip counting by 2s, 3s, 5s, 10s, Even, Odd, or Prime Numbers</strong>, and print Full Page, 2-Up, or
          4-Up desk mini cards.
        </p>
      </div>

      <div className="overflow-hidden rounded-[22px] border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04),0_20px_48px_-24px_rgba(15,23,42,0.16)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/75 px-5 py-3">
          <div className="inline-flex items-center gap-2 text-[13px] font-bold text-slate-800">
            <Grid3x3 className="h-4 w-4 text-blue-600" />
            <span>Hundreds &amp; 120 Chart Designer</span>
          </div>
          <div className="text-[12px] font-medium text-slate-500">Zero watermark · Print at 100% scale</div>
        </div>

        <div className="grid lg:grid-cols-[368px_1fr]">
          <div className="divide-y divide-slate-100 border-b border-slate-200 bg-white lg:border-r lg:border-b-0">
            <div className="space-y-4 p-5">
              <div>
                <div className="mb-1.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase">Chart Range</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {([100, 120] as HundredsMax[]).map((mx) => (
                    <button
                      key={mx}
                      type="button"
                      onClick={() => setConfig((prev) => ({ ...prev, maxNum: mx }))}
                      className={`cursor-pointer rounded-lg border py-2 text-[12.5px] font-bold transition ${
                        config.maxNum === mx
                          ? 'border-blue-600 bg-blue-600 text-white shadow-2xs'
                          : 'border-slate-200 bg-slate-50/80 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      1–{mx} {mx === 120 ? '(Grade 1 CCSS)' : '(Classic)'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase">Sheet Mode</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      ['completed', 'Completed'],
                      ['blank', 'Blank'],
                      ['quiz', 'Fill-in + Key'],
                    ] as [HundredsMode, string][]
                  ).map(([m, label]) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setConfig((prev) => ({ ...prev, mode: m }));
                        setQuizPreviewKey(false);
                      }}
                      className={`cursor-pointer rounded-lg border py-1.5 text-[12px] font-bold transition ${
                        config.mode === m
                          ? 'border-blue-600 bg-blue-600 text-white shadow-2xs'
                          : 'border-slate-200 bg-slate-50/80 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {config.mode === 'quiz' ? (
                  <div className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-blue-100 bg-blue-50/70 px-3 py-2">
                    <div className="flex items-center gap-1">
                      <span className="text-[11px] font-semibold text-slate-600">Blank:</span>
                      {([30, 50, 70] as const).map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => setConfig((prev) => ({ ...prev, quizMissingPct: pct }))}
                          className={`cursor-pointer rounded-md border px-2 py-0.5 tabular-nums text-[11px] font-bold ${
                            config.quizMissingPct === pct
                              ? 'border-blue-600 bg-blue-600 text-white'
                              : 'border-blue-200 bg-white text-blue-800'
                          }`}
                        >
                          {pct}%
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setConfig((prev) => ({ ...prev, quizSeed: prev.quizSeed + 1 }))}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-blue-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-blue-700 hover:bg-blue-100"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Shuffle
                    </button>
                  </div>
                ) : null}
              </div>

              <div>
                <div className="mb-1.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase">Page Layout</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      ['full', 'Full Page'],
                      ['2up', '2-Up Half'],
                      ['4up', '4-Up Mini'],
                    ] as [HundredsLayout, string][]
                  ).map(([l, label]) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setConfig((prev) => ({ ...prev, layout: l }))}
                      className={`cursor-pointer rounded-lg border py-1.5 text-[12px] font-bold transition ${
                        config.layout === l
                          ? 'border-slate-900 bg-slate-900 text-white shadow-2xs'
                          : 'border-slate-200 bg-slate-50/80 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase">Color Theme</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      ['rainbow', 'Rainbow Columns'],
                      ['zebra', 'Zebra Rows B&W'],
                      ['blue', 'Classic Blue'],
                      ['bw', 'Plain B&W'],
                    ] as [HundredsTheme, string][]
                  ).map(([t, label]) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setConfig((prev) => ({ ...prev, theme: t }))}
                      className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-[12px] font-semibold transition ${
                        config.theme === t
                          ? 'border-blue-600 bg-blue-50/80 text-blue-800 ring-1 ring-blue-600/20'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Skip Counting Highlighter */}
            <div className="bg-amber-50/35 p-5">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-extrabold tracking-wide text-amber-900 uppercase">
                <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                <span>Skip-Counting &amp; Pattern Highlighter</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {SKIP_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, skipHighlight: opt.id }))}
                    className={`cursor-pointer rounded-lg border py-1 text-[11.5px] font-bold transition ${
                      config.skipHighlight === opt.id
                        ? 'border-amber-600 bg-amber-500 text-white shadow-2xs'
                        : 'border-amber-200/80 bg-white text-slate-700 hover:border-amber-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <label className="mt-3 flex cursor-pointer items-center gap-2 text-[12px] text-slate-700">
                <input
                  type="checkbox"
                  checked={config.showHeader}
                  onChange={(e) => setConfig((prev) => ({ ...prev, showHeader: e.target.checked }))}
                  className="rounded border-slate-300 text-blue-600"
                />
                <span>Include Name &amp; Date Header</span>
              </label>
            </div>

            {/* Export */}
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
                    : config.mode === 'quiz'
                      ? 'Download 2-Page PDF (Quiz + Key)'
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

          {/* Right Preview */}
          <div className="flex flex-col bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] bg-slate-100/70 [background-size:18px_18px] p-4 sm:p-6">
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
              {config.layout === 'full' ? (
                <div className="inline-flex rounded-xl border border-slate-200/90 bg-white/95 p-1 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode('interactive');
                      setQuizPreviewKey(false);
                    }}
                    className={`cursor-pointer rounded-lg px-3 py-1 text-[12px] font-bold transition ${
                      viewMode === 'interactive' && !quizPreviewKey ? 'bg-blue-600 text-white' : 'text-slate-600'
                    }`}
                  >
                    Interactive Board
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode('pdf');
                      setQuizPreviewKey(false);
                    }}
                    className={`cursor-pointer rounded-lg px-3 py-1 text-[12px] font-bold transition ${
                      viewMode === 'pdf' && !quizPreviewKey ? 'bg-slate-900 text-white' : 'text-slate-600'
                    }`}
                  >
                    Exact PDF Sheet
                  </button>
                </div>
              ) : (
                <span className="rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-[12px] font-bold text-slate-700 shadow-2xs">
                  Exact {config.layout === '2up' ? '2-Up Half-Page' : '4-Up Mini Cards'} Print Preview
                </span>
              )}

              {config.mode === 'quiz' ? (
                <button
                  type="button"
                  onClick={() => setQuizPreviewKey((k) => !k)}
                  className={`cursor-pointer rounded-xl border px-3 py-1.5 text-[12px] font-bold shadow-2xs transition ${
                    quizPreviewKey
                      ? 'border-rose-600 bg-rose-600 text-white'
                      : 'border-rose-200 bg-white text-rose-700 hover:bg-rose-50'
                  }`}
                >
                  {quizPreviewKey ? 'Showing: Page 2 Answer Key' : 'Preview Page 2 Answer Key'}
                </button>
              ) : null}
            </div>

            <div className="flex flex-1 flex-col items-center justify-center">
              {showHtmlBoard ? (
                <div className="w-full max-w-[540px] rounded-xl border border-slate-200/90 bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.04),0_20px_48px_-16px_rgba(15,23,42,0.2)] sm:p-6">
                  {config.showHeader ? (
                    <div className="mb-2.5 flex justify-between text-[11px] font-medium text-slate-400">
                      <span>Name: _______________________</span>
                      <span>Date: ____________</span>
                    </div>
                  ) : null}
                  <div className="mb-3 text-center text-[15.5px] font-extrabold text-slate-900">
                    1–{config.maxNum}{' '}
                    {config.mode === 'blank'
                      ? 'Blank Hundreds Chart'
                      : config.mode === 'quiz'
                        ? `Missing Numbers Quiz (${config.quizMissingPct}% Blank)`
                        : 'Hundreds Chart'}
                  </div>

                  <div className="grid grid-cols-10 border-t border-l border-slate-900">
                    {Array.from({ length: config.maxNum }, (_, idx) => idx + 1).map((n) => {
                      const col = (n - 1) % 10;
                      const row = Math.floor((n - 1) / 10);
                      const highlighted = isHundredsCellHighlighted(n, config.skipHighlight);
                      const blank = isHundredsQuizBlank(n, config);

                      let cls = 'bg-white text-slate-900';
                      if (highlighted) {
                        cls = config.theme === 'bw' ? 'bg-slate-300 font-extrabold text-slate-950' : 'bg-yellow-300 font-extrabold text-slate-950';
                      } else if (config.skipHighlight !== 'none') {
                        cls = 'bg-white text-slate-300';
                      } else if (config.theme === 'rainbow') {
                        cls = `${COL_BG[col]} text-slate-900`;
                      } else if (config.theme === 'zebra' && row % 2 === 1) {
                        cls = 'bg-slate-100 text-slate-900';
                      } else if (config.theme === 'blue' && row % 2 === 1) {
                        cls = 'bg-blue-50 text-slate-900';
                      }

                      return (
                        <div
                          key={n}
                          className={`flex aspect-square items-center justify-center border-r border-b border-slate-300 tabular-nums text-[12.5px] font-bold ${cls}`}
                        >
                          {blank ? '\u00A0' : n}
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-3 text-center text-[10.5px] font-medium text-slate-400">
                    MMGrid.com · CC0 1.0 Free Printable · Print at 100% Actual Size
                  </div>
                </div>
              ) : (
                <SheetPreview
                  scene={activeScene}
                  widthPx={config.layout === '2up' ? 540 : 420}
                  heightPx={Math.round(
                    ((config.layout === '2up' ? 540 : 420) * activeScene.heightMm) / activeScene.widthMm,
                  )}
                  clipId={`hundreds-${config.maxNum}-${config.layout}-${quizPreviewKey ? 'key' : 'sheet'}`}
                  className="max-w-full rounded-lg shadow-[0_2px_6px_rgba(15,23,42,0.04),0_20px_48px_-16px_rgba(15,23,42,0.2)]"
                />
              )}
              <span className="mt-3 rounded-full bg-white/90 px-3.5 py-1 text-[11.5px] font-medium text-slate-600 ring-1 ring-slate-200/80">
                {activeScene.info}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
