'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { FileText } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import {
  LINE_COLORS,
  PAPERS,
  buildGridScene,
  type GridConfig,
  type PaperId,
  type PresetPageDefinition,
} from '@/lib/grid';
import { ExportButtons } from './ExportButtons';
import { PrintableSheet, SheetPreview } from './SheetPreview';

const DEFAULT_SPACING_CHOICES = [
  { label: '1/4 in', mm: 6.35 },
  { label: '5 mm', mm: 5 },
  { label: '1 cm', mm: 10 },
  { label: '1/2 in', mm: 12.7 },
];

export function PresetTemplateClient({ preset }: { preset: PresetPageDefinition }) {
  const [paper, setPaper] = useState<PaperId>(preset.config.paper ?? 'letter');
  const [sizeMm, setSizeMm] = useState<number>(preset.config.sizeMm ?? 6.35);
  const [color, setColor] = useState<string>(preset.config.color ?? '#93C5FD');
  const [styleId, setStyleId] = useState<string>(preset.config.styleId ?? 'square');
  const [calibration, setCalibration] = useState<boolean>(false);

  const spacingChoices = preset.spacingChoices ?? DEFAULT_SPACING_CHOICES;

  const config: GridConfig = useMemo(
    () => ({
      styleId,
      sizeMm,
      paper,
      orient: preset.config.orient ?? 'p',
      color,
      weight: 0.85,
      major: preset.config.major ?? true,
      header: false,
      calibration,
    }),
    [preset.config.orient, preset.config.major, styleId, paper, sizeMm, color, calibration],
  );

  const scene = useMemo(() => buildGridScene(config), [config]);

  const previewScale = 2.0;
  const previewW = Math.round(scene.widthMm * previewScale);
  const previewH = Math.round(scene.heightMm * previewScale);

  const generatorUrl = `/?style=${encodeURIComponent(config.styleId)}&size=${config.sizeMm}&paper=${config.paper}&color=${encodeURIComponent(config.color)}#generator`;

  return (
    <>
      <PrintableSheet scene={scene} />

      <div className="mt-8 grid gap-7 lg:grid-cols-[1.5fr_1fr] print:hidden">
        <div className="stage-dots grid place-items-center rounded-[18px] border border-slate-200 p-6 sm:p-9">
          <SheetPreview
            scene={scene}
            widthPx={previewW}
            heightPx={previewH}
            clipId={`preset-${preset.slug}`}
            className="max-w-full shadow-[0_1px_2px_rgba(15,23,42,0.06),0_14px_34px_-10px_rgba(15,23,42,0.28)]"
          />
        </div>

        <aside className="flex flex-col gap-5 self-start rounded-[18px] border border-slate-200 bg-white p-6 shadow-[0_20px_40px_-24px_rgba(15,23,42,0.2)] lg:sticky lg:top-20">
          {preset.variants && preset.variants.length > 0 ? (
            <div>
              <span className="mb-2 block text-[12px] font-semibold tracking-wider text-slate-600 uppercase">
                Template Layout
              </span>
              <div className="flex flex-wrap gap-2">
                {preset.variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setStyleId(v.styleId);
                      if (v.sizeMm) setSizeMm(v.sizeMm);
                      trackEvent('select_template', { style_id: v.styleId, page_path: `/${preset.slug}` });
                    }}
                    className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-[13px] transition ${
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
            <span className="mb-2 block text-[12px] font-semibold tracking-wider text-slate-600 uppercase">
              Paper
            </span>
            <div className="flex flex-wrap gap-2">
              {(['letter', 'a4', 'legal'] as const).map((pid) => (
                <button
                  key={pid}
                  type="button"
                  onClick={() => setPaper(pid)}
                  className={`cursor-pointer rounded-full border px-4 py-1.5 text-[14px] transition ${
                    paper === pid
                      ? 'border-blue-600 bg-blue-50 font-semibold text-blue-600'
                      : 'border-slate-200 bg-white font-medium text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {PAPERS[pid].name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="mb-2 block text-[12px] font-semibold tracking-wider text-slate-600 uppercase">
              Spacing
            </span>
            <div className="flex flex-wrap gap-2">
              {spacingChoices.map((sc) => (
                <button
                  key={sc.label}
                  type="button"
                  onClick={() => setSizeMm(sc.mm)}
                  className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-[13.5px] transition ${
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
            <span className="mb-2 block text-[12px] font-semibold tracking-wider text-slate-600 uppercase">
              Line Color
            </span>
            <div className="flex flex-wrap gap-2.5">
              {LINE_COLORS.slice(0, 5).map((lc) => {
                const selected = color.toLowerCase() === lc.hex.toLowerCase();
                return (
                  <button
                    key={lc.hex}
                    type="button"
                    aria-label={lc.name}
                    onClick={() => setColor(lc.hex)}
                    style={{ backgroundColor: lc.hex }}
                    className={`h-7 w-7 cursor-pointer rounded-full border-2 border-white transition ${
                      selected ? 'ring-2 ring-blue-600' : 'ring-1 ring-slate-200 hover:scale-105'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-[13.5px] text-slate-700">
            <input
              type="checkbox"
              checked={calibration}
              onChange={(e) => setCalibration(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Include 50 mm / 1 in ruler check
          </label>

          <ExportButtons
            scene={scene}
            config={config}
            fileStem={preset.slug}
            title={preset.h1}
            stacked
          />

          {(preset.extraStaticPdfs && preset.extraStaticPdfs.length > 0) ||
          (preset.staticPdfLetter && preset.staticPdfA4) ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[13px]">
              <div className="flex items-start gap-2.5">
                {preset.previewImage ? (
                  <img
                    src={preset.previewImage}
                    alt={preset.previewAlt ?? `${preset.breadcrumb} preview`}
                    width={34}
                    height={44}
                    className="mt-0.5 shrink-0 rounded border border-slate-200 bg-white object-cover"
                  />
                ) : (
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                )}
                <div className="min-w-0">
                  <span className="block font-semibold text-slate-700">Direct PDF (no JS)</span>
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
                          US Letter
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
                          A4
                        </a>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          <div className="flex items-center justify-between text-[13.5px]">
            <span className="text-slate-500">True vector scale</span>
            <Link href={generatorUrl} className="font-semibold text-blue-600 hover:underline">
              Customize in Generator →
            </Link>
          </div>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-slate-200 pt-4 text-[13.5px]">
            <dt className="text-slate-400">Grid</dt>
            <dd className="text-right font-semibold text-slate-800">{scene.info}</dd>
            <dt className="text-slate-400">Paper</dt>
            <dd className="text-right font-semibold text-slate-800">{PAPERS[paper].label}</dd>
            <dt className="text-slate-400">Margin</dt>
            <dd className="text-right font-semibold text-slate-800">
              {paper === 'a4' || paper === 'a3' ? '10 mm' : '0.5 in (12.7 mm)'}
            </dd>
            <dt className="text-slate-400">Format</dt>
            <dd className="text-right font-semibold text-slate-800">Vector PDF / PNG / SVG</dd>
            <dt className="text-slate-400">License</dt>
            <dd className="text-right font-semibold text-slate-800">Free personal &amp; classroom</dd>
          </dl>
        </aside>
      </div>
    </>
  );
}
