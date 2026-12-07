'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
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

const SPACING_CHOICES = [
  { label: '5 mm', mm: 5 },
  { label: '1 cm', mm: 10 },
  { label: '1/4 in', mm: 6.35 },
  { label: '1/5 in', mm: 5.08 },
] as const;

export function PresetTemplateClient({ preset }: { preset: PresetPageDefinition }) {
  const [paper, setPaper] = useState<PaperId>(preset.config.paper ?? 'letter');
  const [sizeMm, setSizeMm] = useState<number>(preset.config.sizeMm ?? 6.35);
  const [color, setColor] = useState<string>(preset.config.color ?? '#93C5FD');

  const config: GridConfig = useMemo(
    () => ({
      styleId: preset.config.styleId ?? 'square',
      sizeMm,
      paper,
      orient: preset.config.orient ?? 'p',
      color,
      weight: 0.85,
      major: preset.config.major ?? true,
      header: false,
      marginMm: 10,
    }),
    [preset.config, paper, sizeMm, color],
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
          <div>
            <span className="mb-2 block text-[12px] font-semibold tracking-wider text-slate-600 uppercase">
              Paper
            </span>
            <div className="flex flex-wrap gap-2">
              {(['a4', 'letter', 'legal'] as const).map((pid) => (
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
              {SPACING_CHOICES.map((sc) => (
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

          <ExportButtons
            scene={scene}
            config={config}
            fileStem={preset.slug}
            title={preset.h1}
            stacked
          />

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
            <dd className="text-right font-semibold text-slate-800">10 mm</dd>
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
