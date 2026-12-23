'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ExportButtons, MobileStickyExportBar } from './ExportButtons';
import { PrintableSheet, SheetPreview } from './SheetPreview';
import { triggerBlobDownload } from '@/lib/grid/download';
import { trackEvent } from '@/lib/analytics';
import {
  LINE_COLORS,
  PAPERS,
  buildGridScene,
  buildPosterTileScenes,
  findStyleById,
  getMarginMm,
  type GridConfig,
  type PaperId,
  type PosterTilePreset,
} from '@/lib/grid';

const MAP_PRESETS = [
  {
    id: 'dnd-1in',
    styleId: 'square',
    sizeMm: 25.4,
    label: '1" D&D Battle Grid',
    badge: '28mm Miniatures',
    desc: 'Exact 1-inch (25.4 mm) square grid for 5e / Pathfinder 28 mm minis.',
  },
  {
    id: 'hex-1in',
    styleId: 'hex',
    sizeMm: 25.4,
    label: '1" Hex Overworld',
    badge: 'Wargaming / RPG',
    desc: 'Exact 1-inch hexagon grid for wilderness travel & tactical hex maps.',
  },
  {
    id: 'dungeon-half',
    styleId: 'square',
    sizeMm: 12.7,
    label: '1/2" Mega-Dungeon',
    badge: 'Large Scale',
    desc: '1/2-inch (12.7 mm) squares for sprawling multi-room dungeon layouts.',
  },
  {
    id: 'iso-3d',
    styleId: 'iso',
    sizeMm: 25.4,
    label: '1" Isometric 3D Map',
    badge: '30° Elevation',
    desc: '30° isometric grid for vertical towers, caverns, and architectural DIY.',
  },
] as const;

const LAYOUT_MODES: {
  id: string;
  label: string;
  sub: string;
  poster: PosterTilePreset;
  cols: number;
  rows: number;
  fixedPaper?: PaperId;
}[] = [
  { id: '2x2', label: '2×2 Poster (4 Sheets)', sub: '~15×20 in · Home Printer', poster: '2x2', cols: 2, rows: 2 },
  { id: '3x2', label: '3×2 Giant Map (6 Sheets)', sub: '~23×20 in · Home Printer', poster: '3x2', cols: 3, rows: 2 },
  { id: '3x3', label: '3×3 Mega Poster (9 Sheets)', sub: '~23×30 in · Home Printer', poster: '3x3', cols: 3, rows: 3 },
  { id: 'archd', label: '24×36" Arch D Blueprint', sub: 'Single Sheet · Print Shop', poster: '1x1', cols: 1, rows: 1, fixedPaper: 'archd' },
  { id: 'archc', label: '18×24" Arch C Blueprint', sub: 'Single Sheet · Print Shop', poster: '1x1', cols: 1, rows: 1, fixedPaper: 'archc' },
  { id: 'tabloid', label: '11×17" Tabloid / Ledger', sub: 'Single Sheet · Wide Format', poster: '1x1', cols: 1, rows: 1, fixedPaper: 'tabloid' },
];

export function BattleMapPosterStudio() {
  const [presetId, setPresetId] = useState<string>('dnd-1in');
  const [layoutId, setLayoutId] = useState<string>('2x2');
  const [homePaper, setHomePaper] = useState<'letter' | 'a4'>('letter');
  const [color, setColor] = useState<string>('#64748B');
  const [hexCoords, setHexCoords] = useState<boolean>(true);
  const [activeTileIdx, setActiveTileIdx] = useState<number>(0);
  const [vttBusy, setVttBusy] = useState<string | null>(null);

  const preset = MAP_PRESETS.find((p) => p.id === presetId) ?? MAP_PRESETS[0];
  const layout = LAYOUT_MODES.find((l) => l.id === layoutId) ?? LAYOUT_MODES[0];
  const paper: PaperId = layout.fixedPaper ?? homePaper;
  const isPoster = layout.poster !== '1x1';
  const activeStyle = useMemo(() => findStyleById(preset.styleId), [preset.styleId]);

  const config = useMemo<GridConfig>(
    () => ({
      styleId: preset.styleId,
      sizeMm: preset.sizeMm,
      paper,
      orient: 'p',
      color,
      weight: 0.9,
      major: true,
      header: false,
      hexCoords: preset.styleId === 'hex' ? hexCoords : false,
      marginMm: getMarginMm(paper, isPoster ? 'standard' : 'narrow'),
    }),
    [preset.styleId, preset.sizeMm, paper, color, hexCoords, isPoster],
  );

  const singleScene = useMemo(() => buildGridScene(config), [config]);
  const posterScenes = useMemo(
    () => (isPoster ? buildPosterTileScenes(config, layout.cols, layout.rows) : undefined),
    [config, isPoster, layout.cols, layout.rows],
  );

  const safeTileIdx = posterScenes ? Math.min(activeTileIdx, posterScenes.length - 1) : 0;
  const previewScene = posterScenes ? posterScenes[safeTileIdx] : singleScene;

  // Finished physical table dimensions for tiled posters
  const paperSpec = PAPERS[paper];
  const finishedWIn = isPoster
    ? (((paperSpec.widthMm - 20) * layout.cols) / 25.4).toFixed(1)
    : (paperSpec.widthMm / 25.4).toFixed(1);
  const finishedHIn = isPoster
    ? (((paperSpec.heightMm - 20) * layout.rows) / 25.4).toFixed(1)
    : (paperSpec.heightMm / 25.4).toFixed(1);

  // 1-Click Borderless VTT PNG Export (Roll20 70 px/sq or Foundry VTT 140 px/sq)
  const handleDownloadVttPng = async (pxPerSq: 70 | 140) => {
    setVttBusy(String(pxPerSq));
    try {
      const cols = isPoster ? layout.cols * 8 : 24;
      const rows = isPoster ? layout.rows * 10 : 18;
      const cw = cols * pxPerSq;
      const ch = rows * pxPerSq;
      const canvas = document.createElement('canvas');
      canvas.width = cw;
      canvas.height = ch;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, cw, ch);
      ctx.strokeStyle = color;
      ctx.lineWidth = pxPerSq === 140 ? 2 : 1.25;

      if (preset.styleId === 'hex') {
        const r = pxPerSq * 0.58;
        const w = Math.sqrt(3) * r;
        const rowMax = Math.ceil((ch + r) / (1.5 * r));
        const colMax = Math.ceil((cw + w) / w);
        ctx.font = `${Math.round(r * 0.28)}px system-ui, sans-serif`;
        ctx.fillStyle = '#64748B';
        ctx.textAlign = 'center';
        for (let row = 0; row <= rowMax; row++) {
          const y = row * 1.5 * r + r;
          const xStart = (row % 2 ? w / 2 : 0) + w / 2;
          for (let col = 0; col <= colMax; col++) {
            const x = xStart + col * w;
            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
              const a = (Math.PI / 180) * (60 * i - 30);
              const px = x + r * Math.cos(a);
              const py = y + r * Math.sin(a);
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.stroke();
            if (hexCoords && x < cw - r * 0.4 && y < ch - r * 0.4) {
              ctx.fillText(`${String(col + 1).padStart(2, '0')}${String(row + 1).padStart(2, '0')}`, x, y - r * 0.45);
            }
          }
        }
      } else if (preset.styleId === 'iso') {
        const s = pxPerSq;
        const dx = (s * Math.sqrt(3)) / 2;
        const slope = Math.tan(Math.PI / 6);
        ctx.lineWidth = pxPerSq === 140 ? 1.8 : 1.1;
        for (let x = 0; x <= cw; x += dx) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, ch);
          ctx.stroke();
        }
        const span = ch + cw * slope;
        for (let b = -cw * slope; b <= span; b += s) {
          ctx.beginPath();
          ctx.moveTo(0, b);
          ctx.lineTo(cw, b + cw * slope);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, b);
          ctx.lineTo(cw, b - cw * slope);
          ctx.stroke();
        }
      } else {
        for (let i = 0; i <= cols; i++) {
          const x = i * pxPerSq;
          ctx.lineWidth = i % 5 === 0 ? (pxPerSq === 140 ? 3 : 2) : (pxPerSq === 140 ? 1.5 : 1);
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, ch);
          ctx.stroke();
        }
        for (let j = 0; j <= rows; j++) {
          const y = j * pxPerSq;
          ctx.lineWidth = j % 5 === 0 ? (pxPerSq === 140 ? 3 : 2) : (pxPerSq === 140 ? 1.5 : 1);
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(cw, y);
          ctx.stroke();
        }
      }

      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (blob) {
        triggerBlobDownload(blob, `mmgrid-vtt-${preset.id}-${cols}x${rows}-${pxPerSq}px.png`);
        trackEvent('download_png', { style_id: preset.styleId, paper, size_mm: preset.sizeMm, source: `vtt_${pxPerSq}px` });
      }
    } finally {
      setVttBusy(null);
    }
  };

  return (
    <>
      <section className="mx-auto max-w-[1240px] px-5 pt-7 pb-14 sm:px-7 print:hidden">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-emerald-700 uppercase">
              Tabletop RPG &amp; DIY Poster Studio · 100% Free
            </span>
            <span className="text-[12px] text-slate-500">True 1.0000&quot; physical scale · Corner alignment crosshairs</span>
          </div>
          <h1 className="mt-2 text-[28px] leading-[1.12] font-extrabold tracking-[-0.03em] text-slate-900 sm:text-[36px]">
            D&amp;D Battle Map &amp; Multi-Page Poster Tiling PDF
          </h1>
          <p className="mt-2 max-w-[700px] text-[15px] leading-relaxed text-slate-600">
            Print giant <strong>1-inch (28 mm miniature)</strong> tabletop maps on your home Letter or A4 printer—automatically tiled across <strong>4, 6, or 9 sheets</strong> with corner trim marks—or export single-sheet <strong>24×36&quot; Arch D</strong> print-shop blueprints.
          </p>
        </div>

        <Link
          href="/one-inch-graph-paper"
          className="inline-flex shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[13.5px] font-semibold text-slate-700 shadow-xs transition hover:border-emerald-600 hover:text-emerald-700"
        >
          Single-Sheet 1&quot; PDF →
        </Link>
      </div>

      {/* 1-Click Map Style Presets */}
      <div className="mb-5 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {MAP_PRESETS.map((m) => {
          const active = presetId === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setPresetId(m.id)}
              className={`flex cursor-pointer flex-col items-start rounded-xl border px-3.5 py-3 text-left transition ${
                active
                  ? 'border-emerald-600 bg-emerald-50/80 ring-1 ring-emerald-600'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span className={`text-[13.5px] font-bold ${active ? 'text-emerald-800' : 'text-slate-900'}`}>{m.label}</span>
              <span className="mt-0.5 text-[11.5px] font-medium text-slate-500">{m.badge}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[410px_1fr] lg:items-start">
        {/* Left Controls */}
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-[15px] font-bold text-slate-900">Poster Tiling &amp; Blueprint Size</h2>
          <p className="mt-1 text-[12.5px] text-slate-500">{preset.desc}</p>

          <div className="mt-4 space-y-4">
            {/* Layout Modes */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {LAYOUT_MODES.map((mode) => {
                const active = layoutId === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => {
                      setLayoutId(mode.id);
                      setActiveTileIdx(0);
                    }}
                    className={`cursor-pointer rounded-xl border px-3 py-2.5 text-left transition ${
                      active
                        ? 'border-emerald-600 bg-emerald-50/80 ring-1 ring-emerald-600'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <span className={`block text-[12.5px] font-bold ${active ? 'text-emerald-800' : 'text-slate-900'}`}>
                      {mode.label}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-slate-500">{mode.sub}</span>
                  </button>
                );
              })}
            </div>

            {/* Home Printer Sheet Selector (only when tiled poster is active) */}
            {isPoster ? (
              <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-3.5">
                <span className="block text-[12px] font-bold text-slate-800">Home Printer Paper Size</span>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(
                    [
                      ['letter', 'US Letter (8.5×11")'],
                      ['a4', 'A4 (210×297 mm)'],
                    ] as const
                  ).map(([id, lbl]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setHomePaper(id)}
                      className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-[12px] font-semibold transition ${
                        homePaper === id
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-[11.5px] leading-relaxed text-slate-600">
                  Tip: Print at <strong>100% Actual Size</strong>, trim along the dashed border, and tape the corner crosshairs together.
                </p>
              </div>
            ) : null}

            {/* Numbered Hex Crawl Toggle (when Hex Overworld is selected) */}
            {preset.styleId === 'hex' ? (
              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/50 px-3.5 py-2.5 text-[13px] font-semibold text-slate-800">
                <input
                  type="checkbox"
                  checked={hexCoords}
                  onChange={(e) => setHexCoords(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                />
                <span>Numbered Hex Crawl Coords (0101, 0102…)</span>
              </label>
            ) : null}

            {/* Ink Color */}
            <div>
              <span className="block text-[12px] font-semibold text-slate-700">Grid Line Color</span>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                {LINE_COLORS.map((col) => (
                  <button
                    key={col.hex}
                    type="button"
                    title={col.name}
                    aria-label={col.name}
                    onClick={() => setColor(col.hex)}
                    style={{ backgroundColor: col.hex }}
                    className={`h-6 w-6 cursor-pointer rounded-full border transition ${
                      color === col.hex ? 'scale-110 border-slate-900 ring-2 ring-emerald-500 ring-offset-1' : 'border-slate-300'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Export Buttons */}
            <div className="border-t border-slate-100 pt-4">
              <ExportButtons
                scene={singleScene}
                posterScenes={posterScenes}
                config={config}
                fileStem={`mmgrid-${preset.id}-${layout.id}`}
                title={`${preset.label} (${layout.label})`}
              />
            </div>

            {/* VTT Digital Export (Roll20 / Foundry / Owlbear Rodeo) */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <span className="block text-[12px] font-bold text-slate-800">Virtual Tabletop (VTT) Borderless PNG</span>
              <p className="mt-0.5 text-[11.5px] text-slate-500">
                Drop straight into Roll20, Foundry VTT, or Owlbear Rodeo with exact pixel-locked grid alignment.
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={vttBusy !== null}
                  onClick={() => handleDownloadVttPng(70)}
                  className="cursor-pointer rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[12px] font-semibold text-slate-800 transition hover:border-emerald-600 hover:text-emerald-700 disabled:opacity-60"
                >
                  {vttBusy === '70' ? 'Exporting…' : 'Roll20 (70 px/sq)'}
                </button>
                <button
                  type="button"
                  disabled={vttBusy !== null}
                  onClick={() => handleDownloadVttPng(140)}
                  className="cursor-pointer rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[12px] font-semibold text-slate-800 transition hover:border-emerald-600 hover:text-emerald-700 disabled:opacity-60"
                >
                  {vttBusy === '140' ? 'Exporting…' : 'Foundry (140 px/sq)'}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1 text-[12px] text-slate-500">
              <Link href="/isometric-graph-paper" className="font-semibold text-emerald-700 hover:underline">
                30° Isometric 3D →
              </Link>
              <Link href="/online-graph-paper" className="font-semibold text-emerald-700 hover:underline">
                Draw Map Online →
              </Link>
              <Link href="/#generator" className="hover:text-slate-800 hover:underline">
                All 48 Templates →
              </Link>
            </div>
          </div>
        </div>

        {/* Right Live Preview + Interactive Tile Picker */}
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-slate-50/80 p-5 sm:p-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
            <span className="font-bold text-slate-900">
              {isPoster
                ? `Tile ${safeTileIdx + 1} of ${posterScenes!.length} · ${layout.label}`
                : `${layout.label} · ${activeStyle.name}`}
            </span>
            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 font-medium text-slate-600">
              Table size: ~{finishedWIn}×{finishedHIn}&quot; · {previewScene.info}
            </span>
          </div>

          {posterScenes ? (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="text-[12px] font-semibold text-slate-600">Inspect tile:</span>
              {posterScenes.map((_, idx) => {
                const r = Math.floor(idx / layout.cols) + 1;
                const c = (idx % layout.cols) + 1;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveTileIdx(idx)}
                    className={`cursor-pointer rounded-md border px-2.5 py-1 text-[11.5px] font-semibold transition ${
                      safeTileIdx === idx
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-500'
                    }`}
                  >
                    R{r}·C{c}
                  </button>
                );
              })}
            </div>
          ) : null}

          <div className="flex justify-center">
            <SheetPreview
              scene={previewScene}
              widthPx={440}
              heightPx={Math.round((440 * previewScene.heightMm) / previewScene.widthMm)}
              clipId={`poster-${preset.id}-${layout.id}-${safeTileIdx}`}
              className="w-full max-w-[440px] rounded-sm shadow-[0_14px_34px_-14px_rgba(15,23,42,0.28)]"
            />
          </div>
        </div>
      </div>

      <MobileStickyExportBar
        scene={singleScene}
        posterScenes={posterScenes}
        config={config}
        fileStem={`mmgrid-${preset.id}-${layout.id}`}
        title={`${preset.label} (${layout.label})`}
      />
      </section>
      <PrintableSheet scene={previewScene} />
    </>
  );
}
