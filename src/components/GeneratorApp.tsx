'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Check, FileText } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import {
  CATEGORIES,
  GRID_SIZES,
  LINE_COLORS,
  PAPERS,
  STYLES,
  buildGridScene,
  findStyleById,
  getMajorInterval,
  type GridCategory,
  type GridConfig,
  type Orientation,
  type PaperId,
} from '@/lib/grid';
import { ExportButtons } from './ExportButtons';
import { PrintableSheet, SheetPreview } from './SheetPreview';

const DEFAULT_CONFIG: GridConfig = {
  styleId: 'square',
  sizeMm: 6.35,
  paper: 'letter',
  orient: 'p',
  color: '#93C5FD',
  weight: 0.8,
  major: true,
  header: false,
  calibration: false,
};

export function GeneratorApp() {
  const [config, setConfig] = useState<GridConfig>(DEFAULT_CONFIG);
  const [cat, setCat] = useState<GridCategory | 'all'>('all');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const styleParam = params.get('style');
    const sizeParam = params.get('size');
    const paperParam = params.get('paper') as PaperId | null;
    const orientParam = params.get('orient') as Orientation | null;
    const colorParam = params.get('color');

    setConfig((prev) => {
      const next = { ...prev };
      if (styleParam && STYLES.some((s) => s.id === styleParam)) {
        const st = findStyleById(styleParam);
        next.styleId = st.id;
        next.color = st.defaultColor ?? prev.color;
        if (st.defaultSizeMm) next.sizeMm = st.defaultSizeMm;
      }
      if (sizeParam && !Number.isNaN(Number(sizeParam))) {
        next.sizeMm = Number(sizeParam);
      }
      if (paperParam && paperParam in PAPERS) {
        next.paper = paperParam;
      }
      if (orientParam === 'p' || orientParam === 'l') {
        next.orient = orientParam;
      }
      if (colorParam && /^#[0-9a-fA-F]{6}$/.test(colorParam)) {
        next.color = colorParam;
      }
      return next;
    });
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const params = new URLSearchParams();
    params.set('style', config.styleId);
    params.set('size', String(config.sizeMm));
    params.set('paper', config.paper);
    params.set('orient', config.orient);
    params.set('color', config.color);
    const nextUrl = `${window.location.pathname}?${params.toString()}${window.location.hash}`;
    window.history.replaceState(null, '', nextUrl);
  }, [config, hydrated]);

  const activeStyle = useMemo(() => findStyleById(config.styleId), [config.styleId]);
  const scene = useMemo(() => buildGridScene(config), [config]);
  const majorEvery = useMemo(() => getMajorInterval(config.sizeMm), [config.sizeMm]);

  const previewSize = useMemo(() => {
    const maxW = config.orient === 'l' ? 540 : 390;
    const maxH = 510;
    const scale = Math.min(maxW / scene.widthMm, maxH / scene.heightMm);
    return {
      width: Math.round(scene.widthMm * scale),
      height: Math.round(scene.heightMm * scale),
    };
  }, [scene.widthMm, scene.heightMm, config.orient]);

  const filteredStyles = useMemo(
    () => STYLES.filter((s) => cat === 'all' || s.cat === cat),
    [cat],
  );

  const galleryThumbs = useMemo(
    () =>
      STYLES.map((st) => ({
        id: st.id,
        scene: buildGridScene({
          styleId: st.id,
          sizeMm: 6,
          paper: 'letter',
          orient: 'p',
          color: st.defaultColor ?? '#93C5FD',
          weight: 2.3,
          major: true,
          header: false,
          marginMm: 7,
        }),
      })),
    [],
  );

  const libraryThumbs = useMemo(
    () =>
      STYLES.map((st) => ({
        id: st.id,
        scene: buildGridScene({
          styleId: st.id,
          sizeMm: 6,
          paper: 'letter',
          orient: 'p',
          color: st.defaultColor ?? '#93C5FD',
          weight: 1.8,
          major: true,
          header: false,
          marginMm: 7,
        }),
      })),
    [],
  );

  const selectStyle = (id: string) => {
    const st = findStyleById(id);
    trackEvent('select_template', { style_id: st.id, page_path: '/' });
    setConfig((prev) => ({
      ...prev,
      styleId: st.id,
      color: st.defaultColor ?? '#93C5FD',
      sizeMm: st.defaultSizeMm ?? prev.sizeMm,
      major: st.id !== 'dot',
    }));
  };

  const sizeLabel =
    GRID_SIZES.find((g) => Math.abs(g.mm - config.sizeMm) < 0.01)?.label ?? `${config.sizeMm} mm`;

  const activeTemplateHref = activeStyle.slug ? `/${activeStyle.slug}` : '/quarter-inch-graph-paper';
  const activeFileStem = activeStyle.slug || 'graph-paper';

  return (
    <>
      <PrintableSheet scene={scene} />

      <header className="relative overflow-hidden pb-10 pt-14 text-center print:hidden">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative mx-auto max-w-[1240px] px-5 sm:px-7">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[13px] font-medium text-slate-600 shadow-2xs">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            {STYLES.length} paper styles · 100% free · No sign-up · Vector PDF
          </div>

          <h1 className="text-[40px] leading-[1.06] font-extrabold tracking-[-0.035em] text-slate-900 sm:text-[54px]">
            Free Printable <span className="text-blue-600">Graph Paper</span>
          </h1>
          <p className="mx-auto mt-4 max-w-[650px] text-[17px] leading-relaxed text-slate-600 sm:text-[18px]">
            Download blank 1/4 inch, 1 cm, dot, isometric, or coordinate graph paper PDFs in one click — or customize
            grid size, paper, color, and 50 mm scale calibration live.
          </p>

          {/* Generator Card */}
          <div
            id="generator"
            className="mt-9 grid overflow-hidden rounded-[18px] border border-slate-200 bg-white text-left shadow-[0_1px_2px_rgba(15,23,42,0.04),0_20px_50px_-20px_rgba(15,23,42,0.18)] lg:grid-cols-[405px_1fr]"
          >
            {/* Left Controls */}
            <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:p-6 lg:border-r lg:border-b-0">
              <div>
                <div className="mb-2 flex items-center justify-between text-[12px] font-semibold tracking-wider text-slate-600 uppercase">
                  <span>Paper Style</span>
                  <Link href={activeTemplateHref} className="font-semibold tracking-normal text-blue-600 normal-case hover:underline">
                    {activeStyle.slug ? `${activeStyle.name} →` : '1/4 Inch Sheet →'}
                  </Link>
                </div>

                <div className="mb-2.5 flex flex-wrap gap-1.5">
                  {CATEGORIES.map((cItem) => (
                    <button
                      key={cItem.id}
                      type="button"
                      onClick={() => setCat(cItem.id)}
                      className={`cursor-pointer rounded-full border px-2.5 py-1 text-[12px] font-medium transition ${
                        cat === cItem.id
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {cItem.label}
                      {cItem.id === 'all' ? ` · ${STYLES.length}` : ''}
                    </button>
                  ))}
                </div>

                <div className="grid max-h-[262px] grid-cols-4 gap-2 overflow-y-auto py-0.5 pr-1">
                  {filteredStyles.map((st) => {
                    const thumb = galleryThumbs.find((t) => t.id === st.id)!;
                    const active = config.styleId === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        title={st.name}
                        onClick={() => selectStyle(st.id)}
                        className={`min-w-0 cursor-pointer rounded-[10px] border px-1 pt-1.5 pb-1.5 text-center transition ${
                          active
                            ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600'
                            : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex justify-center">
                          <SheetPreview
                            scene={thumb.scene}
                            widthPx={50}
                            heightPx={65}
                            clipId={`gal-${st.id}`}
                            className="shadow-[0_1px_3px_rgba(15,23,42,0.14)]"
                          />
                        </div>
                        <span
                          className={`mt-1.5 block truncate px-0.5 text-[10.5px] leading-tight ${
                            active ? 'font-semibold text-blue-600' : 'text-slate-600'
                          }`}
                        >
                          {st.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="gp-size" className="mb-1.5 block text-[12px] font-semibold tracking-wider text-slate-600 uppercase">
                    Grid Size
                  </label>
                  <select
                    id="gp-size"
                    value={config.sizeMm}
                    onChange={(e) => setConfig((prev) => ({ ...prev, sizeMm: Number(e.target.value) }))}
                    className="w-full cursor-pointer rounded-[10px] border border-slate-200 bg-white px-3 py-2 text-[14px] font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
                  >
                    {GRID_SIZES.map((gs) => (
                      <option key={gs.label} value={gs.mm}>
                        {gs.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="gp-paper" className="mb-1.5 block text-[12px] font-semibold tracking-wider text-slate-600 uppercase">
                    Paper
                  </label>
                  <select
                    id="gp-paper"
                    value={config.paper}
                    onChange={(e) => setConfig((prev) => ({ ...prev, paper: e.target.value as PaperId }))}
                    className="w-full cursor-pointer rounded-[10px] border border-slate-200 bg-white px-3 py-2 text-[14px] font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
                  >
                    {Object.values(PAPERS).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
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
                        onClick={() => setConfig((prev) => ({ ...prev, orient: opt.v }))}
                        className={`cursor-pointer rounded-[7px] py-1.5 text-[13px] transition ${
                          config.orient === opt.v
                            ? 'bg-white font-semibold text-slate-900 shadow-xs'
                            : 'font-medium text-slate-600'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="gp-weight" className="mb-1.5 block text-[12px] font-semibold tracking-wider text-slate-600 uppercase">
                    Line Weight
                  </label>
                  <input
                    id="gp-weight"
                    type="range"
                    min={0.4}
                    max={1.8}
                    step={0.1}
                    value={config.weight}
                    onChange={(e) => setConfig((prev) => ({ ...prev, weight: Number(e.target.value) }))}
                    className="mt-2.5 w-full cursor-pointer accent-blue-600"
                  />
                </div>
              </div>

              <div>
                <span className="mb-2 block text-[12px] font-semibold tracking-wider text-slate-600 uppercase">
                  Line Color
                </span>
                <div className="flex flex-wrap items-center gap-2.5">
                  {LINE_COLORS.map((lc) => {
                    const selected = config.color.toLowerCase() === lc.hex.toLowerCase();
                    return (
                      <button
                        key={lc.hex}
                        type="button"
                        aria-label={lc.name}
                        title={lc.name}
                        onClick={() => setConfig((prev) => ({ ...prev, color: lc.hex }))}
                        style={{ backgroundColor: lc.hex }}
                        className={`h-7 w-7 cursor-pointer rounded-full border-2 border-white transition ${
                          selected ? 'ring-2 ring-blue-600' : 'ring-1 ring-slate-200 hover:scale-105'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap gap-x-4 gap-y-2 pt-0.5">
                <label className="flex cursor-pointer items-center gap-2 text-[13.5px] text-slate-800">
                  <input
                    type="checkbox"
                    checked={config.major}
                    onChange={(e) => setConfig((prev) => ({ ...prev, major: e.target.checked }))}
                    className="h-4 w-4 rounded accent-blue-600"
                  />
                  {majorEvery > 0 ? `Bold major (every ${majorEvery})` : 'Bold major lines'}
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-[13.5px] text-slate-800">
                  <input
                    type="checkbox"
                    checked={config.header}
                    onChange={(e) => setConfig((prev) => ({ ...prev, header: e.target.checked }))}
                    className="h-4 w-4 rounded accent-blue-600"
                  />
                  Name &amp; date header
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-[13.5px] text-slate-800">
                  <input
                    type="checkbox"
                    checked={Boolean(config.calibration)}
                    onChange={(e) => setConfig((prev) => ({ ...prev, calibration: e.target.checked }))}
                    className="h-4 w-4 rounded accent-blue-600"
                  />
                  50 mm / 1 in ruler check
                </label>
              </div>
            </div>

            {/* Right Preview Stage */}
            <div className="stage-dots flex flex-col items-center justify-between p-5 sm:p-7">
              <div className="mb-4 flex w-full flex-wrap items-center justify-between gap-2 text-[13px] text-slate-400">
                <span>
                  Preview ·{' '}
                  <strong className="font-semibold text-slate-700">
                    {activeStyle.name} · {sizeLabel} · {PAPERS[config.paper].name} · {scene.info}
                  </strong>
                </span>
                <span>Vector 1:1</span>
              </div>

              <SheetPreview
                scene={scene}
                widthPx={previewSize.width}
                heightPx={previewSize.height}
                clipId="main-stage-clip"
                className="max-w-full shadow-[0_1px_2px_rgba(15,23,42,0.06),0_12px_30px_-10px_rgba(15,23,42,0.25)]"
              />

              <div className="mt-5 flex flex-col items-center gap-3">
                <ExportButtons
                  scene={scene}
                  config={config}
                  fileStem={activeFileStem}
                  title={`${activeStyle.name} (${sizeLabel})`}
                />
                <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[12.5px] text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Prints at actual size (100%)
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <FileText className="h-3.5 w-3.5 text-slate-400" />
                    Static PDFs:
                    <a
                      href="/pdfs/quarter-inch-graph-paper-letter.pdf"
                      download
                      onClick={() =>
                        trackEvent('download_pdf', { style_id: 'square', paper: 'letter', size_mm: 6.35, source: 'static_link' })
                      }
                      className="font-semibold text-blue-600 hover:underline"
                    >
                      Letter 1/4&quot;
                    </a>
                    ·
                    <a
                      href="/pdfs/centimeter-graph-paper-a4.pdf"
                      download
                      onClick={() =>
                        trackEvent('download_pdf', { style_id: 'square', paper: 'a4', size_mm: 10, source: 'static_link' })
                      }
                      className="font-semibold text-blue-600 hover:underline"
                    >
                      A4 1 cm
                    </a>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Full 31-Style Category Library */}
      <section id="library" className="mx-auto max-w-[1240px] px-5 pt-14 pb-8 sm:px-7 print:hidden">
        <div className="mb-9 text-center">
          <h2 className="text-[30px] font-extrabold tracking-[-0.03em] text-slate-900 sm:text-[34px]">
            A paper for every need
          </h2>
          <p className="mt-2 text-[16.5px] text-slate-600">
            {STYLES.length} styles across 5 categories — click any card to load it in the generator or open its printable template.
          </p>
        </div>

        <div className="space-y-9">
          {CATEGORIES.filter((cItem) => cItem.id !== 'all').map((cItem) => {
            const group = STYLES.filter((s) => s.cat === cItem.id);
            return (
              <div key={cItem.id}>
                <div className="mb-3.5 flex items-center gap-2.5">
                  <h3 className="text-[18px] font-bold text-slate-900">{cItem.label}</h3>
                  <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[12px] font-medium text-slate-500">
                    {group.length} styles
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7">
                  {group.map((st) => {
                    const thumb = libraryThumbs.find((t) => t.id === st.id)!;
                    const cardHref = st.slug ? `/${st.slug}` : '/quarter-inch-graph-paper';
                    return (
                      <div
                        key={st.id}
                        className="group overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_14px_28px_-14px_rgba(15,23,42,0.28)]"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            selectStyle(st.id);
                            document.getElementById('generator')?.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className="grid h-[132px] w-full cursor-pointer place-items-center border-b border-slate-200 bg-slate-50"
                        >
                          <SheetPreview
                            scene={thumb.scene}
                            widthPx={84}
                            heightPx={109}
                            clipId={`lib-${st.id}`}
                            className="shadow-[0_5px_14px_-6px_rgba(15,23,42,0.3)]"
                          />
                        </button>
                        <div className="px-3 py-2.5">
                          <Link href={cardHref} className="block truncate text-[13px] font-semibold text-slate-900 hover:text-blue-600">
                            {st.name}
                          </Link>
                          <span className="text-[11.5px] text-slate-400">PDF · A4 / Letter</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
