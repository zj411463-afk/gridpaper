'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { triggerBlobDownload } from '@/lib/grid/download';
import { trackEvent } from '@/lib/analytics';
import {
  DEFAULT_SECTION_TITLES,
  EINK_CONTRAST_PRESETS,
  EINK_DEVICES,
  NOTEBOOK_TEMPLATES,
  type EinkDeviceId,
  type HyperlinkedNotebookConfig,
  type NotebookTemplateId,
  type TabSide,
} from '@/lib/grid/einkPresets';

type PreviewView = { kind: 'cover' } | { kind: 'index' } | { kind: 'section'; sectionIdx: number; pageNum: number };

export function EinkNotebookStudio({
  initialDevice = 'remarkable2',
  customH1,
  customLead,
}: {
  initialDevice?: EinkDeviceId;
  customH1?: string;
  customLead?: string;
} = {}) {
  const [device, setDevice] = useState<EinkDeviceId>(initialDevice);
  const [template, setTemplate] = useState<NotebookTemplateId>('dot5');
  const [title, setTitle] = useState<string>('2027 Digital Notebook');
  const [subtitle, setSubtitle] = useState<string>('Minimalist Hyperlinked Grid · Zero Lag');
  const [sectionCount, setSectionCount] = useState<6 | 8 | 12>(8);
  const [pagesPerSection, setPagesPerSection] = useState<4 | 8 | 10>(8);
  const [sectionTitles, setSectionTitles] = useState<string[]>(DEFAULT_SECTION_TITLES);
  const [blankIndexTitles, setBlankIndexTitles] = useState<boolean>(false);
  const [tabSide, setTabSide] = useState<TabSide>('right');
  const [contrastIdx, setContrastIdx] = useState<number>(0);
  const [preview, setPreview] = useState<PreviewView>({ kind: 'section', sectionIdx: 0, pageNum: 1 });
  const [busy, setBusy] = useState<boolean>(false);

  const devSpec = EINK_DEVICES[device];
  const contrast = EINK_CONTRAST_PRESETS[contrastIdx] ?? EINK_CONTRAST_PRESETS[0];
  const totalPages = 2 + sectionCount * pagesPerSection;

  const config = useMemo<HyperlinkedNotebookConfig>(
    () => ({
      device,
      template,
      title,
      subtitle,
      sectionCount,
      pagesPerSection,
      sectionTitles: sectionTitles.slice(0, sectionCount),
      blankIndexTitles,
      tabSide,
      lineColor: contrast.line,
      accentColor: contrast.accent,
    }),
    [device, template, title, subtitle, sectionCount, pagesPerSection, sectionTitles, blankIndexTitles, tabSide, contrast],
  );

  const handleDownloadPdf = async () => {
    setBusy(true);
    try {
      const { generateHyperlinkedNotebookPdfBytes } = await import('@/lib/grid/hyperlinkedPdf');
      const bytes = await generateHyperlinkedNotebookPdfBytes(config);
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
      triggerBlobDownload(blob, `mmgrid-hyperlinked-${device}-${template}-${totalPages}p.pdf`);
      trackEvent('download_pdf', { style_id: `eink_${template}`, paper: device, size_mm: 5, source: 'eink_studio' });
    } finally {
      setBusy(false);
    }
  };

  const safeSectionIdx =
    preview.kind === 'section' ? Math.min(preview.sectionIdx, sectionCount - 1) : 0;
  const safePageNum =
    preview.kind === 'section' ? Math.min(preview.pageNum, pagesPerSection) : 1;

  // Render live interactive SVG mockup of Cover / Index / Section page with clickable tabs!
  const previewW = 360;
  const previewH = Math.round((previewW * devSpec.heightMm) / devSpec.widthMm);
  const tabW = 24;
  const contentLeft = tabSide === 'left' ? tabW + 12 : 16;
  const contentRight = tabSide === 'right' ? previewW - tabW - 12 : previewW - 16;
  const tabX = tabSide === 'right' ? previewW - tabW : 0;

  return (
    <section className="mx-auto max-w-[1240px] px-5 pt-7 pb-14 sm:px-7">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-block rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-white uppercase">
              100% Free · No Sign-Up · Interactive PDF Links
            </span>
            <span className="text-[12px] text-slate-500">Exact device aspect ratio · Ultra-lightweight vector PDF</span>
          </div>
          <h1 className="mt-2 text-[28px] leading-[1.12] font-extrabold tracking-[-0.03em] text-slate-900 sm:text-[36px]">
            {customH1 ?? 'Free Hyperlinked E-Ink & GoodNotes Notebook Builder'}
          </h1>
          <p className="mt-2 max-w-[720px] text-[15px] leading-relaxed text-slate-600">
            {customLead ?? (
              <>
                Stop buying blind-box Etsy PDFs that lag or leave ugly black bars. Pick your exact device (
                <strong>reMarkable 2, Paper Pro, Kindle Scribe, Supernote, iPad</strong>), customize clickable tabs
                &amp; section names, test every hyperlink live right here, and download a crisp vector PDF free.
              </>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadPdf}
          disabled={busy}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-[14px] font-bold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-60"
        >
          <Download className="h-4 w-4" />
          <span>{busy ? 'Building PDF…' : `Download ${totalPages}-Page Hyperlinked PDF`}</span>
        </button>
      </div>

      {/* Step 1: Exact Device Selector */}
      <div className="mb-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
        {(Object.keys(EINK_DEVICES) as EinkDeviceId[]).map((id) => {
          const d = EINK_DEVICES[id];
          const active = device === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setDevice(id)}
              className={`flex cursor-pointer flex-col items-start rounded-xl border px-3.5 py-2.5 text-left transition ${
                active
                  ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                  : 'border-slate-200 bg-white text-slate-900 hover:border-slate-400'
              }`}
            >
              <span className="text-[13px] font-bold">{d.shortName}</span>
              <span className={`mt-0.5 text-[11px] ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                {d.widthMm}×{d.heightMm} mm
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[430px_1fr] lg:items-start">
        {/* Left Controls */}
        <div className="min-w-0 space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          {/* Template Grid Style */}
          <div>
            <span className="block text-[12px] font-bold tracking-wide text-slate-700 uppercase">1. Inner Page Grid Style</span>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {NOTEBOOK_TEMPLATES.map((t) => {
                const active = template === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setTemplate(t.id);
                      if (preview.kind !== 'section') setPreview({ kind: 'section', sectionIdx: 0, pageNum: 1 });
                    }}
                    className={`cursor-pointer rounded-xl border px-3 py-2 text-left transition ${
                      active
                        ? 'border-blue-600 bg-blue-50/80 ring-1 ring-blue-600'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <span className={`block text-[12.5px] font-bold ${active ? 'text-blue-700' : 'text-slate-900'}`}>
                      {t.label}
                    </span>
                    <span className="block text-[11px] text-slate-500">{t.badge}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Structure: Tabs, Pages/Section, Left/Right Handed */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="eink-tabs" className="block text-[12px] font-semibold text-slate-700">
                Clickable Tabs
              </label>
              <select
                id="eink-tabs"
                value={sectionCount}
                onChange={(e) => setSectionCount(Number(e.target.value) as 6 | 8 | 12)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[13px] font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
              >
                <option value={6}>6 Sections</option>
                <option value={8}>8 Sections</option>
                <option value={12}>12 Sections</option>
              </select>
            </div>

            <div>
              <label htmlFor="eink-pps" className="block text-[12px] font-semibold text-slate-700">
                Pages / Tab
              </label>
              <select
                id="eink-pps"
                value={pagesPerSection}
                onChange={(e) => setPagesPerSection(Number(e.target.value) as 4 | 8 | 10)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[13px] font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
              >
                <option value={4}>4 pages ({2 + sectionCount * 4}p)</option>
                <option value={8}>8 pages ({2 + sectionCount * 8}p)</option>
                <option value={10}>10 pages ({2 + sectionCount * 10}p)</option>
              </select>
            </div>

            <div>
              <label htmlFor="eink-side" className="block text-[12px] font-semibold text-slate-700">
                Tab Edge
              </label>
              <select
                id="eink-side"
                value={tabSide}
                onChange={(e) => setTabSide(e.target.value as TabSide)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[13px] font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
              >
                <option value="right">Right Edge</option>
                <option value="left">Left Edge (Lefty)</option>
              </select>
            </div>
          </div>

          {/* E-Ink Contrast & Accent */}
          <div>
            <span className="block text-[12px] font-semibold text-slate-700">E-Ink Line Contrast &amp; Tab Theme</span>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {EINK_CONTRAST_PRESETS.map((preset, idx) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => setContrastIdx(idx)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[12px] font-medium transition ${
                    contrastIdx === idx
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <span className="h-3 w-3 rounded-full border border-white/40" style={{ backgroundColor: preset.line }} />
                  <span>{preset.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Cover Title & Subtitle */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <label htmlFor="eink-title" className="block text-[12px] font-semibold text-slate-700">
                Cover Title
              </label>
              <input
                id="eink-title"
                type="text"
                maxLength={36}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[13px] text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="eink-sub" className="block text-[12px] font-semibold text-slate-700">
                Cover Subtitle
              </label>
              <input
                id="eink-sub"
                type="text"
                maxLength={48}
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[13px] text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Blank Write-In Index Option (for handwriting section titles with stylus) */}
          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-[12.5px] font-semibold text-slate-800">
            <input
              type="checkbox"
              checked={blankIndexTitles}
              onChange={(e) => setBlankIndexTitles(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-slate-900"
            />
            <span>Leave Index rows blank (handwrite section names with stylus)</span>
          </label>

          {/* Editable Section Names (Collapsible so UI stays super clean) */}
          {!blankIndexTitles ? (
          <details className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
            <summary className="cursor-pointer text-[12.5px] font-bold text-slate-800">
              Customize {sectionCount} Section Titles (Master Index)
            </summary>
            <div className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {Array.from({ length: sectionCount }).map((_, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <span className="w-5 text-[11px] font-bold text-slate-500">{String(idx + 1).padStart(2, '0')}</span>
                  <input
                    type="text"
                    maxLength={28}
                    value={sectionTitles[idx] ?? ''}
                    onChange={(e) => {
                      const next = [...sectionTitles];
                      next[idx] = e.target.value;
                      setSectionTitles(next);
                    }}
                    className="min-w-0 flex-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[12px] text-slate-800 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </details>
          ) : null}

          {/* Primary Download CTA */}
          <div className="border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={busy}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-[14px] font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
            >
              <Download className="h-4 w-4" />
              <span>{busy ? 'Generating Vector PDF…' : `Download ${totalPages}-Page Hyperlinked PDF (Free)`}</span>
            </button>
            <p className="mt-2 text-center text-[11.5px] text-slate-500">
              {devSpec.name} · {devSpec.note} · Compact vector PDF (zero e-ink lag)
            </p>
          </div>
        </div>

        {/* Right Interactive Live Preview (Test Hyperlinks BEFORE Downloading!) */}
        <div className="min-w-0 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5 sm:p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="block text-[13px] font-bold text-slate-900">
                  Interactive Live Preview — Click any tab or index row to test links
                </span>
                <span className="text-[11.5px] text-slate-500">
                  Exact {devSpec.widthMm} × {devSpec.heightMm} mm ratio · {totalPages} total pages
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[12px] font-semibold">
                <button
                  type="button"
                  onClick={() => setPreview({ kind: 'cover' })}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 transition ${
                    preview.kind === 'cover'
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                  }`}
                >
                  Cover
                </button>
                <button
                  type="button"
                  onClick={() => setPreview({ kind: 'index' })}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 transition ${
                    preview.kind === 'index'
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                  }`}
                >
                  Index
                </button>
                <button
                  type="button"
                  onClick={() => setPreview({ kind: 'section', sectionIdx: safeSectionIdx, pageNum: 1 })}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 transition ${
                    preview.kind === 'section'
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                  }`}
                >
                  Grid Page
                </button>
              </div>
            </div>

            {/* Simulated E-Ink / Tablet Bezel */}
            <div className="flex justify-center">
              <div className="rounded-2xl border-[6px] border-slate-800 bg-white shadow-[0_18px_38px_-14px_rgba(15,23,42,0.35)]">
                <svg
                  viewBox={`0 0 ${previewW} ${previewH}`}
                  width={previewW}
                  height={previewH}
                  className="block h-auto w-full max-w-[360px] select-none"
                  role="img"
                  aria-label="Interactive hyperlinked notebook preview"
                >
                  <rect x={0} y={0} width={previewW} height={previewH} fill="#FFFFFF" />

                  {/* COVER PREVIEW */}
                  {preview.kind === 'cover' ? (
                    <g>
                      <rect
                        x={24}
                        y={24}
                        width={previewW - 48}
                        height={previewH - 48}
                        fill="none"
                        stroke={contrast.accent}
                        strokeWidth={1.6}
                      />
                      <rect x={44} y={108} width={44} height={4.5} fill={contrast.accent} />
                      <text
                        x={44}
                        y={142}
                        fontSize={Math.max(11.5, Math.min(20, Math.floor(420 / Math.max(18, (title || 'Digital Notebook').length))))}
                        fontWeight={700}
                        fill="#0F172A"
                      >
                        {title || 'Digital Notebook'}
                      </text>
                      <text
                        x={44}
                        y={164}
                        fontSize={Math.max(8, Math.min(10.5, Math.floor(440 / Math.max(36, (subtitle || devSpec.name).length))))}
                        fill="#64748B"
                      >
                        {subtitle || devSpec.name}
                      </text>
                      <g
                        onClick={() => setPreview({ kind: 'index' })}
                        className="cursor-pointer"
                      >
                        <rect x={44} y={196} width={128} height={26} rx={2} fill={contrast.accent} />
                        <text x={56} y={213} fontSize={10.5} fontWeight={700} fill="#FFFFFF">
                          Open Master Index →
                        </text>
                      </g>
                      <text x={44} y={previewH - 40} fontSize={8.5} fill="#64748B">
                        MMGrid.com · {devSpec.name} · {totalPages} pages
                      </text>
                    </g>
                  ) : null}

                  {/* SIDEBAR TABS (shown on Index & Section pages) */}
                  {preview.kind !== 'cover' ? (
                    <g>
                      {Array.from({ length: sectionCount + 1 }).map((_, idx) => {
                        const slotCount = sectionCount + 1;
                        const topPad = 14;
                        const usableH = previewH - 28;
                        const gap = 3;
                        const slotH = (usableH - gap * (slotCount - 1)) / slotCount;
                        const y = topPad + idx * (slotH + gap);
                        const isIdx = idx === 0;
                        const isActive =
                          (isIdx && preview.kind === 'index') ||
                          (!isIdx && preview.kind === 'section' && safeSectionIdx === idx - 1);
                        return (
                          <g
                            key={idx}
                            onClick={() =>
                              isIdx
                                ? setPreview({ kind: 'index' })
                                : setPreview({ kind: 'section', sectionIdx: idx - 1, pageNum: 1 })
                            }
                            className="cursor-pointer"
                          >
                            <rect
                              x={tabX}
                              y={y}
                              width={tabW}
                              height={slotH}
                              fill={isActive ? contrast.accent : '#F1F5F9'}
                              stroke={isActive ? contrast.accent : '#CBD5E1'}
                              strokeWidth={0.8}
                            />
                            <text
                              x={tabX + tabW / 2}
                              y={y + slotH / 2 + 3.2}
                              textAnchor="middle"
                              fontSize={isIdx ? 7.5 : 8.5}
                              fontWeight={700}
                              fill={isActive ? '#FFFFFF' : '#0F172A'}
                            >
                              {isIdx ? 'IDX' : String(idx).padStart(2, '0')}
                            </text>
                          </g>
                        );
                      })}
                    </g>
                  ) : null}

                  {/* MASTER INDEX PREVIEW */}
                  {preview.kind === 'index' ? (
                    <g>
                      <text x={contentLeft} y={36} fontSize={14} fontWeight={800} fill="#0F172A">
                        MASTER INDEX
                      </text>
                      <text x={contentLeft} y={50} fontSize={8.5} fill="#64748B">
                        {sectionCount} Sections · {pagesPerSection} pages each · Click any row
                      </text>
                      <line x1={contentLeft} y1={58} x2={contentRight} y2={58} stroke={contrast.accent} strokeWidth={1.2} />

                      {Array.from({ length: sectionCount }).map((_, s) => {
                        const rowH = Math.min(29, (previewH - 96) / sectionCount);
                        const y = 66 + s * rowH;
                        const num = String(s + 1).padStart(2, '0');
                        const secName = blankIndexTitles ? '' : (sectionTitles[s] ?? '').trim() || `Section ${num}`;
                        const startPg = 3 + s * pagesPerSection;
                        return (
                          <g
                            key={s}
                            onClick={() => setPreview({ kind: 'section', sectionIdx: s, pageNum: 1 })}
                            className="cursor-pointer"
                          >
                            <rect x={contentLeft} y={y} width={contentRight - contentLeft} height={rowH - 2} fill="transparent" />
                            <rect x={contentLeft} y={y + 4} width={20} height={Math.min(16, rowH - 8)} fill={contrast.accent} />
                            <text
                              x={contentLeft + 10}
                              y={y + 4 + Math.min(16, rowH - 8) / 2 + 3}
                              textAnchor="middle"
                              fontSize={8}
                              fontWeight={700}
                              fill="#FFFFFF"
                            >
                              {num}
                            </text>
                            <text x={contentLeft + 27} y={y + rowH / 2 + 2} fontSize={9.5} fontWeight={600} fill="#0F172A">
                              {secName.slice(0, 26)}
                            </text>
                            <text x={contentRight} y={y + rowH / 2 + 2} textAnchor="end" fontSize={8} fill="#64748B">
                              p. {startPg}
                            </text>
                            <line
                              x1={contentLeft}
                              y1={y + rowH - 1}
                              x2={contentRight}
                              y2={y + rowH - 1}
                              stroke="#E2E8F0"
                              strokeWidth={0.7}
                            />
                          </g>
                        );
                      })}
                    </g>
                  ) : null}

                  {/* SECTION GRID PAGE PREVIEW */}
                  {preview.kind === 'section' ? (
                    <g>
                      <text x={contentLeft} y={24} fontSize={9.5} fontWeight={700} fill="#0F172A">
                        {String(safeSectionIdx + 1).padStart(2, '0')} {blankIndexTitles ? '' : (sectionTitles[safeSectionIdx] ?? '').trim() || `Section ${safeSectionIdx + 1}`}
                      </text>
                      <text x={contentRight} y={24} textAnchor="end" fontSize={8} fill="#64748B">
                        Page {safePageNum} / {pagesPerSection}
                      </text>
                      <line x1={contentLeft} y1={30} x2={contentRight} y2={30} stroke="#CBD5E1" strokeWidth={0.8} />

                      {/* Crisp Template Pattern inside [contentLeft..contentRight] x [38..previewH-26] */}
                      {(() => {
                        const gx0 = contentLeft;
                        const gy0 = 38;
                        const gx1 = contentRight;
                        const gy1 = previewH - 26;
                        const gw = gx1 - gx0;
                        const gh = gy1 - gy0;
                        const elems: React.ReactNode[] = [];

                        if (template === 'dot5' || template === 'dot3') {
                          const step = template === 'dot5' ? 11.5 : 7.5;
                          const r = template === 'dot5' ? 0.9 : 0.65;
                          for (let x = gx0 + 4; x <= gx1 - 2; x += step) {
                            for (let y = gy0 + 4; y <= gy1 - 2; y += step) {
                              elems.push(<circle key={`d-${x}-${y}`} cx={x} cy={y} r={r} fill={contrast.line} />);
                            }
                          }
                        } else if (template === 'grid5') {
                          const step = 11.5;
                          let i = 0;
                          for (let x = gx0; x <= gx1; x += step, i++) {
                            elems.push(
                              <line
                                key={`gv-${i}`}
                                x1={x}
                                y1={gy0}
                                x2={x}
                                y2={gy1}
                                stroke={contrast.line}
                                strokeWidth={i % 5 === 0 ? 0.85 : 0.45}
                                strokeOpacity={i % 5 === 0 ? 0.9 : 0.5}
                              />,
                            );
                          }
                          let j = 0;
                          for (let y = gy0; y <= gy1; y += step, j++) {
                            elems.push(
                              <line
                                key={`gh-${j}`}
                                x1={gx0}
                                y1={y}
                                x2={gx1}
                                y2={y}
                                stroke={contrast.line}
                                strokeWidth={j % 5 === 0 ? 0.85 : 0.45}
                                strokeOpacity={j % 5 === 0 ? 0.9 : 0.5}
                              />,
                            );
                          }
                        } else if (template === 'cornell') {
                          const cueX = gx0 + gw * 0.28;
                          const topY = gy0 + 16;
                          const sumY = gy1 - gh * 0.17;
                          for (let x = cueX + 11; x <= gx1; x += 11) {
                            elems.push(<line key={`cv-${x}`} x1={x} y1={topY} x2={x} y2={sumY} stroke={contrast.line} strokeWidth={0.4} strokeOpacity={0.45} />);
                          }
                          for (let y = topY + 11; y <= sumY; y += 11) {
                            elems.push(<line key={`ch-${y}`} x1={cueX} y1={y} x2={gx1} y2={y} stroke={contrast.line} strokeWidth={0.4} strokeOpacity={0.45} />);
                          }
                          for (let y = sumY + 13; y <= gy1 - 2; y += 13) {
                            elems.push(<line key={`cs-${y}`} x1={gx0} y1={y} x2={gx1} y2={y} stroke={contrast.line} strokeWidth={0.4} strokeOpacity={0.45} />);
                          }
                          elems.push(<line key="c-top" x1={gx0} y1={topY} x2={gx1} y2={topY} stroke={contrast.line} strokeWidth={1.1} />);
                          elems.push(<line key="c-div1" x1={cueX} y1={topY} x2={cueX} y2={sumY} stroke={contrast.line} strokeWidth={1.1} />);
                          elems.push(<line key="c-div2" x1={gx0} y1={sumY} x2={gx1} y2={sumY} stroke={contrast.line} strokeWidth={1.1} />);
                          elems.push(<text key="c-l0" x={gx0 + 2} y={topY - 4} fontSize={6.5} fontWeight={700} fill={contrast.line} opacity={0.8}>TOPIC / DATE</text>);
                          elems.push(<text key="c-l1" x={gx0 + 2} y={topY + 9} fontSize={6.5} fontWeight={700} fill={contrast.line} opacity={0.8}>CUES</text>);
                          elems.push(<text key="c-l2" x={cueX + 4} y={topY + 9} fontSize={6.5} fontWeight={700} fill={contrast.line} opacity={0.8}>NOTES</text>);
                          elems.push(<text key="c-l3" x={gx0 + 2} y={sumY + 9} fontSize={6.5} fontWeight={700} fill={contrast.line} opacity={0.8}>SUMMARY</text>);
                        } else if (template === 'iso') {
                          const s = 14;
                          const dx = (s * Math.sqrt(3)) / 2;
                          const slope = Math.tan(Math.PI / 6);
                          for (let x = gx0; x <= gx1; x += dx) {
                            elems.push(<line key={`iv-${x}`} x1={x} y1={gy0} x2={x} y2={gy1} stroke={contrast.line} strokeWidth={0.45} strokeOpacity={0.55} />);
                          }
                          for (let b = gy0 - gw * slope; b <= gy1 + gw * slope; b += s) {
                            elems.push(<line key={`id1-${b}`} x1={gx0} y1={b} x2={gx1} y2={b + gw * slope} stroke={contrast.line} strokeWidth={0.45} strokeOpacity={0.55} clipPath="url(#eink-grid-clip)" />);
                            elems.push(<line key={`id2-${b}`} x1={gx0} y1={b} x2={gx1} y2={b - gw * slope} stroke={contrast.line} strokeWidth={0.45} strokeOpacity={0.55} clipPath="url(#eink-grid-clip)" />);
                          }
                        } else {
                          for (let y = gy0 + 14; y <= gy1; y += 14) {
                            elems.push(<line key={`l-${y}`} x1={gx0} y1={y} x2={gx1} y2={y} stroke={contrast.line} strokeWidth={0.55} strokeOpacity={0.7} />);
                          }
                        }
                        return (
                          <>
                            <defs>
                              <clipPath id="eink-grid-clip">
                                <rect x={gx0} y={gy0} width={gw} height={gh} />
                              </clipPath>
                            </defs>
                            {elems}
                          </>
                        );
                      })()}

                      {/* Bottom clickable Prev / Index / Next preview links */}
                      <text
                        x={contentLeft}
                        y={previewH - 10}
                        fontSize={8}
                        fill="#64748B"
                        className="cursor-pointer"
                        onClick={() => setPreview({ kind: 'index' })}
                      >
                        Index
                      </text>
                      <text
                        x={contentRight - 36}
                        y={previewH - 10}
                        textAnchor="end"
                        fontSize={8}
                        fill={safePageNum > 1 ? '#334155' : '#CBD5E1'}
                        className={safePageNum > 1 ? 'cursor-pointer' : ''}
                        onClick={() =>
                          safePageNum > 1 && setPreview({ kind: 'section', sectionIdx: safeSectionIdx, pageNum: safePageNum - 1 })
                        }
                      >
                        &lt; Prev
                      </text>
                      <text
                        x={contentRight}
                        y={previewH - 10}
                        textAnchor="end"
                        fontSize={8}
                        fill={safePageNum < pagesPerSection ? '#334155' : '#CBD5E1'}
                        className={safePageNum < pagesPerSection ? 'cursor-pointer' : ''}
                        onClick={() =>
                          safePageNum < pagesPerSection &&
                          setPreview({ kind: 'section', sectionIdx: safeSectionIdx, pageNum: safePageNum + 1 })
                        }
                      >
                        Next &gt;
                      </text>
                    </g>
                  ) : null}
                </svg>
              </div>
            </div>
          </div>

          {/* Built-in Zero-Confusion Setup Tips (Solves top GoodNotes & E-Ink complaints!) */}
          <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-[12.5px] sm:grid-cols-2">
            <div>
              <h2 className="font-bold text-slate-900">reMarkable / Supernote / Kindle Scribe</h2>
              <p className="mt-1 leading-relaxed text-slate-600">
                Import the PDF via the reMarkable desktop/mobile app, Send to Kindle, or USB transfer. Tap any sidebar tab (<code className="rounded bg-slate-100 px-1">IDX</code>, <code className="rounded bg-slate-100 px-1">01–12</code>) with your finger or stylus to jump instantly.
              </p>
            </div>
            <div>
              <h2 className="font-bold text-slate-900">GoodNotes / Notability Tip</h2>
              <p className="mt-1 leading-relaxed text-slate-600">
                To click hyperlinked tabs in GoodNotes, toggle <strong>Read-Only mode</strong> (tap the Pen icon off) — or long-press a tab in edit mode and tap <em>Open Link</em>.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[12.5px] text-slate-500">
            <Link href="/dot-grid-paper" className="font-semibold text-blue-600 hover:underline">
              Single-Sheet Printable Dot Grid →
            </Link>
            <Link href="/online-graph-paper" className="font-semibold text-slate-700 hover:underline">
              Draw on Online Graph Paper Board →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
