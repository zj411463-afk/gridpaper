'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { FileText, Package } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import {
  LINE_COLORS,
  MARGIN_PRESETS,
  PAPERS,
  buildGridScene,
  formatMarginLabel,
  getMarginMm,
  type GridConfig,
  type HeaderSlot,
  type MarginPreset,
  type Orientation,
  type PaperId,
  type PresetPageDefinition,
} from '@/lib/grid';
import { ExportButtons, MobileStickyExportBar } from './ExportButtons';
import { NameDateControls } from './NameDateControls';
import { PrintableSheet, SheetPreview } from './SheetPreview';

const DEFAULT_SPACING_CHOICES = [
  { label: '1/4 in', mm: 6.35 },
  { label: '5 mm', mm: 5 },
  { label: '1 cm', mm: 10 },
  { label: '1/2 in', mm: 12.7 },
];

const PAPER_PILLS: { id: PaperId; short: string }[] = [
  { id: 'letter', short: 'Letter' },
  { id: 'a4', short: 'A4' },
  { id: 'a5', short: 'A5' },
  { id: 'tabloid', short: '11×17' },
  { id: 'remarkable', short: 'reMarkable' },
  { id: 'ipad', short: 'iPad' },
];

const PAGE_COPY_CHOICES = [1, 5, 10, 25] as const;

const OPACITY_CHOICES = [
  { label: 'Faint 45%', value: 0.45 },
  { label: 'Soft 75%', value: 0.75 },
  { label: '100%', value: 1 },
] as const;

export function PresetTemplateClient({ preset }: { preset: PresetPageDefinition }) {
  const [paper, setPaper] = useState<PaperId>(preset.config.paper ?? 'letter');
  const [orient, setOrient] = useState<Orientation>(preset.config.orient ?? 'p');
  const [marginPreset, setMarginPreset] = useState<MarginPreset>(
    preset.config.marginMm === 3 ? 'full' : 'standard',
  );
  const [sizeMm, setSizeMm] = useState<number>(preset.config.sizeMm ?? 6.35);
  const [color, setColor] = useState<string>(preset.config.color ?? '#93C5FD');
  const [styleId, setStyleId] = useState<string>(preset.config.styleId ?? 'square');
  const [pageCount, setPageCount] = useState<number>(1);
  const [showName, setShowName] = useState<boolean>(false);
  const [showDate, setShowDate] = useState<boolean>(false);
  const [namePos, setNamePos] = useState<HeaderSlot>('top-left');
  const [datePos, setDatePos] = useState<HeaderSlot>('top-right');
  const [nameValue, setNameValue] = useState<string>('');
  const [dateValue, setDateValue] = useState<string>('');
  const [bindingMargin, setBindingMargin] = useState<boolean>(false);
  const [duplexMirror, setDuplexMirror] = useState<boolean>(false);
  const [twoUpA5, setTwoUpA5] = useState<boolean>(false);
  const [opacity, setOpacity] = useState<number>(1);
  const [quadrantLabels, setQuadrantLabels] = useState<boolean>(false);
  const [calibration, setCalibration] = useState<boolean>(false);

  const spacingChoices = preset.spacingChoices ?? DEFAULT_SPACING_CHOICES;
  const marginMm = getMarginMm(paper, marginPreset);
  const supportsQuadrantLabels =
    styleId === 'coord4' || styleId === 'coord4blank' || styleId === 'coord10' || styleId === 'coord20';

  const config: GridConfig = useMemo(
    () => ({
      styleId,
      sizeMm,
      paper,
      orient,
      color,
      weight: preset.config.weight ?? 0.85,
      major: preset.config.major ?? true,
      header: showName || showDate,
      showName,
      showDate,
      namePos,
      datePos,
      nameValue: nameValue.trim() ? nameValue : undefined,
      dateValue: dateValue.trim() ? dateValue : undefined,
      calibration,
      bindingMargin,
      duplexMirror: bindingMargin && duplexMirror,
      twoUpA5: (paper === 'a4' || paper === 'letter') && twoUpA5,
      opacity,
      quadrantLabels: supportsQuadrantLabels && quadrantLabels,
      marginMm,
    }),
    [
      preset.config.major,
      preset.config.weight,
      styleId,
      paper,
      orient,
      sizeMm,
      color,
      showName,
      showDate,
      namePos,
      datePos,
      nameValue,
      dateValue,
      calibration,
      bindingMargin,
      duplexMirror,
      twoUpA5,
      opacity,
      supportsQuadrantLabels,
      quadrantLabels,
      marginMm,
    ],
  );

  const scene = useMemo(() => buildGridScene(config), [config]);
  const evenScene = useMemo(() => {
    if (!config.bindingMargin || !config.duplexMirror || pageCount <= 1 || config.twoUpA5) {
      return undefined;
    }
    return buildGridScene({ ...config, bindingSide: 'right' });
  }, [config, pageCount]);

  const previewSize = useMemo(() => {
    const isWide = scene.widthMm > scene.heightMm;
    const maxW = isWide ? 560 : 420;
    const maxH = 540;
    const scale = Math.min(maxW / scene.widthMm, maxH / scene.heightMm);
    return {
      width: Math.round(scene.widthMm * scale),
      height: Math.round(scene.heightMm * scale),
    };
  }, [scene.widthMm, scene.heightMm]);

  const activeColorName =
    LINE_COLORS.find((lc) => lc.hex.toLowerCase() === color.toLowerCase())?.name ?? color.toUpperCase();

  const generatorUrl = `/?style=${encodeURIComponent(config.styleId)}&size=${config.sizeMm}&paper=${config.paper}&orient=${config.orient}&margin=${marginPreset}&color=${encodeURIComponent(config.color)}${bindingMargin ? '&bind=1' : ''}${quadrantLabels && supportsQuadrantLabels ? '&quad=1' : ''}${pageCount > 1 ? `&pages=${pageCount}` : ''}#generator`;

  const fileStem = useMemo(() => {
    let stem = preset.slug;
    if (preset.config.styleId && styleId !== preset.config.styleId) {
      stem += `-${styleId}`;
    }
    if (marginPreset !== 'standard') {
      stem += `-${marginPreset}`;
    }
    return stem;
  }, [preset.slug, preset.config.styleId, styleId, marginPreset]);

  return (
    <>
      <PrintableSheet scene={scene} />

      <div className="mt-7 grid gap-7 lg:grid-cols-[1.45fr_1fr] print:hidden">
        <div className="stage-dots flex flex-col items-center justify-center rounded-[18px] border border-slate-200 p-5 sm:p-8">
          <div className="mb-3.5 flex w-full items-center justify-between text-[12.5px] text-slate-500">
            <span className="font-medium text-slate-700">
              {PAPERS[paper].name} · {orient === 'l' ? 'Landscape' : 'Portrait'} · {scene.info}
            </span>
            <span>1:1 Vector Scale</span>
          </div>
          <SheetPreview
            scene={scene}
            widthPx={previewSize.width}
            heightPx={previewSize.height}
            clipId={`preset-${preset.slug}`}
            className="max-w-full shadow-[0_1px_2px_rgba(15,23,42,0.06),0_14px_34px_-10px_rgba(15,23,42,0.28)]"
          />
        </div>

        <aside className="flex flex-col gap-4 self-start rounded-[18px] border border-slate-200 bg-white p-5 sm:p-6 shadow-[0_20px_40px_-24px_rgba(15,23,42,0.2)] lg:sticky lg:top-20">
          {preset.variants && preset.variants.length > 0 ? (
            <div>
              <span className="mb-1.5 block text-[12px] font-semibold tracking-wider text-slate-600 uppercase">
                Template Layout
              </span>
              <div className="flex flex-wrap gap-1.5">
                {preset.variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setStyleId(v.styleId);
                      if (v.sizeMm) setSizeMm(v.sizeMm);
                      trackEvent('select_template', { style_id: v.styleId, page_path: `/${preset.slug}` });
                    }}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-[12.5px] transition ${
                      styleId === v.styleId
                        ? 'border-blue-600 bg-blue-50 font-semibold text-blue-600'
                        : 'border-slate-200 bg-white font-medium text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div>
            <span className="mb-1.5 block text-[12px] font-semibold tracking-wider text-slate-600 uppercase">
              Paper Size
            </span>
            <div className="flex flex-wrap gap-1.5">
              {PAPER_PILLS.map((pp) => (
                <button
                  key={pp.id}
                  type="button"
                  onClick={() => setPaper(pp.id)}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-[12.5px] transition ${
                    paper === pp.id
                      ? 'border-blue-600 bg-blue-50 font-semibold text-blue-600'
                      : 'border-slate-200 bg-white font-medium text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {pp.short}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block text-[12px] font-semibold tracking-wider text-slate-600 uppercase">
                Orientation
              </span>
              <div className="grid grid-cols-2 rounded-[10px] border border-slate-200 bg-slate-50 p-0.5">
                {(
                  [
                    { v: 'p', label: 'Portrait' },
                    { v: 'l', label: 'Landscape' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.v}
                    type="button"
                    onClick={() => setOrient(opt.v)}
                    className={`cursor-pointer rounded-[7px] py-1 text-[12.5px] transition ${
                      orient === opt.v ? 'bg-white font-semibold text-slate-900 shadow-xs' : 'font-medium text-slate-600'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-[12px] font-semibold tracking-wider text-slate-600 uppercase">
                Margins
              </span>
              <div className="grid grid-cols-3 rounded-[10px] border border-slate-200 bg-slate-50 p-0.5">
                {MARGIN_PRESETS.map((mp) => (
                  <button
                    key={mp.id}
                    type="button"
                    onClick={() => setMarginPreset(mp.id)}
                    className={`cursor-pointer rounded-[7px] py-1 text-[11.5px] transition ${
                      marginPreset === mp.id
                        ? 'bg-white font-semibold text-slate-900 shadow-xs'
                        : 'font-medium text-slate-600'
                    }`}
                  >
                    {mp.shortLabel}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block text-[12px] font-semibold tracking-wider text-slate-600 uppercase">
                Spacing
              </span>
              <div className="flex flex-wrap gap-1.5">
                {spacingChoices.map((sc) => (
                  <button
                    key={sc.label}
                    type="button"
                    onClick={() => setSizeMm(sc.mm)}
                    className={`cursor-pointer rounded-full border px-2.5 py-1 text-[12.5px] transition ${
                      Math.abs(sizeMm - sc.mm) < 0.05
                        ? 'border-blue-600 bg-blue-50 font-semibold text-blue-600'
                        : 'border-slate-200 bg-white font-medium text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {sc.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-[12px] font-semibold tracking-wider text-slate-600 uppercase">
                PDF Pages (Class Set)
              </span>
              <div className="grid grid-cols-4 rounded-[10px] border border-slate-200 bg-slate-50 p-0.5">
                {PAGE_COPY_CHOICES.map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setPageCount(cnt)}
                    className={`cursor-pointer rounded-[7px] py-1 text-[12px] transition ${
                      pageCount === cnt ? 'bg-white font-semibold text-slate-900 shadow-xs' : 'font-medium text-slate-600'
                    }`}
                  >
                    {cnt}p
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-[12px]">
              <span className="font-semibold tracking-wider text-slate-600 uppercase">Line Color &amp; Opacity</span>
              <span className="font-medium text-slate-500">
                {activeColorName} · {Math.round(opacity * 100)}%
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                {LINE_COLORS.map((lc) => {
                  const selected = color.toLowerCase() === lc.hex.toLowerCase();
                  return (
                    <button
                      key={lc.hex}
                      type="button"
                      aria-label={lc.name}
                      title={lc.name}
                      onClick={() => setColor(lc.hex)}
                      style={{ backgroundColor: lc.hex }}
                      className={`h-6 w-6 cursor-pointer rounded-full border-2 border-white transition ${
                        selected ? 'ring-2 ring-blue-600' : 'ring-1 ring-slate-200 hover:scale-105'
                      }`}
                    />
                  );
                })}
              </div>
              <div className="grid grid-cols-3 rounded-[9px] border border-slate-200 bg-slate-50 p-0.5 text-[11px]">
                {OPACITY_CHOICES.map((oc) => (
                  <button
                    key={oc.label}
                    type="button"
                    onClick={() => setOpacity(oc.value)}
                    className={`cursor-pointer rounded-[6px] px-2 py-0.5 transition ${
                      Math.abs(opacity - oc.value) < 0.02
                        ? 'bg-white font-semibold text-slate-900 shadow-xs'
                        : 'font-medium text-slate-600'
                    }`}
                  >
                    {oc.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2.5">
            <NameDateControls
              compact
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

          <div className="flex flex-wrap gap-x-4 gap-y-2 text-[13px] text-slate-700">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={bindingMargin}
                onChange={(e) => {
                  setBindingMargin(e.target.checked);
                  if (!e.target.checked) setDuplexMirror(false);
                }}
                className="h-4 w-4 rounded accent-blue-600"
              />
              3-hole punch (+15 mm)
            </label>
            {bindingMargin && pageCount > 1 ? (
              <label className="flex cursor-pointer items-center gap-2 font-medium text-blue-700">
                <input
                  type="checkbox"
                  checked={duplexMirror}
                  onChange={(e) => setDuplexMirror(e.target.checked)}
                  className="h-4 w-4 rounded accent-blue-600"
                />
                Mirror even pages
              </label>
            ) : null}
            {paper === 'a4' || paper === 'letter' ? (
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={twoUpA5}
                  onChange={(e) => setTwoUpA5(e.target.checked)}
                  className="h-4 w-4 rounded accent-blue-600"
                />
                2-Up {paper === 'a4' ? 'A5' : 'Half-Letter'} cut-sheet
              </label>
            ) : null}
            {supportsQuadrantLabels ? (
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={quadrantLabels}
                  onChange={(e) => setQuadrantLabels(e.target.checked)}
                  className="h-4 w-4 rounded accent-blue-600"
                />
                Quadrant I–IV labels
              </label>
            ) : null}
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={calibration}
                onChange={(e) => setCalibration(e.target.checked)}
                className="h-4 w-4 rounded accent-blue-600"
              />
              50 mm / 1 in ruler check
            </label>
          </div>

          <ExportButtons
            scene={scene}
            evenScene={evenScene}
            config={config}
            fileStem={config.twoUpA5 ? `${fileStem}-2up` : fileStem}
            title={preset.h1}
            pageCount={pageCount}
            stacked
          />

          {preset.slug === 'coordinate-plane' ? (
            <a
              href="/pdfs/coordinate-plane-teacher-pack-letter.pdf"
              download
              onClick={() =>
                trackEvent('download_pdf', {
                  style_id: 'coord_teacher_pack',
                  paper: 'letter',
                  size_mm: 6.35,
                  source: 'static_pack',
                })
              }
              className="flex items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/75 px-3.5 py-2.5 text-[12.5px] transition hover:border-blue-400 hover:bg-blue-50"
            >
              <span className="flex items-center gap-2.5">
                <Package className="h-4 w-4 shrink-0 text-blue-600" />
                <span>
                  <strong className="block text-slate-900">Free 10-Page Coordinate Teacher Pack</strong>
                  <span className="text-slate-600">−10 to 10, Blank, 1st-Quad, 4-Up, 6-Up &amp; Numbered</span>
                </span>
              </span>
              <span className="shrink-0 font-bold text-blue-600">PDF ↓</span>
            </a>
          ) : null}

          {(preset.extraStaticPdfs && preset.extraStaticPdfs.length > 0) ||
          (preset.staticPdfLetter && preset.staticPdfA4) ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[12.5px]">
              <div className="flex items-start gap-2.5">
                {preset.previewImage ? (
                  <img
                    src={preset.previewImage}
                    alt={preset.previewAlt ?? `${preset.breadcrumb} preview`}
                    width={34}
                    height={44}
                    loading="lazy"
                    className="mt-0.5 shrink-0 rounded border border-slate-200 bg-white object-cover"
                  />
                ) : (
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                )}
                <div className="min-w-0">
                  <span className="block font-semibold text-slate-700">Instant Static PDFs (no JS)</span>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-blue-600">
                    {preset.extraStaticPdfs && preset.extraStaticPdfs.length > 0 ? (
                      preset.extraStaticPdfs.map((item) => (
                        <a
                          key={item.href}
                          href={item.href}
                          download
                          onClick={() =>
                            trackEvent('download_pdf', {
                              style_id: item.styleId ?? styleId,
                              paper: item.href.includes('-a4') ? 'a4' : 'letter',
                              size_mm: sizeMm,
                              source: 'static_link',
                            })
                          }
                          className="font-semibold hover:underline"
                        >
                          {item.label}
                        </a>
                      ))
                    ) : (
                      <>
                        <a
                          href={preset.staticPdfLetter}
                          download
                          onClick={() =>
                            trackEvent('download_pdf', {
                              style_id: styleId,
                              paper: 'letter',
                              size_mm: sizeMm,
                              source: 'static_link',
                            })
                          }
                          className="font-semibold hover:underline"
                        >
                          US Letter (8.5×11)
                        </a>
                        <span className="text-slate-300">·</span>
                        <a
                          href={preset.staticPdfA4}
                          download
                          onClick={() =>
                            trackEvent('download_pdf', {
                              style_id: styleId,
                              paper: 'a4',
                              size_mm: sizeMm,
                              source: 'static_link',
                            })
                          }
                          className="font-semibold hover:underline"
                        >
                          A4 (210×297)
                        </a>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          <div className="flex items-center justify-between text-[13px]">
            <span className="text-slate-500">Custom spacing, header &amp; weight</span>
            <Link href={generatorUrl} className="font-semibold text-blue-600 hover:underline">
              Open in Generator →
            </Link>
          </div>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-slate-200 pt-3.5 text-[13px]">
            <dt className="text-slate-400">Grid Output</dt>
            <dd className="text-right font-semibold text-slate-800">{scene.info}</dd>
            <dt className="text-slate-400">Paper Size</dt>
            <dd className="text-right font-semibold text-slate-800">{PAPERS[paper].label}</dd>
            <dt className="text-slate-400">Margin</dt>
            <dd className="text-right font-semibold text-slate-800">
              {formatMarginLabel(paper, marginPreset, bindingMargin, duplexMirror && pageCount > 1)}
            </dd>
            <dt className="text-slate-400">Export Format</dt>
            <dd className="text-right font-semibold text-slate-800">Vector PDF (1–50p) / 300 DPI PNG / SVG</dd>
            <dt className="text-slate-400">License</dt>
            <dd className="text-right font-semibold text-slate-800">CC0 1.0 (Free personal, classroom &amp; commercial)</dd>
          </dl>
        </aside>
      </div>

      <MobileStickyExportBar
        scene={scene}
        evenScene={evenScene}
        config={config}
        fileStem={config.twoUpA5 ? `${fileStem}-2up` : fileStem}
        title={preset.h1}
        pageCount={pageCount}
      />
    </>
  );
}
