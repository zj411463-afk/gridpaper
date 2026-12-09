'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Check, Download, FileText, Link2, Search, X } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { NameDateControls } from './NameDateControls';
import { SpecialtyHubsSection } from './SpecialtyHubsSection';
import {
  CATEGORIES,
  GRID_SIZES,
  LINE_COLORS,
  MARGIN_PRESETS,
  PAPERS,
  STYLES,
  buildGridScene,
  buildPosterTileScenes,
  findStyleById,
  getMajorInterval,
  getMarginMm,
  type GridCategory,
  type GridConfig,
  type MarginPreset,
  type Orientation,
  type PaperId,
  type PosterTilePreset,
} from '@/lib/grid';
import { ExportButtons, MobileStickyExportBar } from './ExportButtons';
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
  bindingMargin: false,
  duplexMirror: false,
  twoUpA5: false,
  opacity: 1,
  quadrantLabels: false,
};

const PDF_PAGE_OPTIONS = [1, 2, 5, 10, 25, 50] as const;

const POSTER_TILE_OPTIONS: { id: PosterTilePreset; label: string; cols: number; rows: number }[] = [
  { id: '1x1', label: '1×1 (Single)', cols: 1, rows: 1 },
  { id: '2x2', label: '2×2 (4 sheets)', cols: 2, rows: 2 },
  { id: '3x2', label: '3×2 (6 sheets)', cols: 3, rows: 2 },
  { id: '3x3', label: '3×3 (9 sheets)', cols: 3, rows: 3 },
];

const INSTANT_STATIC_PDFS = [
  { label: '1/4" Letter PDF', href: '/pdfs/quarter-inch-graph-paper-letter.pdf', styleId: 'square', paper: 'letter', sizeMm: 6.35 },
  { label: '1/4" Full Page', href: '/pdfs/quarter-inch-full-page-letter.pdf', styleId: 'square', paper: 'letter', sizeMm: 6.35 },
  { label: '1 cm A4 PDF', href: '/pdfs/centimeter-graph-paper-a4.pdf', styleId: 'square', paper: 'a4', sizeMm: 10 },
  { label: '10p Coordinate Pack', href: '/pdfs/coordinate-plane-teacher-pack-letter.pdf', styleId: 'coord4', paper: 'letter', sizeMm: 6.35 },
  { label: '5mm Dot Grid PDF', href: '/pdfs/dot-grid-paper-letter.pdf', styleId: 'dot', paper: 'letter', sizeMm: 5 },
  { label: '30° Isometric PDF', href: '/pdfs/isometric-graph-paper-letter.pdf', styleId: 'iso', paper: 'letter', sizeMm: 6.35 },
] as const;

const QUICK_INTENT_PRESETS: {
  label: string;
  styleId: string;
  sizeMm: number;
  paper: PaperId;
  orient?: Orientation;
  margin?: MarginPreset;
  color?: string;
}[] = [
  { label: '1/4" Standard (8.5×11)', styleId: 'square', sizeMm: 6.35, paper: 'letter', margin: 'standard' },
  { label: '1/4" Full Page', styleId: 'square', sizeMm: 6.35, paper: 'letter', margin: 'full' },
  { label: '1/2" Large Square', styleId: 'square', sizeMm: 12.7, paper: 'letter', margin: 'standard' },
  { label: '1 cm Metric (A4)', styleId: 'square', sizeMm: 10, paper: 'a4', margin: 'standard', color: '#86C9A0' },
  { label: 'X & Y Axis (4-Quad)', styleId: 'coord4', sizeMm: 6.35, paper: 'letter', margin: 'standard' },
  { label: 'With Numbers (Rows/Cols)', styleId: 'numbered', sizeMm: 6.35, paper: 'letter', margin: 'standard' },
  { label: 'Dot Grid (5 mm)', styleId: 'dot', sizeMm: 5, paper: 'letter', margin: 'standard', color: '#B6C2D2' },
  { label: 'Weekly Table', styleId: 'weekly', sizeMm: 6.35, paper: 'letter', margin: 'standard' },
];

export function GeneratorApp() {
  const [config, setConfig] = useState<GridConfig>(DEFAULT_CONFIG);
  const [marginPreset, setMarginPreset] = useState<MarginPreset>('standard');
  const [pageCount, setPageCount] = useState<number>(1);
  const [posterTiles, setPosterTiles] = useState<PosterTilePreset>('1x1');
  const [customMode, setCustomMode] = useState<boolean>(false);
  const [customVal, setCustomVal] = useState<string>('7');
  const [customUnit, setCustomUnit] = useState<'mm' | 'in'>('mm');
  const [cat, setCat] = useState<GridCategory | 'all'>('all');
  const [query, setQuery] = useState('');
  const [libraryQuery, setLibraryQuery] = useState('');
  const [copied, setCopied] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const styleParam = params.get('style');
    const sizeParam = params.get('size');
    const paperParam = params.get('paper') as PaperId | null;
    const orientParam = params.get('orient') as Orientation | null;
    const marginParam = params.get('margin') as MarginPreset | null;
    const colorParam = params.get('color');
    const headerParam = params.get('header');
    const calParam = params.get('cal');
    const bindParam = params.get('bind');
    const quadParam = params.get('quad');
    const pagesParam = params.get('pages');
    const posterParam = params.get('poster') as PosterTilePreset | null;

    if (marginParam === 'standard' || marginParam === 'narrow' || marginParam === 'full') {
      setMarginPreset(marginParam);
    }
    if (pagesParam && !Number.isNaN(Number(pagesParam))) {
      const p = Math.max(1, Math.min(50, Math.round(Number(pagesParam))));
      setPageCount(p);
    }
    if (posterParam === '2x2' || posterParam === '3x2' || posterParam === '3x3') {
      setPosterTiles(posterParam);
    }

    setConfig((prev) => {
      const next = { ...prev };
      if (styleParam && STYLES.some((s) => s.id === styleParam)) {
        const st = findStyleById(styleParam);
        next.styleId = st.id;
        next.color = st.defaultColor ?? prev.color;
        if (st.defaultSizeMm) next.sizeMm = st.defaultSizeMm;
        if (st.defaultOrient) next.orient = st.defaultOrient;
      }
      if (sizeParam && !Number.isNaN(Number(sizeParam)) && Number(sizeParam) >= 1 && Number(sizeParam) <= 50) {
        const parsedMm = Number(sizeParam);
        next.sizeMm = parsedMm;
        const isPreset = GRID_SIZES.some((g) => Math.abs(g.mm - parsedMm) < 0.01);
        if (!isPreset) {
          setCustomMode(true);
          setCustomUnit('mm');
          setCustomVal(String(parsedMm));
        }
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
      if (headerParam === '1') next.header = true;
      if (calParam === '1') next.calibration = true;
      if (bindParam === '1') next.bindingMargin = true;
      if (quadParam === '1') next.quadrantLabels = true;
      if (params.get('twoup') === '1') next.twoUpA5 = true;
      if (params.get('duplex') === '1') next.duplexMirror = true;
      const opParam = params.get('opacity');
      if (opParam && !Number.isNaN(Number(opParam))) {
        next.opacity = Math.max(0.2, Math.min(1, Number(opParam)));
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
    if (marginPreset !== 'standard') params.set('margin', marginPreset);
    params.set('color', config.color);
    if (config.header) params.set('header', '1');
    if (config.calibration) params.set('cal', '1');
    if (config.bindingMargin) params.set('bind', '1');
    if (config.duplexMirror) params.set('duplex', '1');
    if (config.twoUpA5) params.set('twoup', '1');
    if ((config.opacity ?? 1) < 0.99) params.set('opacity', String(config.opacity));
    if (config.quadrantLabels) params.set('quad', '1');
    if (pageCount > 1) params.set('pages', String(pageCount));
    if (posterTiles !== '1x1') params.set('poster', posterTiles);
    const nextUrl = `${window.location.pathname}?${params.toString()}${window.location.hash}`;
    window.history.replaceState(null, '', nextUrl);
  }, [config, marginPreset, pageCount, posterTiles, hydrated]);

  const effectiveConfig = useMemo<GridConfig>(
    () => ({
      ...config,
      marginMm: getMarginMm(config.paper, marginPreset),
    }),
    [config, marginPreset],
  );

  const activeStyle = useMemo(() => findStyleById(config.styleId), [config.styleId]);
  const posterSpec = useMemo(
    () => POSTER_TILE_OPTIONS.find((o) => o.id === posterTiles) ?? POSTER_TILE_OPTIONS[0],
    [posterTiles],
  );
  const posterScenes = useMemo(() => {
    if (posterSpec.cols <= 1 && posterSpec.rows <= 1) return undefined;
    return buildPosterTileScenes(effectiveConfig, posterSpec.cols, posterSpec.rows);
  }, [effectiveConfig, posterSpec.cols, posterSpec.rows]);
  const scene = useMemo(
    () => (posterScenes && posterScenes.length > 0 ? posterScenes[0] : buildGridScene(effectiveConfig)),
    [posterScenes, effectiveConfig],
  );
  const evenScene = useMemo(() => {
    if (
      !effectiveConfig.bindingMargin ||
      !effectiveConfig.duplexMirror ||
      pageCount <= 1 ||
      effectiveConfig.twoUpA5 ||
      Boolean(posterScenes)
    ) {
      return undefined;
    }
    return buildGridScene({ ...effectiveConfig, bindingSide: 'right' });
  }, [effectiveConfig, pageCount, posterScenes]);
  const majorEvery = useMemo(() => getMajorInterval(config.sizeMm), [config.sizeMm]);

  const previewSize = useMemo(() => {
    const isWide = scene.widthMm > scene.heightMm;
    const maxW = isWide ? 540 : 390;
    const maxH = 510;
    const scale = Math.min(maxW / scene.widthMm, maxH / scene.heightMm);
    return {
      width: Math.round(scene.widthMm * scale),
      height: Math.round(scene.heightMm * scale),
    };
  }, [scene.widthMm, scene.heightMm]);

  const normalizedQuery = query.trim().toLowerCase();
  const filteredStyles = useMemo(() => {
    return STYLES.filter((s) => {
      if (cat !== 'all' && s.cat !== cat) return false;
      if (!normalizedQuery) return true;
      const haystack = `${s.name} ${s.shortDesc} ${(s.keywords ?? []).join(' ')}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [cat, normalizedQuery]);

  const styleThumbMap = useMemo(() => {
    const map = new Map<string, { gallery: ReturnType<typeof buildGridScene>; library: ReturnType<typeof buildGridScene> }>();
    for (const st of STYLES) {
      const thumbSize = st.id === 'millimeter' ? 2 : Math.min(10, Math.max(5, st.defaultSizeMm ?? 6));
      map.set(st.id, {
        gallery: buildGridScene({
          styleId: st.id,
          sizeMm: thumbSize,
          paper: 'letter',
          orient: 'p',
          color: st.defaultColor ?? '#93C5FD',
          weight: 2.25,
          major: true,
          header: false,
          marginMm: 7,
        }),
        library: buildGridScene({
          styleId: st.id,
          sizeMm: thumbSize,
          paper: 'letter',
          orient: 'p',
          color: st.defaultColor ?? '#93C5FD',
          weight: 1.8,
          major: true,
          header: false,
          marginMm: 7,
        }),
      });
    }
    return map;
  }, []);

  const selectStyle = (id: string) => {
    const st = findStyleById(id);
    trackEvent('select_template', { style_id: st.id, page_path: '/' });
    setConfig((prev) => ({
      ...prev,
      styleId: st.id,
      color: st.defaultColor ?? '#93C5FD',
      sizeMm: st.defaultSizeMm ?? prev.sizeMm,
      paper: st.defaultPaper ?? prev.paper,
      orient: st.defaultOrient ?? 'p',
      major: st.id !== 'dot',
    }));
  };

  const applyQuickPreset = (preset: (typeof QUICK_INTENT_PRESETS)[number]) => {
    trackEvent('select_template', { style_id: preset.styleId, page_path: '/#quick_preset' });
    setMarginPreset(preset.margin ?? 'standard');
    setConfig((prev) => ({
      ...prev,
      styleId: preset.styleId,
      sizeMm: preset.sizeMm,
      paper: preset.paper,
      orient: preset.orient ?? 'p',
      color: preset.color ?? '#93C5FD',
      major: preset.styleId !== 'dot',
    }));
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const sizeLabel =
    GRID_SIZES.find((g) => Math.abs(g.mm - config.sizeMm) < 0.01)?.label ?? `${Number(config.sizeMm.toFixed(2))} mm`;

  const matchedPresetSize = GRID_SIZES.find((g) => Math.abs(g.mm - config.sizeMm) < 0.01);
  const activeColorName =
    LINE_COLORS.find((lc) => lc.hex.toLowerCase() === config.color.toLowerCase())?.name ?? config.color.toUpperCase();
  const supportsQuadrantLabels =
    config.styleId === 'coord4' ||
    config.styleId === 'coord4blank' ||
    config.styleId === 'coord10' ||
    config.styleId === 'coord20';

  const applyCustomSpacing = (raw: string, unit: 'mm' | 'in') => {
    setCustomVal(raw);
    const num = Number(raw);
    if (!Number.isNaN(num) && num > 0) {
      const mm = unit === 'in' ? num * 25.4 : num;
      const clamped = Math.max(1, Math.min(50, Math.round(mm * 1000) / 1000));
      setConfig((prev) => ({ ...prev, sizeMm: clamped }));
    }
  };

  const activeTemplateHref = activeStyle.slug ? `/${activeStyle.slug}` : '/quarter-inch-graph-paper';
  const activeFileStem =
    marginPreset !== 'standard'
      ? `${activeStyle.slug || 'graph-paper'}-${marginPreset}`
      : activeStyle.slug || 'graph-paper';

  const normalizedLibQuery = libraryQuery.trim().toLowerCase();

  return (
    <>
      <PrintableSheet scene={scene} />

      <header className="relative overflow-hidden pt-11 pb-10 text-center sm:pt-14 print:hidden">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative mx-auto max-w-[1240px] px-5 sm:px-7">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[13px] font-medium text-slate-600 shadow-2xs">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            {STYLES.length} grids &amp; tables · 100% free · No sign-up · Exact Vector PDF
          </div>

          <h1 className="text-[38px] leading-[1.06] font-extrabold tracking-[-0.035em] text-slate-900 sm:text-[52px]">
            Free Printable <span className="text-blue-600">Graph Paper</span> &amp; Grid Templates
          </h1>
          <p className="mx-auto mt-3.5 max-w-[680px] text-[16.5px] leading-relaxed text-slate-600 sm:text-[18px]">
            Download blank 8.5 × 11 Letter or A4 graph paper PDFs in one click — 1/4 inch, full-page, large square,
            1 cm, coordinate plane with X &amp; Y axis, numbered grids, dot, isometric, and printable tables.
          </p>

          {/* Instant 1-Click Direct PDF Download Strip */}
          <div className="mx-auto mt-4 flex max-w-[960px] flex-wrap items-center justify-center gap-2 rounded-2xl border border-blue-100 bg-blue-50/70 px-3.5 py-2.5">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-bold tracking-wide text-blue-700 uppercase">
              <Download className="h-3.5 w-3.5" />
              Instant 1-Click PDFs:
            </span>
            {INSTANT_STATIC_PDFS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                download
                onClick={() =>
                  trackEvent('download_pdf', {
                    style_id: item.styleId,
                    paper: item.paper,
                    size_mm: item.sizeMm,
                    source: 'hero_instant_bar',
                  })
                }
                className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-white px-3 py-1 text-[12px] font-semibold text-slate-800 shadow-2xs transition hover:border-blue-600 hover:bg-blue-600 hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </div>

          {/* 1-Click Search-Intent Quick Presets */}
          <div className="mx-auto mt-5 flex max-w-[960px] flex-wrap items-center justify-center gap-1.5">
            {QUICK_INTENT_PRESETS.map((qp) => {
              const isSelected =
                config.styleId === qp.styleId &&
                Math.abs(config.sizeMm - qp.sizeMm) < 0.02 &&
                config.paper === qp.paper &&
                marginPreset === (qp.margin ?? 'standard');
              return (
                <button
                  key={qp.label}
                  type="button"
                  onClick={() => applyQuickPreset(qp)}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-[12.5px] font-medium transition ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50 font-semibold text-blue-600 shadow-2xs'
                      : 'border-slate-200 bg-white/95 text-slate-600 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  {qp.label}
                </button>
              );
            })}
          </div>

          {/* Generator Card */}
          <div
            id="generator"
            className="mt-7 grid overflow-hidden rounded-[18px] border border-slate-200 bg-white text-left shadow-[0_1px_2px_rgba(15,23,42,0.04),0_20px_50px_-20px_rgba(15,23,42,0.18)] lg:grid-cols-[415px_1fr]"
          >
            {/* Left Controls */}
            <div className="flex min-w-0 flex-col gap-3.5 border-b border-slate-200 p-5 sm:p-6 lg:border-r lg:border-b-0">
              <div>
                <div className="mb-2 flex items-center justify-between text-[12px] font-semibold tracking-wider text-slate-600 uppercase">
                  <span>Paper &amp; Table Style ({STYLES.length})</span>
                  <Link href={activeTemplateHref} className="font-semibold tracking-normal text-blue-600 normal-case hover:underline">
                    {activeStyle.slug ? `${activeStyle.name} Page →` : '1/4 Inch Sheet →'}
                  </Link>
                </div>

                {/* Quick Style Search */}
                <div className="relative mb-2">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Filter styles (e.g. axis, numbers, 1mm, habit, table)…"
                    aria-label="Filter paper and table styles"
                    className="w-full rounded-[9px] border border-slate-200 bg-slate-50/70 py-1.5 pr-7 pl-8 text-[12.5px] text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                  {query ? (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => setQuery('')}
                      className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded p-0.5 text-slate-400 hover:text-slate-700"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>

                <div className="mb-2 flex flex-wrap gap-1.5">
                  {CATEGORIES.map((cItem) => (
                    <button
                      key={cItem.id}
                      type="button"
                      onClick={() => setCat(cItem.id)}
                      className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition ${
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

                {filteredStyles.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 py-6 text-center text-[12.5px] text-slate-500">
                    No style matched &ldquo;{query}&rdquo;.{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        setCat('all');
                      }}
                      className="cursor-pointer font-semibold text-blue-600 hover:underline"
                    >
                      Show all {STYLES.length} styles
                    </button>
                  </div>
                ) : (
                  <div className="grid max-h-[246px] grid-cols-4 gap-2 overflow-y-auto py-0.5 pr-1">
                    {filteredStyles.map((st) => {
                      const thumb = styleThumbMap.get(st.id)!;
                      const active = config.styleId === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          title={`${st.name} — ${st.shortDesc}`}
                          onClick={() => selectStyle(st.id)}
                          className={`min-w-0 cursor-pointer rounded-[10px] border px-1 pt-1.5 pb-1.5 text-center transition ${
                            active
                              ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600'
                              : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex justify-center">
                            <SheetPreview
                              scene={thumb.gallery}
                              widthPx={48}
                              heightPx={62}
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
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="gp-size" className="mb-1 block text-[11.5px] font-semibold tracking-wider text-slate-600 uppercase">
                    Grid Size
                  </label>
                  <select
                    id="gp-size"
                    value={customMode || !matchedPresetSize ? 'custom' : String(matchedPresetSize.mm)}
                    onChange={(e) => {
                      if (e.target.value === 'custom') {
                        setCustomMode(true);
                        const initVal = customUnit === 'in' ? (config.sizeMm / 25.4).toFixed(2) : String(Number(config.sizeMm.toFixed(2)));
                        setCustomVal(initVal);
                      } else {
                        setCustomMode(false);
                        setConfig((prev) => ({ ...prev, sizeMm: Number(e.target.value) }));
                      }
                    }}
                    className="w-full cursor-pointer rounded-[10px] border border-slate-200 bg-white px-3 py-1.5 text-[13.5px] font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
                  >
                    {GRID_SIZES.map((gs) => (
                      <option key={gs.label} value={gs.mm}>
                        {gs.label}
                      </option>
                    ))}
                    <option value="custom">Custom size…</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="gp-paper" className="mb-1 block text-[11.5px] font-semibold tracking-wider text-slate-600 uppercase">
                    Paper Size
                  </label>
                  <select
                    id="gp-paper"
                    value={config.paper}
                    onChange={(e) => {
                      const nextPaper = e.target.value as PaperId;
                      setConfig((prev) => ({
                        ...prev,
                        paper: nextPaper,
                        twoUpA5: nextPaper === 'a4' || nextPaper === 'letter' ? prev.twoUpA5 : false,
                      }));
                    }}
                    className="w-full cursor-pointer rounded-[10px] border border-slate-200 bg-white px-3 py-1.5 text-[13.5px] font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
                  >
                    <optgroup label="Print Paper">
                      {Object.values(PAPERS)
                        .filter((p) => p.category !== 'digital')
                        .map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.label}
                          </option>
                        ))}
                    </optgroup>
                    <optgroup label="Digital Tablets &amp; E-Ink">
                      {Object.values(PAPERS)
                        .filter((p) => p.category === 'digital')
                        .map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.label}
                          </option>
                        ))}
                    </optgroup>
                  </select>
                </div>
              </div>

              {customMode || !matchedPresetSize ? (
                <div className="flex items-center gap-2 rounded-[10px] border border-blue-100 bg-blue-50/60 px-3 py-2">
                  <label htmlFor="gp-custom-spacing" className="shrink-0 text-[12px] font-semibold text-slate-700">
                    Custom:
                  </label>
                  <input
                    id="gp-custom-spacing"
                    type="number"
                    min={customUnit === 'in' ? 0.05 : 1}
                    max={customUnit === 'in' ? 2 : 50}
                    step={customUnit === 'in' ? 0.05 : 0.5}
                    value={customVal}
                    onChange={(e) => applyCustomSpacing(e.target.value, customUnit)}
                    className="w-20 rounded-md border border-slate-200 bg-white px-2 py-1 text-[13px] font-semibold text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                  <div className="grid grid-cols-2 rounded-md border border-slate-200 bg-white p-0.5 text-[11.5px]">
                    {(['mm', 'in'] as const).map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => {
                          setCustomUnit(u);
                          const converted = u === 'in' ? (config.sizeMm / 25.4).toFixed(2) : String(Number(config.sizeMm.toFixed(2)));
                          setCustomVal(converted);
                        }}
                        className={`cursor-pointer rounded px-2 py-0.5 font-semibold ${
                          customUnit === u ? 'bg-slate-900 text-white' : 'text-slate-600'
                        }`}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                  <span className="ml-auto text-[11.5px] text-slate-500">= {Number(config.sizeMm.toFixed(2))} mm</span>
                </div>
              ) : null}

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <span className="mb-1 block text-[11.5px] font-semibold tracking-wider text-slate-600 uppercase">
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
                        className={`cursor-pointer rounded-[7px] py-1 text-[12.5px] transition ${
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
                  <span className="mb-1 block text-[11.5px] font-semibold tracking-wider text-slate-600 uppercase">
                    Page Margins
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

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_144px_86px] sm:items-end sm:gap-2">
                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-1 text-[11.5px]">
                    <span className="font-semibold tracking-wider text-slate-600 uppercase">Line Color</span>
                    <span className="truncate font-medium text-slate-500">{activeColorName}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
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
                          className={`h-6 w-6 cursor-pointer rounded-full border-2 border-white transition ${
                            selected ? 'ring-2 ring-blue-600' : 'ring-1 ring-slate-200 hover:scale-105'
                          }`}
                        />
                      );
                    })}
                    <label
                      title="Pick custom hex color"
                      className="relative grid h-6 w-6 cursor-pointer place-items-center rounded-full border border-dashed border-slate-300 bg-slate-50 text-[11px] font-bold text-slate-500 hover:border-blue-600 hover:text-blue-600"
                    >
                      +
                      <input
                        type="color"
                        aria-label="Custom line color"
                        value={config.color}
                        onChange={(e) => setConfig((prev) => ({ ...prev, color: e.target.value }))}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="gp-weight" className="mb-1 block text-[11px] font-semibold tracking-wider text-slate-600 uppercase">
                      Wt · {config.weight.toFixed(1)}
                    </label>
                    <input
                      id="gp-weight"
                      type="range"
                      min={0.4}
                      max={1.8}
                      step={0.1}
                      value={config.weight}
                      onChange={(e) => setConfig((prev) => ({ ...prev, weight: Number(e.target.value) }))}
                      className="mb-1.5 w-full cursor-pointer accent-blue-600"
                    />
                  </div>
                  <div>
                    <label htmlFor="gp-opacity" className="mb-1 block text-[11px] font-semibold tracking-wider text-slate-600 uppercase">
                      Op · {Math.round((config.opacity ?? 1) * 100)}%
                    </label>
                    <input
                      id="gp-opacity"
                      type="range"
                      min={0.2}
                      max={1}
                      step={0.05}
                      value={config.opacity ?? 1}
                      onChange={(e) => setConfig((prev) => ({ ...prev, opacity: Number(e.target.value) }))}
                      className="mb-1.5 w-full cursor-pointer accent-blue-600"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="gp-pages" className="mb-1 block text-[11px] font-semibold tracking-wider text-slate-600 uppercase">
                    PDF Pages
                  </label>
                  <select
                    id="gp-pages"
                    value={pageCount}
                    onChange={(e) => setPageCount(Number(e.target.value))}
                    className="w-full cursor-pointer rounded-[9px] border border-slate-200 bg-white px-2 py-1 text-[12.5px] font-semibold text-slate-900 focus:border-blue-600 focus:outline-none"
                  >
                    {PDF_PAGE_OPTIONS.map((cnt) => (
                      <option key={cnt} value={cnt}>
                        {cnt === 1 ? '1 page' : `${cnt} pages`}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-x-3.5 gap-y-1.5 pt-0.5">
                <label className="flex cursor-pointer items-center gap-1.5 text-[12.5px] text-slate-800">
                  <input
                    type="checkbox"
                    checked={config.major}
                    onChange={(e) => setConfig((prev) => ({ ...prev, major: e.target.checked }))}
                    className="h-3.5 w-3.5 rounded accent-blue-600"
                  />
                  {majorEvery > 0 ? `Bold major (/${majorEvery})` : 'Bold major'}
                </label>
                <div className="w-full rounded-lg border border-slate-200/80 bg-slate-50/70 px-3 py-2">
                  <NameDateControls
                    compact
                    showName={config.showName ?? config.header}
                    showDate={config.showDate ?? config.header}
                    namePos={config.namePos ?? 'top-left'}
                    datePos={config.datePos ?? 'top-right'}
                    nameValue={config.nameValue ?? ''}
                    dateValue={config.dateValue ?? ''}
                    onChange={(next) =>
                      setConfig((prev) => ({
                        ...prev,
                        header: next.showName || next.showDate,
                        showName: next.showName,
                        showDate: next.showDate,
                        namePos: next.namePos,
                        datePos: next.datePos,
                        nameValue: next.nameValue,
                        dateValue: next.dateValue,
                      }))
                    }
                  />
                </div>
                <label className="flex cursor-pointer items-center gap-1.5 text-[12.5px] text-slate-800">
                  <input
                    type="checkbox"
                    checked={Boolean(config.bindingMargin)}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        bindingMargin: e.target.checked,
                        duplexMirror: e.target.checked ? prev.duplexMirror : false,
                      }))
                    }
                    className="h-3.5 w-3.5 rounded accent-blue-600"
                  />
                  3-hole punch
                </label>
                {config.bindingMargin && pageCount > 1 ? (
                  <label className="flex cursor-pointer items-center gap-1.5 text-[12.5px] font-medium text-blue-700">
                    <input
                      type="checkbox"
                      checked={Boolean(config.duplexMirror)}
                      onChange={(e) => setConfig((prev) => ({ ...prev, duplexMirror: e.target.checked }))}
                      className="h-3.5 w-3.5 rounded accent-blue-600"
                    />
                    Mirror even pages
                  </label>
                ) : null}
                {config.paper === 'a4' || config.paper === 'letter' ? (
                  <label className="flex cursor-pointer items-center gap-1.5 text-[12.5px] font-medium text-slate-800">
                    <input
                      type="checkbox"
                      checked={Boolean(config.twoUpA5)}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setConfig((prev) => ({ ...prev, twoUpA5: checked }));
                        if (checked) setPosterTiles('1x1');
                      }}
                      className="h-3.5 w-3.5 rounded accent-blue-600"
                    />
                    2-Up {config.paper === 'a4' ? 'A5' : 'Half-Letter'} cut-sheet
                  </label>
                ) : null}
                {PAPERS[config.paper].category !== 'digital' && !config.twoUpA5 ? (
                  <label className="flex items-center gap-1.5 text-[12.5px] text-slate-800">
                    <span className="font-medium text-slate-600">Poster Tile:</span>
                    <select
                      aria-label="Poster tiling"
                      value={posterTiles}
                      onChange={(e) => setPosterTiles(e.target.value as PosterTilePreset)}
                      className="cursor-pointer rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[12px] font-semibold text-slate-900 focus:border-blue-600 focus:outline-none"
                    >
                      {POSTER_TILE_OPTIONS.map((pt) => (
                        <option key={pt.id} value={pt.id}>
                          {pt.label}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : null}
                <label className="flex cursor-pointer items-center gap-1.5 text-[12.5px] text-slate-800">
                  <input
                    type="checkbox"
                    checked={Boolean(config.calibration)}
                    onChange={(e) => setConfig((prev) => ({ ...prev, calibration: e.target.checked }))}
                    className="h-3.5 w-3.5 rounded accent-blue-600"
                  />
                  50 mm check
                </label>
                {supportsQuadrantLabels ? (
                  <label className="flex cursor-pointer items-center gap-1.5 text-[12.5px] text-slate-800">
                    <input
                      type="checkbox"
                      checked={Boolean(config.quadrantLabels)}
                      onChange={(e) => setConfig((prev) => ({ ...prev, quadrantLabels: e.target.checked }))}
                      className="h-3.5 w-3.5 rounded accent-blue-600"
                    />
                    Quadrant I–IV
                  </label>
                ) : null}
              </div>
            </div>

            {/* Right Preview Stage */}
            <div className="stage-dots flex min-w-0 flex-col items-center justify-between p-5 sm:p-7">
              <div className="mb-4 flex w-full flex-wrap items-center justify-between gap-2 text-[12.5px] text-slate-500">
                <span>
                  Preview ·{' '}
                  <strong className="font-semibold text-slate-700">
                    {activeStyle.name} · {sizeLabel} · {PAPERS[config.paper].name}
                    {marginPreset === 'full' ? ' (Full Page)' : marginPreset === 'narrow' ? ' (Narrow)' : ''} · {scene.info}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11.5px] font-semibold text-slate-600 transition hover:border-blue-600 hover:text-blue-600"
                >
                  <Link2 className="h-3 w-3" />
                  {copied ? 'Link Copied!' : 'Share Preset'}
                </button>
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
                  evenScene={evenScene}
                  posterScenes={posterScenes}
                  config={effectiveConfig}
                  fileStem={config.twoUpA5 ? `${activeFileStem}-2up` : activeFileStem}
                  title={`${activeStyle.name} (${sizeLabel})`}
                  pageCount={pageCount}
                />
                <div className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1 text-[12.5px] text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    True 100% scale (72 pt/in)
                  </span>
                  <span className="inline-flex flex-wrap items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5 text-slate-400" />
                    Direct PDFs:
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
                      href="/pdfs/quarter-inch-full-page-letter.pdf"
                      download
                      onClick={() =>
                        trackEvent('download_pdf', { style_id: 'square', paper: 'letter', size_mm: 6.35, source: 'static_link' })
                      }
                      className="font-semibold text-blue-600 hover:underline"
                    >
                      Full-Page 1/4&quot;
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
                    ·
                    <a
                      href="/pdfs/coordinate-plane-letter.pdf"
                      download
                      onClick={() =>
                        trackEvent('download_pdf', { style_id: 'coord4', paper: 'letter', size_mm: 6.35, source: 'static_link' })
                      }
                      className="font-semibold text-blue-600 hover:underline"
                    >
                      X &amp; Y Axis
                    </a>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Dedicated Specialty Studios Showcase (Right below main generator, above 47-template library) */}
      <SpecialtyHubsSection />

      {/* Full Category Grid & Table Library */}
      <section id="library" className="mx-auto max-w-[1240px] px-5 pt-12 pb-8 sm:px-7 print:hidden">
        <div className="mb-8 flex flex-col items-center justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-[28px] font-extrabold tracking-[-0.03em] text-slate-900 sm:text-[32px]">
              Complete Graph Paper &amp; Printable Table Library
            </h2>
            <p className="mt-1.5 text-[15.5px] text-slate-600">
              {STYLES.length} vector styles across 5 categories — click any preview to load it live in the generator or open its dedicated sheet.
            </p>
          </div>

          <div className="relative w-full sm:w-[290px]">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={libraryQuery}
              onChange={(e) => setLibraryQuery(e.target.value)}
              placeholder={`Search ${STYLES.length} templates…`}
              aria-label="Search full template library"
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-8 pl-9 text-[13.5px] text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
            {libraryQuery ? (
              <button
                type="button"
                aria-label="Clear library search"
                onClick={() => setLibraryQuery('')}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </div>

        <div className="space-y-9">
          {CATEGORIES.filter((cItem) => cItem.id !== 'all').map((cItem) => {
            const group = STYLES.filter((s) => {
              if (s.cat !== cItem.id) return false;
              if (!normalizedLibQuery) return true;
              const haystack = `${s.name} ${s.shortDesc} ${(s.keywords ?? []).join(' ')}`.toLowerCase();
              return haystack.includes(normalizedLibQuery);
            });
            if (group.length === 0) return null;
            return (
              <div key={cItem.id}>
                <div className="mb-3.5 flex items-center gap-2.5">
                  <h3 className="text-[18px] font-bold text-slate-900">{cItem.label}</h3>
                  <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[12px] font-medium text-slate-500">
                    {group.length} templates
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7">
                  {group.map((st) => {
                    const thumb = styleThumbMap.get(st.id)!;
                    const cardHref = st.slug ? `/${st.slug}` : '/quarter-inch-graph-paper';
                    return (
                      <div
                        key={st.id}
                        className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_14px_28px_-14px_rgba(15,23,42,0.28)]"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            selectStyle(st.id);
                            document.getElementById('generator')?.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className="grid h-[130px] w-full cursor-pointer place-items-center border-b border-slate-200 bg-slate-50"
                        >
                          <SheetPreview
                            scene={thumb.library}
                            widthPx={82}
                            heightPx={106}
                            clipId={`lib-${st.id}`}
                            className="shadow-[0_5px_14px_-6px_rgba(15,23,42,0.3)]"
                          />
                        </button>
                        <div className="flex flex-1 flex-col justify-between px-3 py-2.5">
                          <Link href={cardHref} className="block truncate text-[13px] font-semibold text-slate-900 hover:text-blue-600">
                            {st.name}
                          </Link>
                          <span className="mt-0.5 line-clamp-1 text-[11px] text-slate-400" title={st.shortDesc}>
                            {st.shortDesc}
                          </span>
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

      <MobileStickyExportBar
        scene={scene}
        evenScene={evenScene}
        posterScenes={posterScenes}
        config={effectiveConfig}
        fileStem={config.twoUpA5 ? `${activeFileStem}-2up` : activeFileStem}
        title={activeStyle.name}
        pageCount={pageCount}
      />
    </>
  );
}
