'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { trackEvent } from '@/lib/analytics';
import { ExportButtons, MobileStickyExportBar } from './ExportButtons';
import { NameDateControls } from './NameDateControls';
import { PrintableSheet, SheetPreview } from './SheetPreview';
import {
  LINE_COLORS,
  PAPERS,
  buildGridScene,
  findStyleById,
  getMarginMm,
  type GridConfig,
  type HeaderSlot,
  type MarginPreset,
  type PaperId,
} from '@/lib/grid';

const TEACHER_PRESETS = [
  {
    id: 'coord20',
    label: '-20 to 20 Plane',
    badge: '40×40 Algebra',
    sizeMm: 5,
    desc: 'Extended -20 to +20 numbered axes with bold 5-unit gridlines.',
  },
  {
    id: 'coordtrig',
    label: 'Trig -2π to 2π',
    badge: 'π/2 Radians',
    sizeMm: 6.35,
    desc: 'Trigonometry plane with -3π/2, -π, -π/2, π/2, π, 3π/2 ticks.',
  },
  {
    id: 'unitcircle',
    label: 'Unit Circle Quiz',
    badge: '16 Angles Blank',
    sizeMm: 6.35,
    desc: 'Blank trig unit circle (0°–360°) with degree, radian & (cos, sin) fill-in blanks.',
  },
  {
    id: 'coord10',
    label: '-10 to 10 Plane',
    badge: '20×20 Classic',
    sizeMm: 6.35,
    desc: 'Standard middle & high school -10 to +10 coordinate grid.',
  },
  {
    id: 'coord4blank',
    label: 'Blank X/Y Axes',
    badge: 'Custom Scale',
    sizeMm: 6.35,
    desc: 'Unnumbered 4-quadrant axes so students label their own scale.',
  },
  {
    id: 'coordmulti',
    label: '6 Grids / Page',
    badge: 'Quiz Sheet',
    sizeMm: 5,
    desc: 'Six mini coordinate planes per sheet for homework & quizzes.',
  },
] as const;

const PAPER_OPTIONS: { id: PaperId; label: string }[] = [
  { id: 'letter', label: 'US Letter (8.5 × 11 in)' },
  { id: 'a4', label: 'A4 (210 × 297 mm)' },
];

export function TeacherWorksheetStudio() {
  const [styleId, setStyleId] = useState<string>('coord20');
  const [sizeMm, setSizeMm] = useState<number>(5);
  const [paper, setPaper] = useState<PaperId>('letter');
  const [marginPreset, setMarginPreset] = useState<MarginPreset>('standard');
  const [color, setColor] = useState<string>('#64748B');
  const [copierMode, setCopierMode] = useState<boolean>(true);
  const [showName, setShowName] = useState<boolean>(true);
  const [showDate, setShowDate] = useState<boolean>(true);
  const [namePos, setNamePos] = useState<HeaderSlot>('top-left');
  const [datePos, setDatePos] = useState<HeaderSlot>('top-right');
  const [nameValue, setNameValue] = useState<string>('');
  const [dateValue, setDateValue] = useState<string>('');
  const [headerTitle, setHeaderTitle] = useState<string>('');
  const [quadrantLabels, setQuadrantLabels] = useState<boolean>(true);
  const [bindingMargin, setBindingMargin] = useState<boolean>(false);
  const [duplexMirror, setDuplexMirror] = useState<boolean>(false);
  const [pageCount, setPageCount] = useState<number>(1);

  const supportsQuadrantLabels = styleId === 'coord4' || styleId === 'coord4blank' || styleId === 'coord10' || styleId === 'coord20';
  const activePreset = TEACHER_PRESETS.find((p) => p.id === styleId) ?? TEACHER_PRESETS[0];
  const activeStyle = useMemo(() => findStyleById(styleId), [styleId]);

  const config = useMemo<GridConfig>(
    () => ({
      styleId,
      sizeMm,
      paper,
      orient: 'p',
      color: copierMode ? '#1E293B' : color,
      weight: copierMode ? 1.05 : 0.85,
      major: true,
      header: showName || showDate,
      showName,
      showDate,
      namePos,
      datePos,
      nameValue: nameValue.trim() ? nameValue : undefined,
      dateValue: dateValue.trim() ? dateValue : undefined,
      headerTitle: headerTitle.trim() ? headerTitle : undefined,
      quadrantLabels: supportsQuadrantLabels ? quadrantLabels : false,
      bindingMargin,
      duplexMirror: bindingMargin ? duplexMirror : false,
      marginMm: getMarginMm(paper, marginPreset),
    }),
    [styleId, sizeMm, paper, color, copierMode, showName, showDate, namePos, datePos, nameValue, dateValue, headerTitle, supportsQuadrantLabels, quadrantLabels, bindingMargin, duplexMirror, marginPreset],
  );

  const scene = useMemo(() => buildGridScene(config), [config]);
  const evenScene = useMemo(
    () => (config.bindingMargin && config.duplexMirror ? buildGridScene({ ...config, bindingSide: 'right' }) : undefined),
    [config],
  );

  return (
    <>
      <section className="mx-auto max-w-[1240px] px-5 pt-7 pb-14 sm:px-7 print:hidden">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-block rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-blue-700 uppercase">
              Teacher Studio · 100% Free
            </span>
            <span className="text-[12px] text-slate-500">No sign-up · No watermark · Classroom photocopy ready</span>
          </div>
          <h1 className="mt-2 text-[28px] leading-[1.12] font-extrabold tracking-[-0.03em] text-slate-900 sm:text-[36px]">
            Teacher Coordinate Plane &amp; Trig Worksheet Maker
          </h1>
          <p className="mt-2 max-w-[680px] text-[15px] leading-relaxed text-slate-600">
            Generate crisp, exact-scale math worksheets with <strong>Name / Date / Class</strong> headers, <strong>-20 to 20</strong> algebra planes, <strong>-2π to 2π</strong> trig axes, 6-up quizzes, and 1–50 page class sets in 1 click.
          </p>
        </div>

        <a
          href="/pdfs/coordinate-plane-teacher-pack-letter.pdf"
          download
          onClick={() => trackEvent('download_pdf', { style_id: 'coord_teacher_pack', paper: 'letter', size_mm: 6.35, source: 'teacher_studio_static' })}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-[13.5px] font-bold text-blue-700 shadow-xs transition hover:bg-blue-100"
        >
          <span>↓</span>
          <span>10-Page Teacher Pack PDF</span>
        </a>
      </div>

      {/* 1-Click Classroom Worksheet Presets */}
      <div className="mb-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {TEACHER_PRESETS.map((preset) => {
          const active = styleId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setStyleId(preset.id);
                setSizeMm(preset.sizeMm);
                trackEvent('select_template', { style_id: preset.id, page_path: '/teacher-worksheets' });
              }}
              className={`flex cursor-pointer flex-col items-start rounded-xl border px-3 py-2.5 text-left transition ${
                active
                  ? 'border-blue-600 bg-blue-50/80 ring-1 ring-blue-600'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span className={`text-[13px] font-bold ${active ? 'text-blue-700' : 'text-slate-900'}`}>{preset.label}</span>
              <span className="mt-0.5 text-[11px] font-medium text-slate-500">{preset.badge}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[400px_1fr] lg:items-start">
        {/* Left Controls */}
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-[15px] font-bold text-slate-900">Worksheet Settings</h2>
          <p className="mt-1 text-[12.5px] text-slate-500">{activePreset.desc}</p>

          <div className="mt-4 space-y-4">
            {/* Paper & Margins */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="tw-paper" className="block text-[12px] font-semibold text-slate-700">
                  Paper Size
                </label>
                <select
                  id="tw-paper"
                  value={paper}
                  onChange={(e) => setPaper(e.target.value as PaperId)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[13px] font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
                >
                  {PAPER_OPTIONS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="tw-margin" className="block text-[12px] font-semibold text-slate-700">
                  Page Margins
                </label>
                <select
                  id="tw-margin"
                  value={marginPreset}
                  onChange={(e) => setMarginPreset(e.target.value as MarginPreset)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[13px] font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
                >
                  <option value="standard">Standard (0.5&quot; / 10 mm)</option>
                  <option value="narrow">Narrow (1/4&quot; / 6 mm)</option>
                  <option value="full">Full Page (3 mm)</option>
                </select>
              </div>
            </div>

            {/* Classroom Checkboxes */}
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <label className="flex cursor-pointer items-center gap-2.5 text-[13px] font-semibold text-slate-800">
                <input
                  type="checkbox"
                  checked={copierMode}
                  onChange={(e) => setCopierMode(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                <span>Photocopier High-Contrast Black (won&apos;t fade on Xerox)</span>
              </label>

              <div className="border-t border-slate-200/80 pt-2">
                <NameDateControls
                  showName={showName}
                  showDate={showDate}
                  namePos={namePos}
                  datePos={datePos}
                  nameValue={nameValue}
                  dateValue={dateValue}
                  onChange={(next) => {
                    setShowName(next.showName);
                    setShowDate(next.showDate);
                    setNamePos(next.namePos);
                    setDatePos(next.datePos);
                    setNameValue(next.nameValue);
                    setDateValue(next.dateValue);
                  }}
                />
              </div>

              <div className="pt-1">
                <input
                  type="text"
                  maxLength={60}
                  value={headerTitle}
                  onChange={(e) => setHeaderTitle(e.target.value)}
                  placeholder="Optional worksheet title (e.g. Algebra 1 — Unit 4 Quiz)"
                  aria-label="Optional worksheet title"
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[12.5px] text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
              </div>

              {supportsQuadrantLabels ? (
                <label className="flex cursor-pointer items-center gap-2.5 text-[13px] font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={quadrantLabels}
                    onChange={(e) => setQuadrantLabels(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600"
                  />
                  <span>Label Quadrants I, II, III, IV</span>
                </label>
              ) : null}

              <label className="flex cursor-pointer items-center gap-2.5 text-[13px] font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={bindingMargin}
                  onChange={(e) => setBindingMargin(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                <span>3-hole binder margin (+15 mm)</span>
              </label>

              {bindingMargin ? (
                <label className="ml-6 flex cursor-pointer items-center gap-2 text-[12.5px] font-medium text-slate-600">
                  <input
                    type="checkbox"
                    checked={duplexMirror}
                    onChange={(e) => setDuplexMirror(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                  />
                  <span>Mirror odd/even pages for double-sided printing</span>
                </label>
              ) : null}
            </div>

            {/* Class Set Copies */}
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="tw-pages" className="text-[12px] font-semibold text-slate-700">
                  Class Set Pages (Multi-Page PDF)
                </label>
                <span className="text-[12px] font-bold text-blue-600">{pageCount} {pageCount === 1 ? 'page' : 'pages'}</span>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {[1, 5, 10, 25, 30].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setPageCount(n)}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[12px] font-semibold transition ${
                      pageCount === n
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {n}p
                  </button>
                ))}
              </div>
            </div>

            {/* Ink Color */}
            <div>
              <span className="block text-[12px] font-semibold text-slate-700">Grid Line Color (Copy-Machine Friendly)</span>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                {LINE_COLORS.map((col) => (
                  <button
                    key={col.hex}
                    type="button"
                    title={col.name}
                    aria-label={col.name}
                    onClick={() => {
                      setCopierMode(false);
                      setColor(col.hex);
                    }}
                    style={{ backgroundColor: col.hex }}
                    className={`h-6 w-6 cursor-pointer rounded-full border transition ${
                      color === col.hex ? 'scale-110 border-slate-900 ring-2 ring-blue-500 ring-offset-1' : 'border-slate-300'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Export Buttons */}
            <div className="border-t border-slate-100 pt-4">
              <ExportButtons
                scene={scene}
                evenScene={evenScene}
                config={config}
                pageCount={pageCount}
                fileStem={`mmgrid-teacher-${styleId}`}
                title={`${activeStyle.name} Worksheet`}
              />
            </div>

            <div className="flex items-center justify-between pt-1 text-[12px] text-slate-500">
              <Link href="/coordinate-plane" className="font-semibold text-blue-600 hover:underline">
                Coordinate Plane →
              </Link>
              <Link href="/centimeter-graph-paper" className="font-semibold text-slate-700 hover:underline">
                1 cm Metric Grid →
              </Link>
              <Link href="/#generator" className="hover:text-slate-800 hover:underline">
                All 48 Templates →
              </Link>
            </div>
          </div>
        </div>

        {/* Right Live Preview */}
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-slate-50/80 p-5 sm:p-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
            <span className="font-bold text-slate-900">
              Live Worksheet Preview · {activePreset.label}
            </span>
            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 font-medium text-slate-600">
              {PAPERS[paper].label} · {scene.info}
            </span>
          </div>
          <div className="flex justify-center">
            <SheetPreview
              scene={scene}
              widthPx={440}
              heightPx={Math.round((440 * scene.heightMm) / scene.widthMm)}
              clipId={`teacher-${styleId}`}
              className="w-full max-w-[440px] rounded-sm shadow-[0_14px_34px_-14px_rgba(15,23,42,0.28)]"
            />
          </div>
        </div>
      </div>

      <MobileStickyExportBar
        scene={scene}
        evenScene={evenScene}
        config={config}
        pageCount={pageCount}
        fileStem={`mmgrid-teacher-${styleId}`}
        title={`${activeStyle.name} Worksheet`}
      />
      </section>
      <PrintableSheet scene={scene} />
    </>
  );
}
