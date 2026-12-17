'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Grid2x2,
  Package,
  Play,
  Printer,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Timer,
  XCircle,
} from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { triggerBlobDownload } from '@/lib/grid/download';
import {
  DEFAULT_MULT_CONFIG,
  buildMissedFactsWorksheetScenes,
  buildMultiplicationBundleScenes,
  buildMultiplicationChartScene,
  countRemainingFacts,
  factKey,
  isCellMastered,
  isQuizBlankCell,
  type ChartLayout,
  type ChartMode,
  type ChartSize,
  type ChartTheme,
  type MultiplicationChartConfig,
} from '@/lib/grid/multiplicationChart';
import { exportSceneToPng } from '@/lib/grid/png';
import { printPdfBytes } from '@/lib/grid/print';
import { SheetPreview } from './SheetPreview';

type StudioTab = 'designer' | 'drill';
type PreviewMode = 'interactive' | 'fractions' | 'pdf';
type DrillScope = 'all' | 'hard' | 'table';

const PASTEL_ROW_BG = [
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
  'bg-fuchsia-50',
  'bg-pink-50',
];

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickDrillQuestion(scope: DrillScope, focusTable: number, maxFactor: number): { a: number; b: number } {
  if (scope === 'table') {
    return { a: focusTable, b: randomInt(2, Math.min(12, maxFactor)) };
  }
  if (scope === 'hard') {
    const hard = [3, 4, 6, 7, 8, 9, 12].filter((n) => n <= maxFactor);
    const a = hard[randomInt(0, hard.length - 1)];
    const b = hard[randomInt(0, hard.length - 1)];
    return { a, b };
  }
  return { a: randomInt(2, Math.min(12, maxFactor)), b: randomInt(2, Math.min(12, maxFactor)) };
}

export function MultiplicationChartStudio() {
  const [studioTab, setStudioTab] = useState<StudioTab>('designer');
  const [config, setConfig] = useState<MultiplicationChartConfig>(DEFAULT_MULT_CONFIG);
  const [pageCopies, setPageCopies] = useState<number>(1);
  const [previewMode, setPreviewMode] = useState<PreviewMode>('interactive');
  const [quizPreviewKey, setQuizPreviewKey] = useState<boolean>(false);
  const [hoveredCell, setHoveredCell] = useState<{ r: number; c: number }>({ r: 7, c: 8 });
  const [busy, setBusy] = useState<'pdf' | 'png' | 'print' | 'bundle' | 'missed' | null>(null);

  // 60-Second Quick Drill state
  const [drillScope, setDrillScope] = useState<DrillScope>('hard');
  const [drillTable, setDrillTable] = useState<number>(7);
  const [drillActive, setDrillActive] = useState<boolean>(false);
  const [drillFinished, setDrillFinished] = useState<boolean>(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(60);
  const [question, setQuestion] = useState<{ a: number; b: number }>({ a: 7, b: 8 });
  const [answerInput, setAnswerInput] = useState<string>('');
  const [drillCorrect, setDrillCorrect] = useState<number>(0);
  const [drillTotal, setDrillTotal] = useState<number>(0);
  const [drillStreak, setDrillStreak] = useState<number>(0);
  const [lastFeedback, setLastFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [missedList, setMissedList] = useState<{ a: number; b: number }[]>([]);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!drillActive) return;
    if (secondsLeft <= 0) {
      setDrillActive(false);
      setDrillFinished(true);
      return;
    }
    const id = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [drillActive, secondsLeft]);

  const masteredSet = useMemo(() => new Set(config.masteredFactors), [config.masteredFactors]);
  const missedSet = useMemo(() => new Set(config.missedFacts), [config.missedFacts]);
  const stats = useMemo(
    () => countRemainingFacts(config.size, config.masteredFactors, config.hideMirror),
    [config.size, config.masteredFactors, config.hideMirror],
  );

  const isMagicFilterActive =
    config.hideMirror && [1, 2, 5, 10].every((n) => masteredSet.has(n));

  const effectiveConfig = useMemo<MultiplicationChartConfig>(
    () => ({
      ...config,
      fractionRows: previewMode === 'fractions' ? (config.fractionRows ?? [2, 3]) : null,
    }),
    [config, previewMode],
  );

  const primaryScene = useMemo(
    () => buildMultiplicationChartScene(effectiveConfig, { isAnswerKey: false }),
    [effectiveConfig],
  );

  const answerKeyScene = useMemo(
    () =>
      effectiveConfig.mode === 'quiz'
        ? buildMultiplicationChartScene(effectiveConfig, { isAnswerKey: true })
        : null,
    [effectiveConfig],
  );

  const activeVectorScene =
    effectiveConfig.mode === 'quiz' && quizPreviewKey && answerKeyScene ? answerKeyScene : primaryScene;

  // Toggle "144 -> 21 / 36" Magic Filter
  const toggleMagicFilter = () => {
    if (isMagicFilterActive) {
      setConfig((prev) => ({ ...prev, masteredFactors: [], hideMirror: false }));
    } else {
      setConfig((prev) => ({
        ...prev,
        masteredFactors: Array.from(new Set([...prev.masteredFactors, 1, 2, 5, 10])).filter((n) => n <= prev.size),
        hideMirror: true,
      }));
    }
  };

  const toggleFactor = (n: number) => {
    setConfig((prev) => {
      const has = prev.masteredFactors.includes(n);
      return {
        ...prev,
        masteredFactors: has
          ? prev.masteredFactors.filter((x) => x !== n)
          : [...prev.masteredFactors, n].sort((a, b) => a - b),
      };
    });
  };

  const handleFractionRowPick = (rowNum: number) => {
    setConfig((prev) => {
      const cur = prev.fractionRows ?? [2, 3];
      if (cur[0] === rowNum || cur[1] === rowNum) return prev;
      const next: [number, number] = [cur[1], rowNum].sort((a, b) => a - b) as [number, number];
      return { ...prev, fractionRows: next };
    });
  };

  const handleDownloadPdf = async () => {
    setBusy('pdf');
    try {
      let bytes: Uint8Array;
      if (effectiveConfig.mode === 'quiz' && answerKeyScene) {
        const { generateMultiPagePdfBytes } = await import('@/lib/grid/pdf');
        bytes = await generateMultiPagePdfBytes(
          [primaryScene, answerKeyScene],
          `MMGrid ${effectiveConfig.size}x${effectiveConfig.size} Multiplication Quiz & Answer Key`,
        );
      } else {
        const { generateVectorPdfBytes } = await import('@/lib/grid/pdf');
        bytes = await generateVectorPdfBytes(
          primaryScene,
          `MMGrid ${effectiveConfig.size}x${effectiveConfig.size} Multiplication Chart`,
          pageCopies,
        );
      }
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      const suffix = effectiveConfig.mode === 'quiz' ? 'quiz-with-key' : effectiveConfig.mode;
      triggerBlobDownload(
        new Blob([copy.buffer], { type: 'application/pdf' }),
        `mmgrid-multiplication-chart-${effectiveConfig.size}x${effectiveConfig.size}-${suffix}-${effectiveConfig.layout}-${effectiveConfig.paper}.pdf`,
      );
      trackEvent('download_pdf', {
        style_id: `mult-${effectiveConfig.size}-${effectiveConfig.mode}`,
        paper: effectiveConfig.paper,
        size_mm: effectiveConfig.size,
        source: 'multiplication_studio',
      });
    } finally {
      setBusy(null);
    }
  };

  const handleDownloadBundle = async () => {
    setBusy('bundle');
    try {
      const { generateMultiPagePdfBytes } = await import('@/lib/grid/pdf');
      const scenes = buildMultiplicationBundleScenes(config.paper);
      const bytes = await generateMultiPagePdfBytes(
        scenes,
        `MMGrid Complete 6-Page Multiplication Classroom Bundle (${config.paper.toUpperCase()})`,
      );
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      triggerBlobDownload(
        new Blob([copy.buffer], { type: 'application/pdf' }),
        `mmgrid-multiplication-6page-classroom-bundle-${config.paper}.pdf`,
      );
      trackEvent('download_pdf', {
        style_id: 'mult-6page-bundle',
        paper: config.paper,
        size_mm: 12,
        source: 'multiplication_bundle',
      });
    } finally {
      setBusy(null);
    }
  };

  const handleDownloadPng = async () => {
    setBusy('png');
    try {
      await exportSceneToPng(
        activeVectorScene,
        `mmgrid-multiplication-${effectiveConfig.size}x${effectiveConfig.size}-${effectiveConfig.paper}-300dpi.png`,
        300,
      );
      trackEvent('download_png', {
        style_id: `mult-${effectiveConfig.size}`,
        paper: effectiveConfig.paper,
        size_mm: effectiveConfig.size,
      });
    } finally {
      setBusy(null);
    }
  };

  const handlePrint = async () => {
    setBusy('print');
    try {
      const { generateVectorPdfBytes } = await import('@/lib/grid/pdf');
      const bytes = await generateVectorPdfBytes(
        activeVectorScene,
        `MMGrid ${effectiveConfig.size}x${effectiveConfig.size} Multiplication Chart`,
      );
      await printPdfBytes(bytes);
      trackEvent('print_click', {
        style_id: `mult-${effectiveConfig.size}`,
        paper: effectiveConfig.paper,
        size_mm: effectiveConfig.size,
      });
    } finally {
      setBusy(null);
    }
  };

  // 60s Drill handlers
  const startDrill = () => {
    setDrillActive(true);
    setDrillFinished(false);
    setSecondsLeft(60);
    setDrillCorrect(0);
    setDrillTotal(0);
    setDrillStreak(0);
    setMissedList([]);
    setLastFeedback(null);
    setAnswerInput('');
    setQuestion(pickDrillQuestion(drillScope, drillTable, config.size));
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const finishDrillEarly = () => {
    setDrillActive(false);
    setDrillFinished(true);
  };

  const submitDrillAnswer = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!drillActive || !answerInput.trim()) return;
    const val = Number(answerInput.trim());
    const expected = question.a * question.b;
    const ok = val === expected;
    setDrillTotal((t) => t + 1);
    if (ok) {
      setDrillCorrect((c) => c + 1);
      setDrillStreak((s) => s + 1);
      setLastFeedback({ ok: true, text: `Correct! ${question.a} × ${question.b} = ${expected}` });
    } else {
      setDrillStreak(0);
      setLastFeedback({ ok: false, text: `${question.a} × ${question.b} = ${expected} (you entered ${answerInput.trim()})` });
      const k = factKey(question.a, question.b);
      setMissedList((prev) => (prev.some((m) => m.a === question.a && m.b === question.b) ? prev : [...prev, question]));
      setConfig((prev) => ({
        ...prev,
        missedFacts: prev.missedFacts.includes(k) ? prev.missedFacts : [...prev.missedFacts, k],
      }));
    }
    setAnswerInput('');
    setQuestion(pickDrillQuestion(drillScope, drillTable, config.size));
    inputRef.current?.focus();
  };

  const handleDownloadMissedPdf = async () => {
    setBusy('missed');
    try {
      const keys = missedList.map((m) => factKey(m.a, m.b));
      const { student, answer } = buildMissedFactsWorksheetScenes(keys, config.size, config.paper);
      const { generateMultiPagePdfBytes } = await import('@/lib/grid/pdf');
      const bytes = await generateMultiPagePdfBytes(
        [student, answer],
        'MMGrid Personalized Missed Multiplication Facts Practice + Answer Key',
      );
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      triggerBlobDownload(
        new Blob([copy.buffer], { type: 'application/pdf' }),
        `mmgrid-my-missed-facts-practice-${config.paper}.pdf`,
      );
      trackEvent('download_pdf', {
        style_id: 'mult-missed-facts-drill',
        paper: config.paper,
        size_mm: config.size,
        source: 'drill_custom_pdf',
      });
    } finally {
      setBusy(null);
    }
  };

  const showInteractiveHtmlTable =
    config.layout === 'full' && (previewMode === 'interactive' || previewMode === 'fractions') && !quizPreviewKey;

  const activeFractionPair = effectiveConfig.fractionRows ?? [2, 3];

  return (
    <section className="mx-auto max-w-[1240px] px-5 pt-7 pb-12 sm:px-7 print:hidden">
      {/* Hero Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-block rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-blue-700 uppercase">
              100% Free · CC0 Public Domain · Interactive &amp; Printable PDF
            </span>
            <span className="text-[12px] text-slate-500">
              Zero watermark · Exact 100% print scale · Classroom &amp; TpT commercial safe
            </span>
          </div>
          <h1 className="mt-2 text-[28px] leading-[1.12] font-extrabold tracking-[-0.03em] text-slate-900 sm:text-[38px]">
            Free Printable Multiplication Chart Generator (1–20 PDF)
          </h1>
          <p className="mt-2 max-w-[740px] text-[15px] leading-relaxed text-slate-600">
            Shrink a scary 144-fact chart down to only unmastered facts, explore live{' '}
            <strong>Area Models &amp; Equivalent Fractions</strong> on your classroom projector, run a{' '}
            <strong>60-second drill that builds a custom missed-facts PDF</strong>, or print 2-Up &amp; 4-Up mini desk
            cards.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadBundle}
          disabled={busy !== null}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-[13.5px] font-bold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-60"
        >
          <Package className="h-4 w-4" />
          <span>{busy === 'bundle' ? 'Building 6-Page PDF…' : 'Download 6-Page Complete Bundle PDF'}</span>
        </button>
      </div>

      {/* Top-Level Workspace Switcher */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setStudioTab('designer')}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2 text-[13.5px] font-bold transition ${
            studioTab === 'designer'
              ? 'border-blue-600 bg-blue-600 text-white shadow-xs'
              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
          }`}
        >
          <Grid2x2 className="h-4 w-4" />
          <span>Chart Designer &amp; Whiteboard</span>
        </button>
        <button
          type="button"
          onClick={() => setStudioTab('drill')}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2 text-[13.5px] font-bold transition ${
            studioTab === 'drill'
              ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
          }`}
        >
          <Timer className="h-4 w-4" />
          <span>60s Quick Drill → Missed-Facts PDF</span>
          {config.missedFacts.length > 0 ? (
            <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-700">
              {config.missedFacts.length} missed
            </span>
          ) : null}
        </button>
      </div>

      {studioTab === 'drill' ? (
        /* ==================== TAB 2: 60-SECOND QUICK DRILL ==================== */
        <div className="rounded-2xl border border-indigo-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
            <div>
              <span className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-indigo-700 uppercase">
                Practice Diagnostic → Personalized Printable PDF
              </span>
              <h2 className="mt-2 text-[22px] font-extrabold text-slate-900">
                60-Second Multiplication Speed Drill
              </h2>
              <p className="mt-1 text-[14px] text-slate-600">
                Practice right in the browser. Any fact you miss is automatically tracked so you can export a custom{' '}
                <strong>2-Page Missed-Facts Practice PDF (+ Answer Key)</strong> in one click.
              </p>

              {/* Scope Picker */}
              {!drillActive ? (
                <div className="mt-5 space-y-4">
                  <div>
                    <div className="mb-1.5 text-[12px] font-bold tracking-wider text-slate-600 uppercase">
                      Drill Focus
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          ['hard', 'Hard Facts (3, 4, 6, 7, 8, 9, 12)'],
                          ['all', 'All Facts (2–12)'],
                          ['table', 'Single Times Table'],
                        ] as const
                      ).map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setDrillScope(id)}
                          className={`cursor-pointer rounded-xl border px-3.5 py-2 text-[13px] font-semibold transition ${
                            drillScope === id
                              ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {drillScope === 'table' ? (
                    <div className="flex flex-wrap gap-1.5">
                      {[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setDrillTable(n)}
                          className={`cursor-pointer rounded-lg border px-3 py-1.5 text-[13px] font-bold ${
                            drillTable === n
                              ? 'border-slate-900 bg-slate-900 text-white'
                              : 'border-slate-200 bg-slate-50 text-slate-700'
                          }`}
                        >
                          ×{n}
                        </button>
                      ))}
                    </div>
                  ) : null}

                  <button
                    type="button"
                    onClick={startDrill}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-[15px] font-bold text-white shadow-sm transition hover:bg-indigo-700"
                  >
                    <Play className="h-4 w-4" />
                    <span>{drillFinished ? 'Run Another 60-Second Drill' : 'Start 60-Second Drill'}</span>
                  </button>
                </div>
              ) : (
                /* Active Flashcard UI */
                <div className="mt-5 rounded-2xl border border-indigo-200 bg-indigo-50/40 p-6">
                  <div className="flex items-center justify-between text-[13px] font-bold">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-indigo-700 shadow-2xs">
                      <Timer className="h-3.5 w-3.5" />
                      {secondsLeft}s left
                    </span>
                    <div className="flex items-center gap-3 text-slate-700">
                      <span>
                        Score: <strong className="text-emerald-700">{drillCorrect}</strong> / {drillTotal}
                      </span>
                      <span>
                        Streak: <strong className="text-indigo-700">{drillStreak}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={finishDrillEarly}
                        className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[12px] font-semibold text-slate-600 hover:border-slate-400"
                      >
                        Finish &amp; Report
                      </button>
                    </div>
                  </div>

                  <form onSubmit={submitDrillAnswer} className="mt-6 flex flex-wrap items-center justify-center gap-4">
                    <span className="text-[42px] font-extrabold tracking-tight text-slate-900 sm:text-[52px]">
                      {question.a} × {question.b} =
                    </span>
                    <input
                      ref={inputRef}
                      type="number"
                      inputMode="numeric"
                      value={answerInput}
                      onChange={(e) => setAnswerInput(e.target.value)}
                      placeholder="?"
                      className="w-28 rounded-xl border-2 border-indigo-300 bg-white px-3 py-2 text-center text-[36px] font-extrabold text-slate-900 focus:border-indigo-600 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="cursor-pointer rounded-xl bg-indigo-600 px-5 py-3.5 text-[15px] font-bold text-white hover:bg-indigo-700"
                    >
                      Check
                    </button>
                  </form>

                  {lastFeedback ? (
                    <div
                      className={`mt-4 flex items-center justify-center gap-1.5 text-[13.5px] font-semibold ${
                        lastFeedback.ok ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {lastFeedback.ok ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                      <span>{lastFeedback.text}</span>
                    </div>
                  ) : null}
                </div>
              )}
            </div>

            {/* Right Results & Custom Missed-Facts PDF Box */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
              <h3 className="text-[15px] font-extrabold text-slate-900">Missed Facts &amp; Custom PDF</h3>
              <p className="mt-1 text-[12.5px] text-slate-600">
                {drillFinished
                  ? `Session complete: ${drillCorrect}/${drillTotal} correct (${drillTotal > 0 ? Math.round((drillCorrect / drillTotal) * 100) : 0}% accuracy).`
                  : 'Complete a drill (or test right away) to generate a custom 2-page PDF targeting only missed facts.'}
              </p>

              <div className="mt-3 min-h-[76px] rounded-xl border border-slate-200 bg-white p-3">
                {missedList.length === 0 ? (
                  <p className="text-[12.5px] text-slate-400">
                    No missed facts recorded yet. (Clicking download without misses builds a classic 6-fact hard-spots
                    practice sheet: 6×7, 7×8, 8×9, 6×8, 7×9, 12×8.)
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {missedList.map((m) => (
                      <span
                        key={factKey(m.a, m.b)}
                        className="rounded-full bg-rose-50 px-2.5 py-1 text-[12px] font-bold text-rose-700 ring-1 ring-rose-200"
                      >
                        {m.a} × {m.b} = {m.a * m.b}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleDownloadMissedPdf}
                  disabled={busy !== null}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-3 text-[13.5px] font-bold text-white shadow-xs transition hover:bg-rose-700 disabled:opacity-60"
                >
                  <Download className="h-4 w-4" />
                  <span>
                    {busy === 'missed'
                      ? 'Building Custom PDF…'
                      : 'Download Missed-Facts PDF (+ Answer Key)'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setStudioTab('designer')}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-[12.5px] font-semibold text-slate-700 hover:border-blue-600 hover:text-blue-600"
                >
                  Highlight Missed Facts on Main Chart →
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ==================== TAB 1: CHART DESIGNER & WHITEBOARD ==================== */
        <div className="grid gap-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 lg:grid-cols-[385px_1fr] lg:items-start">
          {/* Left Controls */}
          <div className="space-y-4">
            {/* Size & Layout */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="mb-1.5 text-[11.5px] font-bold tracking-wider text-slate-600 uppercase">Chart Size</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {([10, 12, 15, 20] as ChartSize[]).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({
                          ...prev,
                          size: sz,
                          masteredFactors: prev.masteredFactors.filter((n) => n <= sz),
                          fractionRows:
                            prev.fractionRows && prev.fractionRows[1] <= sz ? prev.fractionRows : null,
                        }))
                      }
                      className={`cursor-pointer rounded-lg border py-1.5 text-[12.5px] font-bold transition ${
                        config.size === sz
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {sz}×{sz}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1.5 text-[11.5px] font-bold tracking-wider text-slate-600 uppercase">Paper</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['letter', 'a4'] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setConfig((prev) => ({ ...prev, paper: p }))}
                      className={`cursor-pointer rounded-lg border py-1.5 text-[12.5px] font-bold transition ${
                        config.paper === p
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {p === 'letter' ? 'US Letter' : 'A4'}
                    </button>
                  ))}
                </div>
                <div className="mt-1.5 flex items-center gap-1">
                  <span className="text-[11px] font-semibold text-slate-500">Copies:</span>
                  {[1, 5, 10, 25].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setPageCopies(n)}
                      className={`flex-1 cursor-pointer rounded border py-0.5 text-[11.5px] font-semibold ${
                        pageCopies === n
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

            {/* Mode */}
            <div>
              <div className="mb-1.5 text-[11.5px] font-bold tracking-wider text-slate-600 uppercase">Sheet Mode</div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    ['completed', 'Completed'],
                    ['blank', 'Blank Quiz'],
                    ['quiz', 'Fill-in + Key'],
                  ] as [ChartMode, string][]
                ).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setConfig((prev) => ({ ...prev, mode: m }));
                      setQuizPreviewKey(false);
                      if (m !== 'completed' && previewMode === 'fractions') setPreviewMode('interactive');
                    }}
                    className={`cursor-pointer rounded-lg border py-1.5 text-[12.5px] font-bold transition ${
                      config.mode === m
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {config.mode === 'quiz' ? (
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-100 bg-blue-50/70 px-3 py-2">
                  <div className="flex items-center gap-1">
                    <span className="text-[11.5px] font-semibold text-slate-600">Blank:</span>
                    {([30, 50, 70] as const).map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => setConfig((prev) => ({ ...prev, quizMissingPct: pct }))}
                        className={`cursor-pointer rounded-md border px-2 py-0.5 text-[11.5px] font-bold ${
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
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-blue-200 bg-white px-2.5 py-0.5 text-[11.5px] font-bold text-blue-700 hover:bg-blue-100"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Shuffle
                  </button>
                </div>
              ) : null}
            </div>

            {/* Layout */}
            <div>
              <div className="mb-1.5 text-[11.5px] font-bold tracking-wider text-slate-600 uppercase">
                Page Layout (Notebook &amp; Desk Cut-Sheets)
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    ['full', 'Full Page'],
                    ['2up', '2-Up Half'],
                    ['4up', '4-Up Mini'],
                  ] as [ChartLayout, string][]
                ).map(([l, label]) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => {
                      setConfig((prev) => ({ ...prev, layout: l }));
                      if (l !== 'full' && previewMode === 'fractions') setPreviewMode('interactive');
                    }}
                    className={`cursor-pointer rounded-lg border py-1.5 text-[12px] font-bold transition ${
                      config.layout === l
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Theme */}
            <div>
              <div className="mb-1.5 text-[11.5px] font-bold tracking-wider text-slate-600 uppercase">Color Theme</div>
              <div className="grid grid-cols-4 gap-1.5">
                {(
                  [
                    ['rainbow', 'Rainbow'],
                    ['zebra', 'Zebra B&W'],
                    ['blue', 'Blue'],
                    ['bw', 'Plain B&W'],
                  ] as [ChartTheme, string][]
                ).map(([th, label]) => (
                  <button
                    key={th}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, theme: th }))}
                    className={`cursor-pointer rounded-lg border py-1.5 text-[11.5px] font-bold transition ${
                      config.theme === th
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* HOOK #1: SHRINK THE CHART ("144 -> 21/36" MASTERY FILTER) */}
            <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[11.5px] font-extrabold tracking-wide text-amber-900 uppercase">
                  <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                  Shrink the Chart (Hide Mastered)
                </span>
                <span className="shrink-0 whitespace-nowrap rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-amber-800 ring-1 ring-amber-200">
                  {stats.remaining}/{stats.total} left
                  {stats.eliminatedPct > 0 ? ` (-${stats.eliminatedPct}%)` : ''}
                </span>
              </div>

              <div className="mt-2 flex gap-1.5">
                <button
                  type="button"
                  onClick={toggleMagicFilter}
                  className={`flex-1 cursor-pointer rounded-lg border px-2.5 py-1.5 text-[12px] font-bold transition ${
                    isMagicFilterActive
                      ? 'border-amber-600 bg-amber-600 text-white'
                      : 'border-amber-300 bg-white text-amber-900 hover:bg-amber-100'
                  }`}
                >
                  {isMagicFilterActive
                    ? '✓ Easy (×1,2,5,10) + Mirror Hidden'
                    : 'Magic Filter: Hide ×1,2,5,10 + Mirror'}
                </button>
                {config.masteredFactors.length > 0 || config.hideMirror ? (
                  <button
                    type="button"
                    title="Reset all facts"
                    onClick={() => setConfig((prev) => ({ ...prev, masteredFactors: [], hideMirror: false }))}
                    className="cursor-pointer rounded-lg border border-amber-200 bg-white px-2 text-amber-800 hover:bg-amber-100"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>

              <div className="mt-2 flex flex-wrap gap-1">
                {Array.from({ length: Math.min(config.size, 12) }, (_, i) => i + 1).map((n) => {
                  const active = masteredSet.has(n);
                  return (
                    <button
                      key={n}
                      type="button"
                      onClick={() => toggleFactor(n)}
                      className={`cursor-pointer rounded-md border px-2 py-0.5 text-[11px] font-bold transition ${
                        active
                          ? 'border-slate-400 bg-slate-200 text-slate-500 line-through'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-amber-400'
                      }`}
                    >
                      ×{n}
                    </button>
                  );
                })}
              </div>

              <div className="mt-2.5 space-y-1.5 text-[12.5px] text-slate-700">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={config.hideMirror}
                    onChange={(e) => setConfig((prev) => ({ ...prev, hideMirror: e.target.checked }))}
                    className="rounded border-slate-300 text-blue-600"
                  />
                  <span>Half-Triangle Chart (Hide commutative mirror)</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={config.highlightSquares}
                    onChange={(e) => setConfig((prev) => ({ ...prev, highlightSquares: e.target.checked }))}
                    className="rounded border-slate-300 text-blue-600"
                  />
                  <span>Highlight Perfect Squares (1, 4, 9, 16…)</span>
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

            {/* Export Buttons */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={busy !== null}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-[14.5px] font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
              >
                <Download className="h-4 w-4" />
                <span>
                  {busy === 'pdf'
                    ? 'Building Vector PDF…'
                    : config.mode === 'quiz'
                      ? 'Download 2-Page PDF (Quiz + Answer Key)'
                      : pageCopies > 1
                        ? `Download Vector PDF (${pageCopies}p)`
                        : 'Download Vector PDF'}
                </span>
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  disabled={busy !== null}
                  title="300 DPI PNG with physical pHYs metadata — pastes at exact 1:1 width in Word & Google Docs"
                  className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[12.5px] font-semibold text-slate-700 hover:border-slate-300 hover:bg-slate-100 disabled:opacity-60"
                >
                  {busy === 'png' ? 'Exporting…' : 'PNG (Word/Docs)'}
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  disabled={busy !== null}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[12.5px] font-semibold text-slate-700 hover:border-slate-300 hover:bg-slate-100 disabled:opacity-60"
                >
                  <Printer className="h-3.5 w-3.5 text-slate-500" />
                  <span>{busy === 'print' ? 'Preparing…' : 'Print'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Live Whiteboard & Print Preview */}
          <div className="flex flex-col rounded-2xl border border-slate-200 bg-slate-100/80 p-4 sm:p-5">
            {/* Whiteboard Mode Toolbar */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {config.layout === 'full' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewMode('interactive');
                        setQuizPreviewKey(false);
                      }}
                      className={`cursor-pointer rounded-lg border px-3 py-1 text-[12px] font-bold ${
                        previewMode === 'interactive' && !quizPreviewKey
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      Area Model Whiteboard
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewMode('fractions');
                        setQuizPreviewKey(false);
                        setConfig((prev) => ({ ...prev, fractionRows: prev.fractionRows ?? [2, 3] }));
                      }}
                      className={`cursor-pointer rounded-lg border px-3 py-1 text-[12px] font-bold ${
                        previewMode === 'fractions' && !quizPreviewKey
                          ? 'border-amber-600 bg-amber-600 text-white'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      Equivalent Fractions
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewMode('pdf');
                        setQuizPreviewKey(false);
                      }}
                      className={`cursor-pointer rounded-lg border px-3 py-1 text-[12px] font-bold ${
                        previewMode === 'pdf' && !quizPreviewKey
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      Exact PDF Sheet
                    </button>
                  </>
                ) : (
                  <span className="rounded-lg bg-white px-3 py-1 text-[12px] font-bold text-slate-700">
                    Exact {config.layout === '2up' ? '2-Up Half-Page' : '4-Up Mini Desk Cards'} Print Preview
                  </span>
                )}
              </div>

              {config.mode === 'quiz' ? (
                <button
                  type="button"
                  onClick={() => setQuizPreviewKey((k) => !k)}
                  className={`cursor-pointer rounded-lg border px-3 py-1 text-[12px] font-bold ${
                    quizPreviewKey
                      ? 'border-rose-600 bg-rose-600 text-white'
                      : 'border-rose-200 bg-white text-rose-700 hover:bg-rose-50'
                  }`}
                >
                  {quizPreviewKey ? 'Showing: Page 2 Answer Key' : 'Preview Page 2 Answer Key'}
                </button>
              ) : null}
            </div>

            {/* Dynamic Live Teaching Readout Banner (Hook #2) */}
            {showInteractiveHtmlTable && previewMode === 'interactive' ? (
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-[13px]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-blue-600 px-2 py-0.5 font-extrabold text-white">
                    {hoveredCell.r} × {hoveredCell.c} = {hoveredCell.r * hoveredCell.c}
                  </span>
                  <span className="text-slate-600">
                    Area Model: <strong>{hoveredCell.r}</strong> rows × <strong>{hoveredCell.c}</strong> cols ={' '}
                    <strong>{hoveredCell.r * hoveredCell.c}</strong> unit squares
                  </span>
                </div>
                <span className="text-[11.5px] font-medium text-slate-400">
                  Hover or tap any cell to visualize area
                </span>
              </div>
            ) : null}

            {showInteractiveHtmlTable && previewMode === 'fractions' ? (
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-[13px]">
                <div className="flex flex-wrap items-center gap-1.5 font-bold text-amber-950">
                  <span>Equivalent Fractions (Rows {activeFractionPair[0]} &amp; {activeFractionPair[1]}):</span>
                  <span className="font-mono text-blue-800">
                    {[1, 2, 3, 4, 5, 6]
                      .map((k) => `${activeFractionPair[0] * k}/${activeFractionPair[1] * k}`)
                      .join(' = ')}{' '}
                    …
                  </span>
                </div>
                <span className="text-[11.5px] text-amber-800">Click any two left-side row numbers to compare</span>
              </div>
            ) : null}

            {/* Live Paper Sheet Canvas */}
            <div className="flex flex-col items-center justify-center">
              {showInteractiveHtmlTable ? (
                <div className="w-full max-w-[660px] rounded-lg border border-slate-200 bg-white p-4 shadow-[0_14px_34px_-14px_rgba(15,23,42,0.28)] sm:p-5">
                  {config.showHeader ? (
                    <div className="mb-2 flex justify-between text-[11.5px] text-slate-500">
                      <span>Name: _______________________</span>
                      <span>Date: ____________</span>
                    </div>
                  ) : null}
                  <div className="mb-3 text-center text-[15px] font-extrabold text-slate-900">
                    {config.size} × {config.size}{' '}
                    {config.mode === 'blank'
                      ? 'Blank Multiplication Chart'
                      : config.mode === 'quiz'
                        ? `Practice Quiz (${config.quizMissingPct}% Blank)`
                        : 'Multiplication Chart'}
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full table-fixed border-collapse text-center select-none">
                      <thead>
                        <tr>
                          <th className="border border-slate-900 bg-slate-900 py-1 text-[11px] font-extrabold text-white">
                            ×
                          </th>
                          {Array.from({ length: config.size }, (_, idx) => idx + 1).map((c) => {
                            const inArea = previewMode === 'interactive' && c <= hoveredCell.c;
                            return (
                              <th
                                key={c}
                                className={`border border-slate-700 py-1 font-extrabold text-white transition ${
                                  config.size >= 20 ? 'text-[9px]' : config.size >= 15 ? 'text-[10px]' : 'text-[11.5px]'
                                } ${
                                  previewMode === 'interactive' && c === hoveredCell.c
                                    ? 'bg-amber-500'
                                    : inArea
                                      ? 'bg-blue-700'
                                      : config.theme === 'bw' || config.theme === 'zebra'
                                        ? 'bg-slate-800'
                                        : 'bg-blue-600'
                                }`}
                              >
                                {c}
                              </th>
                            );
                          })}
                        </tr>
                      </thead>
                      <tbody>
                        {Array.from({ length: config.size }, (_, rIdx) => rIdx + 1).map((r) => {
                          const isFracNum = previewMode === 'fractions' && r === activeFractionPair[0];
                          const isFracDen = previewMode === 'fractions' && r === activeFractionPair[1];
                          return (
                            <tr key={r}>
                              <th
                                onClick={() => {
                                  if (previewMode === 'fractions') handleFractionRowPick(r);
                                  else toggleFactor(r);
                                }}
                                title={
                                  previewMode === 'fractions'
                                    ? `Click to compare Row ${r} in Equivalent Fractions`
                                    : `Click to toggle Row ×${r} mastered`
                                }
                                className={`cursor-pointer border border-slate-700 py-1 font-extrabold text-white transition ${
                                  config.size >= 20 ? 'text-[9px]' : config.size >= 15 ? 'text-[10px]' : 'text-[11.5px]'
                                } ${
                                  isFracNum
                                    ? 'bg-amber-500'
                                    : isFracDen
                                      ? 'bg-sky-600'
                                      : previewMode === 'interactive' && r === hoveredCell.r
                                        ? 'bg-amber-500'
                                        : masteredSet.has(r)
                                          ? 'bg-slate-400 line-through'
                                          : config.theme === 'bw' || config.theme === 'zebra'
                                            ? 'bg-slate-800 hover:bg-slate-700'
                                            : 'bg-blue-600 hover:bg-blue-700'
                                }`}
                              >
                                {r}
                              </th>
                              {Array.from({ length: config.size }, (_, cIdx) => cIdx + 1).map((c) => {
                                const hiddenMirror = config.hideMirror && c > r;
                                const mastered = isCellMastered(r, c, masteredSet);
                                const isMissed = missedSet.has(factKey(r, c)) || missedSet.has(factKey(c, r));
                                const blank = isQuizBlankCell(r, c, effectiveConfig, masteredSet, missedSet, false);
                                const inArea =
                                  previewMode === 'interactive' && r <= hoveredCell.r && c <= hoveredCell.c;
                                const isExact =
                                  previewMode === 'interactive' && r === hoveredCell.r && c === hoveredCell.c;

                                let cellBg = 'bg-white';
                                if (hiddenMirror) cellBg = 'bg-slate-50';
                                else if (isExact) cellBg = 'bg-blue-600 text-white font-extrabold';
                                else if (isFracNum) cellBg = 'bg-amber-200 font-bold text-slate-900';
                                else if (isFracDen) cellBg = 'bg-sky-200 font-bold text-slate-900';
                                else if (previewMode === 'fractions') cellBg = 'bg-slate-50 text-slate-300';
                                else if (inArea) cellBg = 'bg-blue-100/90 text-blue-950 font-semibold';
                                else if (isMissed) cellBg = 'bg-rose-100 font-extrabold text-rose-800';
                                else if (mastered) cellBg = 'bg-slate-100 text-slate-300';
                                else if (config.highlightSquares && r === c)
                                  cellBg = config.theme === 'bw' ? 'bg-slate-200 font-bold' : 'bg-yellow-200 font-bold';
                                else if (config.theme === 'rainbow')
                                  cellBg = PASTEL_ROW_BG[(r - 1) % PASTEL_ROW_BG.length];
                                else if (config.theme === 'zebra' && r % 2 === 0) cellBg = 'bg-slate-100';
                                else if (config.theme === 'blue' && r % 2 === 0) cellBg = 'bg-blue-50/70';

                                return (
                                  <td
                                    key={c}
                                    onMouseEnter={() => {
                                      if (!hiddenMirror) setHoveredCell({ r, c });
                                    }}
                                    onClick={() => {
                                      if (!hiddenMirror) setHoveredCell({ r, c });
                                    }}
                                    className={`border border-slate-300 py-1 transition-colors ${
                                      config.size >= 20
                                        ? 'text-[9px]'
                                        : config.size >= 15
                                          ? 'text-[10.5px]'
                                          : 'text-[12px]'
                                    } ${cellBg}`}
                                  >
                                    {hiddenMirror || blank ? '\u00A0' : r * c}
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <SheetPreview
                  scene={activeVectorScene}
                  widthPx={config.layout === '2up' ? 540 : 420}
                  heightPx={Math.round(
                    ((config.layout === '2up' ? 540 : 420) * activeVectorScene.heightMm) / activeVectorScene.widthMm,
                  )}
                  clipId={`mult-${config.size}-${config.layout}-${quizPreviewKey ? 'key' : 'sheet'}`}
                  className="max-w-full rounded shadow-[0_14px_34px_-14px_rgba(15,23,42,0.28)]"
                />
              )}
              <span className="mt-3 text-[12px] font-medium text-slate-500">{activeVectorScene.info}</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
