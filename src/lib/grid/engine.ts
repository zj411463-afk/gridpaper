import type { DrawCommand, GridConfig, GridScene, MarginPreset, Orientation, PaperId, PaperSpec } from './types';

export const PAPERS: Record<PaperId, PaperSpec> = {
  letter: { id: 'letter', name: 'Letter', label: 'Letter · 8.5 × 11 in', widthMm: 215.9, heightMm: 279.4, category: 'print' },
  a4: { id: 'a4', name: 'A4', label: 'A4 · 210 × 297 mm', widthMm: 210, heightMm: 297, category: 'print' },
  a5: { id: 'a5', name: 'A5', label: 'A5 · 148 × 210 mm', widthMm: 148, heightMm: 210, category: 'print' },
  legal: { id: 'legal', name: 'Legal', label: 'Legal · 8.5 × 14 in', widthMm: 215.9, heightMm: 355.6, category: 'print' },
  tabloid: { id: 'tabloid', name: 'Tabloid', label: 'Tabloid · 11 × 17 in', widthMm: 279.4, heightMm: 431.8, category: 'print' },
  a3: { id: 'a3', name: 'A3', label: 'A3 · 297 × 420 mm', widthMm: 297, heightMm: 420, category: 'print' },
  archc: { id: 'archc', name: 'Arch C', label: 'Arch C Blueprint · 18 × 24 in', widthMm: 457.2, heightMm: 609.6, category: 'print' },
  archd: { id: 'archd', name: 'Arch D', label: 'Arch D Blueprint · 24 × 36 in', widthMm: 609.6, heightMm: 914.4, category: 'print' },
  remarkable: { id: 'remarkable', name: 'reMarkable', label: 'reMarkable 2 / Paper Pro (3:4)', widthMm: 157, heightMm: 209, category: 'digital' },
  supernote: { id: 'supernote', name: 'Supernote', label: 'Supernote A5X / Manta (3:4)', widthMm: 157, heightMm: 210, category: 'digital' },
  scribe: { id: 'scribe', name: 'Kindle Scribe', label: 'Kindle Scribe (3:4)', widthMm: 155, heightMm: 207, category: 'digital' },
  ipad: { id: 'ipad', name: 'iPad / GoodNotes', label: 'iPad / GoodNotes (3:4)', widthMm: 165, heightMm: 220, category: 'digital' },
};

export const MARGIN_PRESETS: { id: MarginPreset; label: string; shortLabel: string }[] = [
  { id: 'standard', label: 'Standard', shortLabel: 'Standard' },
  { id: 'narrow', label: 'Narrow', shortLabel: 'Narrow' },
  { id: 'full', label: 'Full Page', shortLabel: 'Full Page' },
];

export function isMetricPaper(paper: PaperId): boolean {
  return (
    paper === 'a4' ||
    paper === 'a3' ||
    paper === 'a5' ||
    paper === 'remarkable' ||
    paper === 'supernote' ||
    paper === 'scribe' ||
    paper === 'ipad'
  );
}

export function getMarginMm(paper: PaperId, preset: MarginPreset = 'standard'): number {
  const isMetric = isMetricPaper(paper);
  const isDigital = PAPERS[paper]?.category === 'digital';
  if (preset === 'full') return 3;
  if (preset === 'narrow') return isMetric ? 5 : 6.35;
  if (isDigital) return 8;
  return isMetric ? 10 : 12.7;
}

export function formatMarginLabel(
  paper: PaperId,
  preset: MarginPreset = 'standard',
  bindingMargin = false,
  duplexMirror = false,
): string {
  const isMetric = isMetricPaper(paper);
  const isDigital = PAPERS[paper]?.category === 'digital';
  const base =
    preset === 'full'
      ? '3 mm (Full Page)'
      : preset === 'narrow'
        ? isMetric
          ? '5 mm (Narrow)'
          : '0.25 in (6.35 mm)'
        : isDigital
          ? '8 mm (Tablet)'
          : isMetric
            ? '10 mm'
            : '0.5 in (12.7 mm)';
  if (!bindingMargin) return base;
  return duplexMirror ? `${base} + 15 mm duplex mirror` : `${base} + 15 mm left punch`;
}

export const GRID_SIZES = [
  { label: '1/8 inch', mm: 3.175, unit: 'in' },
  { label: '1/5 inch', mm: 5.08, unit: 'in' },
  { label: '1/4 inch', mm: 6.35, unit: 'in' },
  { label: '1/2 inch', mm: 12.7, unit: 'in' },
  { label: '1 inch', mm: 25.4, unit: 'in' },
  { label: '1 mm', mm: 1, unit: 'mm' },
  { label: '2 mm', mm: 2, unit: 'mm' },
  { label: '3 mm', mm: 3, unit: 'mm' },
  { label: '4 mm', mm: 4, unit: 'mm' },
  { label: '5 mm', mm: 5, unit: 'mm' },
  { label: '1 cm', mm: 10, unit: 'mm' },
] as const;

export const LINE_COLORS = [
  { name: 'Classic Blue', hex: '#93C5FD' },
  { name: 'Low-Ink Gray', hex: '#B6C2D2' },
  { name: 'Copier Black', hex: '#64748B' },
  { name: 'E-Ink High Contrast', hex: '#1E293B' },
  { name: 'Engineering Green', hex: '#86C9A0' },
  { name: 'Coral Red', hex: '#F4A3B0' },
  { name: 'Warm Amber', hex: '#E7B94A' },
  { name: 'Soft Violet', hex: '#A99BF0' },
] as const;

const round2 = (v: number): number => Math.round(v * 100) / 100;
const round4 = (v: number): number => Math.round(v * 10000) / 10000;

export function blendWithWhite(hex: string, opacity = 1): string {
  const alpha = Math.max(0.15, Math.min(1, opacity));
  if (alpha >= 0.999) return hex;
  const clean = hex.startsWith('#') ? hex.slice(1) : hex;
  const n = parseInt(clean, 16);
  const r = Math.round(((n >> 16) & 255) * alpha + 255 * (1 - alpha));
  const g = Math.round(((n >> 8) & 255) * alpha + 255 * (1 - alpha));
  const b = Math.round((n & 255) * alpha + 255 * (1 - alpha));
  return `#${[r, g, b].map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('')}`;
}

export function darkenHex(hex: string, factor = 0.7): string {
  const clean = hex.startsWith('#') ? hex.slice(1) : hex;
  const n = parseInt(clean, 16);
  const r = Math.floor(((n >> 16) & 255) * factor);
  const g = Math.floor(((n >> 8) & 255) * factor);
  const b = Math.floor((n & 255) * factor);
  return `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

export function getMajorInterval(sizeMm: number): number {
  const table: [number, number][] = [
    [3.175, 8], // 1/8 inch -> every 1 inch (8 squares)
    [5.08, 5],  // 1/5 inch -> every 1 inch (5 squares)
    [6.35, 4],  // 1/4 inch -> every 1 inch (4 squares)
    [12.7, 2],  // 1/2 inch -> every 1 inch (2 squares)
    [25.4, 0],  // 1 inch -> no sub-grid bolding needed
    [1, 10],    // 1 mm -> every 1 cm (10 squares)
    [2, 5],     // 2 mm -> every 1 cm (5 squares)
    [3, 5],     // 3 mm -> every 15 mm (5 squares)
    [4, 5],     // 4 mm -> every 20 mm (5 squares)
    [5, 2],     // 5 mm -> every 1 cm (2 squares)
    [10, 5],    // 1 cm -> every 5 cm (5 squares)
  ];
  for (const [mm, interval] of table) {
    if (Math.abs(sizeMm - mm) < 0.02) return interval;
  }
  return 5;
}

export function getPaperDimensions(paper: PaperId, orient: Orientation): [number, number] {
  const spec = PAPERS[paper];
  return orient === 'l' ? [spec.heightMm, spec.widthMm] : [spec.widthMm, spec.heightMm];
}

function clipSegmentToBox(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  box: { x: number; y: number; w: number; h: number },
): [number, number, number, number] | null {
  const xmin = box.x;
  const xmax = box.x + box.w;
  const ymin = box.y;
  const ymax = box.y + box.h;
  const dx = x2 - x1;
  const dy = y2 - y1;
  let t0 = 0;
  let t1 = 1;
  const checks: [number, number][] = [
    [-dx, x1 - xmin],
    [dx, xmax - x1],
    [-dy, y1 - ymin],
    [dy, ymax - y1],
  ];
  for (const [p, q] of checks) {
    if (Math.abs(p) < 1e-9) {
      if (q < 0) return null;
    } else {
      const r = q / p;
      if (p < 0) {
        if (r > t1) return null;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return null;
        if (r < t1) t1 = r;
      }
    }
  }
  return [round4(x1 + t0 * dx), round4(y1 + t0 * dy), round4(x1 + t1 * dx), round4(y1 + t1 * dy)];
}

function translateAndClipCommand(
  cmd: DrawCommand,
  clipBox: { x: number; y: number; w: number; h: number },
  dx: number,
  dy = 0,
): DrawCommand | null {
  if (cmd.kind === 'line') {
    let { x1, y1, x2, y2 } = cmd;
    if (cmd.clip) {
      const clipped = clipSegmentToBox(x1, y1, x2, y2, clipBox);
      if (!clipped) return null;
      [x1, y1, x2, y2] = clipped;
    }
    return { ...cmd, x1: round4(x1 + dx), y1: round4(y1 + dy), x2: round4(x2 + dx), y2: round4(y2 + dy), clip: false };
  }
  if (cmd.kind === 'rect') {
    if (cmd.clip) {
      const rx1 = Math.max(cmd.x, clipBox.x);
      const ry1 = Math.max(cmd.y, clipBox.y);
      const rx2 = Math.min(cmd.x + cmd.w, clipBox.x + clipBox.w);
      const ry2 = Math.min(cmd.y + cmd.h, clipBox.y + clipBox.h);
      if (rx2 <= rx1 || ry2 <= ry1) return null;
      return { ...cmd, x: round4(rx1 + dx), y: round4(ry1 + dy), w: round4(rx2 - rx1), h: round4(ry2 - ry1), clip: false };
    }
    return { ...cmd, x: round4(cmd.x + dx), y: round4(cmd.y + dy), clip: false };
  }
  if (cmd.kind === 'circle') {
    if (cmd.clip) {
      if (
        cmd.cx + cmd.r < clipBox.x ||
        cmd.cx - cmd.r > clipBox.x + clipBox.w ||
        cmd.cy + cmd.r < clipBox.y ||
        cmd.cy - cmd.r > clipBox.y + clipBox.h
      ) {
        return null;
      }
    }
    return { ...cmd, cx: round4(cmd.cx + dx), cy: round4(cmd.cy + dy), clip: false };
  }
  if (cmd.kind === 'polygon') {
    if (cmd.clip) {
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (const [px, py] of cmd.points) {
        if (px < minX) minX = px;
        if (px > maxX) maxX = px;
        if (py < minY) minY = py;
        if (py > maxY) maxY = py;
      }
      if (
        maxX < clipBox.x ||
        minX > clipBox.x + clipBox.w ||
        maxY < clipBox.y ||
        minY > clipBox.y + clipBox.h
      ) {
        return null;
      }
    }
    return {
      ...cmd,
      points: cmd.points.map(([px, py]) => [round4(px + dx), round4(py + dy)] as [number, number]),
      clip: cmd.clip ?? false,
    };
  }
  if (cmd.kind === 'triangle') {
    return {
      ...cmd,
      points: [
        [round4(cmd.points[0][0] + dx), round4(cmd.points[0][1] + dy)],
        [round4(cmd.points[1][0] + dx), round4(cmd.points[1][1] + dy)],
        [round4(cmd.points[2][0] + dx), round4(cmd.points[2][1] + dy)],
      ],
      clip: false,
    };
  }
  return { ...cmd, x: round4(cmd.x + dx), y: round4(cmd.y + dy) };
}

export function buildPosterTileScenes(config: GridConfig, tileCols: number, tileRows: number): GridScene[] {
  const cols = Math.max(1, Math.min(4, Math.round(tileCols)));
  const rows = Math.max(1, Math.min(4, Math.round(tileRows)));
  const [pageW, pageH] = getPaperDimensions(config.paper, config.orient);
  const margin = Math.max(8, config.marginMm ?? getMarginMm(config.paper, 'standard'));
  const innerW = round4(pageW - margin * 2);
  const innerH = round4(pageH - margin * 2);
  const masterW = round4(innerW * cols);
  const masterH = round4(innerH * rows);

  // Build one continuous giant master grid with zero margin so squares align seamlessly across tile seams
  const master = buildSingleSheetScene(
    { ...config, twoUpA5: false, bindingMargin: false, header: false, calibration: false, marginMm: 0 },
    masterW,
    masterH,
  );

  const tiles: GridScene[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const sliceBox = { x: round4(c * innerW), y: round4(r * innerH), w: innerW, h: innerH };
      const dx = round4(margin - sliceBox.x);
      const dy = round4(margin - sliceBox.y);
      const cmds: DrawCommand[] = [];

      for (const cmd of master.commands) {
        const clippedCmd: DrawCommand =
          cmd.kind === 'line' || cmd.kind === 'rect' || cmd.kind === 'circle' || cmd.kind === 'polygon'
            ? { ...cmd, clip: true }
            : cmd;
        if (cmd.kind === 'text') {
          if (
            cmd.x < sliceBox.x ||
            cmd.x > sliceBox.x + sliceBox.w ||
            cmd.y < sliceBox.y ||
            cmd.y > sliceBox.y + sliceBox.h
          ) {
            continue;
          }
        }
        const mapped = translateAndClipCommand(clippedCmd, sliceBox, dx, dy);
        if (mapped) cmds.push(mapped);
      }

      // Dashed trim border + corner alignment crosshairs for taping tiles seamlessly
      cmds.push({
        kind: 'rect',
        x: margin,
        y: margin,
        w: innerW,
        h: innerH,
        stroke: '#94A3B8',
        strokeWidth: 0.16,
        clip: false,
      });
      const corners: [number, number][] = [
        [margin, margin],
        [round4(margin + innerW), margin],
        [margin, round4(margin + innerH)],
        [round4(margin + innerW), round4(margin + innerH)],
      ];
      for (const [cx, cy] of corners) {
        cmds.push({ kind: 'line', x1: round4(cx - 2.5), y1: cy, x2: round4(cx + 2.5), y2: cy, width: 0.22, color: '#475569' });
        cmds.push({ kind: 'line', x1: cx, y1: round4(cy - 2.5), x2: cx, y2: round4(cy + 2.5), width: 0.22, color: '#475569' });
      }
      cmds.push({
        kind: 'text',
        x: margin,
        y: round4(pageH - Math.max(3.5, margin * 0.45)),
        text: `MMGrid Poster Tile · Row ${r + 1}/${rows}, Col ${c + 1}/${cols} (${cols}x${rows} · ${Math.round(masterW / 25.4)}x${Math.round(masterH / 25.4)} in) · Print at 100%`,
        size: 2.2,
        color: '#64748B',
        anchor: 'start',
      });

      tiles.push({
        widthMm: pageW,
        heightMm: pageH,
        clipBox: { x: margin, y: margin, w: innerW, h: innerH },
        commands: cmds,
        info: `Tile R${r + 1}C${c + 1} (${cols}×${rows} poster · ${master.info})`,
      });
    }
  }
  return tiles;
}

export function buildGridScene(config: GridConfig): GridScene {
  if (config.twoUpA5 && (config.paper === 'a4' || config.paper === 'letter')) {
    const [fullW, fullH] = getPaperDimensions(config.paper, 'l');
    const halfW = round4(fullW / 2);
    const halfMargin = config.marginMm !== undefined ? Math.min(config.marginMm, 10) : config.paper === 'a4' ? 8 : 9.5;
    const leftHalf = buildSingleSheetScene(
      { ...config, twoUpA5: false, orient: 'p', marginMm: halfMargin, bindingSide: 'left' },
      halfW,
      fullH,
    );
    const rightHalf = buildSingleSheetScene(
      {
        ...config,
        twoUpA5: false,
        orient: 'p',
        marginMm: halfMargin,
        bindingSide: config.duplexMirror ? 'right' : 'left',
      },
      halfW,
      fullH,
    );
    const combined: DrawCommand[] = [];
    for (const cmd of leftHalf.commands) {
      const mapped = translateAndClipCommand(cmd, leftHalf.clipBox, 0);
      if (mapped) combined.push(mapped);
    }
    for (const cmd of rightHalf.commands) {
      const mapped = translateAndClipCommand(cmd, rightHalf.clipBox, halfW);
      if (mapped) combined.push(mapped);
    }
    // Subtle center cut line + top/bottom trim marks at x = halfW
    combined.push({
      kind: 'line',
      x1: halfW,
      y1: 4,
      x2: halfW,
      y2: round4(fullH - 4),
      width: 0.18,
      color: '#94A3B8',
      dashMm: 2.5,
      clip: false,
    });
    combined.push({ kind: 'line', x1: halfW, y1: 0, x2: halfW, y2: 3.5, width: 0.25, color: '#64748B', clip: false });
    combined.push({
      kind: 'line',
      x1: halfW,
      y1: round4(fullH - 3.5),
      x2: halfW,
      y2: fullH,
      width: 0.25,
      color: '#64748B',
      clip: false,
    });
    const halfName = config.paper === 'a4' ? 'A5' : 'Half-Letter';
    return {
      widthMm: fullW,
      heightMm: fullH,
      clipBox: { x: 0, y: 0, w: fullW, h: fullH },
      commands: combined,
      info: `2-Up ${halfName} · ${leftHalf.info} (×2)`,
    };
  }

  const [W, H] = getPaperDimensions(config.paper, config.orient);
  return buildSingleSheetScene(config, W, H);
}

function buildSingleSheetScene(config: GridConfig, W: number, H: number): GridScene {
  const defaultMargin = getMarginMm(config.paper, 'standard');
  const margin = config.marginMm ?? defaultMargin;
  const bindingSide = config.bindingSide ?? 'left';
  const leftMargin = config.bindingMargin && bindingSide === 'left' ? margin + 15 : margin;
  const rightMargin = config.bindingMargin && bindingSide === 'right' ? margin + 15 : margin;
  const effectiveShowName = config.showName ?? config.header;
  const effectiveShowDate = config.showDate ?? config.header;
  const namePos = config.namePos ?? 'top-left';
  let datePos = config.datePos ?? 'top-right';
  if (effectiveShowName && effectiveShowDate && namePos === datePos) {
    // Guarantee Name and Date can never collide in the exact same corner
    const opposite: Record<string, typeof datePos> = {
      'top-left': 'top-right',
      'top-right': 'top-left',
      'bottom-left': 'bottom-right',
      'bottom-right': 'bottom-left',
    };
    datePos = opposite[namePos] ?? 'top-right';
  }
  const hasTopName = effectiveShowName && namePos.startsWith('top-');
  const hasTopDate = effectiveShowDate && datePos.startsWith('top-');
  const hasBottomName = effectiveShowName && namePos.startsWith('bottom-');
  const hasBottomDate = effectiveShowDate && datePos.startsWith('bottom-');
  const hasTopFields = hasTopName || hasTopDate;
  const hasBottomFields = hasBottomName || hasBottomDate;
  const hasCustomTitle = Boolean((config.header || effectiveShowName || effectiveShowDate) && config.headerTitle?.trim());

  const top = hasCustomTitle
    ? margin + (hasTopFields ? 19 : 11)
    : hasTopFields
      ? margin + 13
      : margin;
  const bottomBase = config.calibration ? Math.max(margin + 8, 12.5) : margin;
  const bottom = hasBottomFields ? bottomBase + 11 : bottomBase;
  const X0 = leftMargin;
  const Y0 = top;
  const X1 = W - rightMargin;
  const Y1 = H - bottom;
  const AW = X1 - X0;
  const AH = Y1 - Y0;

  const opacity = config.opacity ?? 1;
  const c = blendWithWhite(config.color, opacity);
  const cd = blendWithWhite(darkenHex(config.color, 0.7), opacity);
  const lw = config.weight * 0.2;
  const bw = config.weight * 0.45;
  const s = config.sizeMm;
  const AX = '#1E293B';

  const commands: DrawCommand[] = [];

  const pushLine = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    width = lw,
    color = c,
    opts?: { dashMm?: number; opacity?: number; clip?: boolean },
  ) => {
    commands.push({
      kind: 'line',
      x1: round4(x1),
      y1: round4(y1),
      x2: round4(x2),
      y2: round4(y2),
      width: round4(width),
      color,
      dashMm: opts?.dashMm ? round4(opts.dashMm) : undefined,
      opacity: opts?.opacity,
      clip: opts?.clip,
    });
  };

  const pushText = (
    x: number,
    y: number,
    text: string,
    size = 2.6,
    color = '#64748B',
    anchor: 'start' | 'middle' | 'end' = 'start',
    italic = false,
  ) => {
    commands.push({
      kind: 'text',
      x: round4(x),
      y: round4(y),
      text,
      size: round4(size),
      color,
      anchor,
      italic,
    });
  };

  const pushCircle = (cx: number, cy: number, r: number, fill?: string, stroke?: string, strokeWidth?: number, clip?: boolean) => {
    commands.push({
      kind: 'circle',
      cx: round4(cx),
      cy: round4(cy),
      r: round4(r),
      fill,
      stroke,
      strokeWidth: strokeWidth ? round4(strokeWidth) : undefined,
      clip,
    });
  };

  const pushRect = (
    x: number,
    y: number,
    w: number,
    h: number,
    opts: { stroke?: string; strokeWidth?: number; fill?: string; opacity?: number; rx?: number; clip?: boolean },
  ) => {
    commands.push({
      kind: 'rect',
      x: round4(x),
      y: round4(y),
      w: round4(w),
      h: round4(h),
      stroke: opts.stroke,
      strokeWidth: opts.strokeWidth ? round4(opts.strokeWidth) : undefined,
      fill: opts.fill,
      opacity: opts.opacity,
      rx: opts.rx ? round4(opts.rx) : undefined,
      clip: opts.clip,
    });
  };

  const pushArrowRight = (x: number, y: number, scale = bw, color = AX) => {
    commands.push({
      kind: 'triangle',
      points: [
        [round4(x), round4(y)],
        [round4(x - scale * 5), round4(y - scale * 2.5)],
        [round4(x - scale * 5), round4(y + scale * 2.5)],
      ],
      fill: color,
    });
  };

  const pushArrowLeft = (x: number, y: number, scale = bw, color = AX) => {
    commands.push({
      kind: 'triangle',
      points: [
        [round4(x), round4(y)],
        [round4(x + scale * 5), round4(y - scale * 2.5)],
        [round4(x + scale * 5), round4(y + scale * 2.5)],
      ],
      fill: color,
    });
  };

  const pushArrowUp = (x: number, y: number, scale = bw, color = AX) => {
    commands.push({
      kind: 'triangle',
      points: [
        [round4(x), round4(y)],
        [round4(x - scale * 2.5), round4(y + scale * 5)],
        [round4(x + scale * 2.5), round4(y + scale * 5)],
      ],
      fill: color,
    });
  };

  const pushArrowDown = (x: number, y: number, scale = bw, color = AX) => {
    commands.push({
      kind: 'triangle',
      points: [
        [round4(x), round4(y)],
        [round4(x - scale * 2.5), round4(y - scale * 5)],
        [round4(x + scale * 2.5), round4(y - scale * 5)],
      ],
      fill: color,
    });
  };

  const fit = (sx: number, sy = sx) => {
    const cols = Math.max(1, Math.floor(AW / sx + 1e-6));
    const rows = Math.max(1, Math.floor(AH / sy + 1e-6));
    const x0 = X0 + (AW - cols * sx) / 2;
    const y0 = Y0 + (AH - rows * sy) / 2;
    return { cols, rows, x0, y0, x1: x0 + cols * sx, y1: y0 + rows * sy, sx, sy };
  };

  const drawRectGrid = (g: ReturnType<typeof fit>, every = 0, col = c, bcol = cd) => {
    for (let i = 0; i <= g.cols; i++) {
      const b = every > 0 && i % every === 0;
      pushLine(g.x0 + i * g.sx, g.y0, g.x0 + i * g.sx, g.y1, b ? bw : lw, b ? bcol : col);
    }
    for (let j = 0; j <= g.rows; j++) {
      const b = every > 0 && j % every === 0;
      pushLine(g.x0, g.y0 + j * g.sy, g.x1, g.y0 + j * g.sy, b ? bw : lw, b ? bcol : col);
    }
  };

  const drawMillimeterGrid = (stepMm: number) => {
    const step = stepMm <= 1.05 ? 1 : stepMm;
    const block = step === 1 ? 10 : getMajorInterval(step) || 5;
    const mid = step === 1 ? 5 : 0;
    const cols = Math.max(block, Math.floor(AW / step / block) * block);
    const rows = Math.max(block, Math.floor(AH / step / block) * block);
    const x0 = X0 + (AW - cols * step) / 2;
    const y0 = Y0 + (AH - rows * step) / 2;
    const x1 = x0 + cols * step;
    const y1 = y0 + rows * step;
    for (let i = 0; i <= cols; i++) {
      const x = x0 + i * step;
      if (config.major && i % block === 0) {
        pushLine(x, y0, x, y1, bw * 1.05, cd);
      } else if (config.major && mid > 0 && i % mid === 0) {
        pushLine(x, y0, x, y1, lw * 1.15, cd, { opacity: 0.75 });
      } else {
        pushLine(x, y0, x, y1, step === 1 ? lw * 0.55 : lw, c, step === 1 ? { opacity: 0.65 } : undefined);
      }
    }
    for (let j = 0; j <= rows; j++) {
      const y = y0 + j * step;
      if (config.major && j % block === 0) {
        pushLine(x0, y, x1, y, bw * 1.05, cd);
      } else if (config.major && mid > 0 && j % mid === 0) {
        pushLine(x0, y, x1, y, lw * 1.15, cd, { opacity: 0.75 });
      } else {
        pushLine(x0, y, x1, y, step === 1 ? lw * 0.55 : lw, c, step === 1 ? { opacity: 0.65 } : undefined);
      }
    }
    return { cols, rows, step };
  };

  const dashLen = lw * 4;

  const drawFieldSlot = (
    label: 'Name' | 'Date',
    slot: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right',
    y: number,
    paired: boolean,
    value?: string,
  ) => {
    const isLeft = slot.endsWith('-left');
    const fs = 3.3;
    const labelW = label === 'Name' ? 11 : 9;
    // Preserve leading & repeated spaces so users can manually nudge text position along the underline
    const displayVal = value && value.trim().length > 0 ? value.slice(0, 40) : '';
    if (isLeft) {
      const lineStart = X0 + labelW;
      const lineEnd = paired ? X0 + AW * 0.52 : X0 + AW * 0.46;
      pushText(X0, y, label, fs);
      pushLine(lineStart, y + 0.8, lineEnd, y + 0.8, 0.25, '#94A3B8');
      if (displayVal) {
        pushText(lineStart + 1.5, y - 0.1, displayVal, fs, '#0F172A');
      }
    } else {
      const startX = paired ? X0 + AW * 0.58 : X0 + AW * 0.56;
      const lineStart = startX + labelW;
      pushText(startX, y, label, fs);
      pushLine(lineStart, y + 0.8, X1, y + 0.8, 0.25, '#94A3B8');
      if (displayVal) {
        pushText(lineStart + 1.5, y - 0.1, displayVal, fs, '#0F172A');
      }
    }
  };

  if (hasCustomTitle) {
    pushText(X0, margin + 5, config.headerTitle!.trim().slice(0, 64), 4.4, '#0F172A');
  }
  if (hasTopFields) {
    const topY = hasCustomTitle ? margin + 12.5 : margin + 7;
    const bothTop = hasTopName && hasTopDate;
    if (hasTopName) drawFieldSlot('Name', namePos, topY, bothTop, config.nameValue);
    if (hasTopDate) drawFieldSlot('Date', datePos, topY, bothTop, config.dateValue);
  }
  if (hasBottomFields) {
    const botY = config.calibration ? H - bottomBase - 3.5 : H - margin - 3.5;
    const bothBottom = hasBottomName && hasBottomDate;
    if (hasBottomName) drawFieldSlot('Name', namePos, botY, bothBottom, config.nameValue);
    if (hasBottomDate) drawFieldSlot('Date', datePos, botY, bothBottom, config.dateValue);
  }

  let info = '';

  const majorEvery = getMajorInterval(s);

  switch (config.styleId) {
    case 'square': {
      if (s <= 1.05) {
        const mm = drawMillimeterGrid(1);
        info = `${mm.cols} × ${mm.rows} mm · 1 cm blocks`;
      } else {
        const g = fit(s);
        drawRectGrid(g, config.major ? majorEvery : 0);
        info = `${g.cols} × ${g.rows} squares`;
      }
      break;
    }
    case 'millimeter': {
      const mm = drawMillimeterGrid(s);
      info = mm.step === 1 ? `${mm.cols} × ${mm.rows} mm · 5mm/1cm guides` : `${mm.cols} × ${mm.rows} squares · ${mm.step} mm`;
      break;
    }
    case 'engineering': {
      const es = Math.max(s, 2);
      const g = fit(es);
      drawRectGrid(g, 5);
      pushRect(g.x0, g.y0, g.x1 - g.x0, g.y1 - g.y0, { stroke: cd, strokeWidth: bw * 1.5 });
      info = `${g.cols} × ${g.rows} · bold every 5`;
      break;
    }
    case 'numbered': {
      const ns = Math.max(s, 5);
      const gutter = Math.min(7.5, Math.max(5.5, ns * 0.72));
      const availW = AW - gutter;
      const availH = AH - gutter;
      const cols = Math.max(1, Math.floor(availW / ns + 1e-6));
      const rows = Math.max(1, Math.floor(availH / ns + 1e-6));
      const gx0 = X0 + gutter + (availW - cols * ns) / 2;
      const gy0 = Y0 + gutter + (availH - rows * ns) / 2;
      const g = { cols, rows, x0: gx0, y0: gy0, x1: gx0 + cols * ns, y1: gy0 + rows * ns, sx: ns, sy: ns };
      const numMajor = getMajorInterval(ns);
      drawRectGrid(g, config.major ? numMajor : 0);
      pushRect(g.x0, g.y0, g.x1 - g.x0, g.y1 - g.y0, { stroke: cd, strokeWidth: bw * 1.15 });
      const fs = Math.min(2.7, Math.max(1.75, ns * 0.34));
      const step = ns < 5.8 ? 2 : 1;
      for (let i = 1; i <= cols; i++) {
        if (step === 1 || i === 1 || i % step === 0) {
          pushText(g.x0 + (i - 0.5) * ns, g.y0 - 1.4, String(i), fs, '#475569', 'middle');
        }
      }
      for (let j = 1; j <= rows; j++) {
        if (step === 1 || j === 1 || j % step === 0) {
          pushText(g.x0 - 1.4, g.y0 + (j - 0.5) * ns + fs * 0.34, String(j), fs, '#475569', 'end');
        }
      }
      info = `${cols} × ${rows} numbered grid`;
      break;
    }
    case 'coord4':
    case 'coord4blank': {
      const cs = Math.max(s, 2);
      const g = fit(cs);
      const cMajor = getMajorInterval(cs);
      drawRectGrid(g, config.major ? cMajor : 0);
      const ci = Math.floor(g.cols / 2);
      const cj = Math.floor(g.rows / 2);
      const cx = g.x0 + ci * cs;
      const cy = g.y0 + cj * cs;
      const k = cs >= 9 ? 1 : cs < 4 ? 5 : cMajor >= 4 ? cMajor : 4;
      const fs = Math.min(2.6, cs * 0.42 + 0.6);
      pushLine(g.x0, cy, g.x1, cy, bw * 1.3, AX);
      pushLine(cx, g.y0, cx, g.y1, bw * 1.3, AX);
      pushArrowRight(g.x1, cy);
      pushArrowLeft(g.x0, cy);
      pushArrowUp(cx, g.y0);
      pushArrowDown(cx, g.y1);
      pushText(g.x1 - 1.2, cy - 1.8, 'x', Math.max(2.8, fs * 1.15), AX, 'end', true);
      pushText(cx + 2.2, g.y0 + 3.2, 'y', Math.max(2.8, fs * 1.15), AX, 'start', true);
      if (config.styleId === 'coord4') {
        for (let i = -ci; i <= g.cols - ci; i++) {
          const px = cx + i * cs;
          if (i !== 0 && i % k === 0 && px > g.x0 + 3.5 && px < g.x1 - 3.5) {
            pushText(px, cy + fs + 1, String(i), fs, '#475569', 'middle');
          }
        }
        for (let j = -(g.rows - cj); j <= cj; j++) {
          const py = cy - j * cs;
          if (j !== 0 && j % k === 0 && py > g.y0 + 3.5 && py < g.y1 - 3.5) {
            pushText(cx - 1.2, py + fs * 0.35, String(j), fs, '#475569', 'end');
          }
        }
      }
      if (config.quadrantLabels) {
        const qFs = Math.min(4.2, Math.max(2.6, Math.min(g.x1 - cx, cy - g.y0) * 0.06));
        pushText((cx + g.x1) / 2, (g.y0 + cy) / 2, 'I', qFs, '#94A3B8', 'middle');
        pushText((g.x0 + cx) / 2, (g.y0 + cy) / 2, 'II', qFs, '#94A3B8', 'middle');
        pushText((g.x0 + cx) / 2, (cy + g.y1) / 2, 'III', qFs, '#94A3B8', 'middle');
        pushText((cx + g.x1) / 2, (cy + g.y1) / 2, 'IV', qFs, '#94A3B8', 'middle');
      }
      info = config.styleId === 'coord4' ? '4 quadrants · labeled x/y' : '4 quadrants · blank x/y';
      break;
    }
    case 'coord10': {
      const unit = Math.min(Math.max(s, 4), AW / 20, AH / 20);
      const cols = 20;
      const rows = 20;
      const gx0 = X0 + (AW - cols * unit) / 2;
      const gy0 = Y0 + (AH - rows * unit) / 2;
      const g = { cols, rows, x0: gx0, y0: gy0, x1: gx0 + cols * unit, y1: gy0 + rows * unit, sx: unit, sy: unit };
      drawRectGrid(g, config.major ? 5 : 0);
      const cx = g.x0 + 10 * unit;
      const cy = g.y0 + 10 * unit;
      const fs = Math.min(2.6, unit * 0.36 + 0.5);
      const step = unit >= 6 ? 2 : 5;
      const tickHalf = Math.min(1.0, unit * 0.16);
      pushLine(g.x0, cy, g.x1, cy, bw * 1.3, AX);
      pushLine(cx, g.y0, cx, g.y1, bw * 1.3, AX);
      pushArrowRight(g.x1, cy);
      pushArrowLeft(g.x0, cy);
      pushArrowUp(cx, g.y0);
      pushArrowDown(cx, g.y1);
      pushText(g.x1 - 1.2, cy - 1.8, 'x', Math.max(2.8, fs * 1.15), AX, 'end', true);
      pushText(cx + 2.2, g.y0 + 3.2, 'y', Math.max(2.8, fs * 1.15), AX, 'start', true);
      // Origin 0 with subtle white halo so grid lines never bleed through digits
      pushRect(cx - fs * 0.95 - 1.1, cy + 0.55, fs * 0.85 + 0.5, fs * 1.05, { fill: '#FFFFFF', opacity: 0.92 });
      pushText(cx - 1.0, cy + fs + 0.65, '0', fs * 0.92, '#475569', 'end');
      for (let i = -10; i <= 10; i += step) {
        if (i !== 0 && Math.abs(i) < 10) {
          const lx = cx + i * unit;
          const label = String(i);
          const hw = Math.max(2.0, label.length * fs * 0.62 + 0.8);
          pushLine(lx, cy - tickHalf, lx, cy + tickHalf, bw * 0.85, AX);
          pushRect(lx - hw / 2, cy + 0.95, hw, fs * 1.05, { fill: '#FFFFFF', opacity: 0.92 });
          pushText(lx, cy + fs + 1, label, fs, '#475569', 'middle');
        }
      }
      for (let j = -10; j <= 10; j += step) {
        if (j !== 0 && Math.abs(j) < 10) {
          const ly = cy - j * unit;
          const label = String(j);
          const hw = Math.max(2.0, label.length * fs * 0.62 + 0.7);
          pushLine(cx - tickHalf, ly, cx + tickHalf, ly, bw * 0.85, AX);
          pushRect(cx - 1.15 - hw, ly - fs * 0.52, hw, fs * 1.05, { fill: '#FFFFFF', opacity: 0.92 });
          pushText(cx - 1.3, ly + fs * 0.35, label, fs, '#475569', 'end');
        }
      }
      if (config.quadrantLabels) {
        const qFs = Math.min(4.2, unit * 0.55);
        pushText(cx + 5 * unit, cy - 5 * unit, 'I', qFs, '#94A3B8', 'middle');
        pushText(cx - 5 * unit, cy - 5 * unit, 'II', qFs, '#94A3B8', 'middle');
        pushText(cx - 5 * unit, cy + 5 * unit, 'III', qFs, '#94A3B8', 'middle');
        pushText(cx + 5 * unit, cy + 5 * unit, 'IV', qFs, '#94A3B8', 'middle');
      }
      info = '-10 to 10 · 20 × 20 plane';
      break;
    }
    case 'coord20': {
      const unit = Math.min(Math.max(s * 0.7, 3.2), AW / 40, AH / 40);
      const cols = 40;
      const rows = 40;
      const gx0 = X0 + (AW - cols * unit) / 2;
      const gy0 = Y0 + (AH - rows * unit) / 2;
      const g = { cols, rows, x0: gx0, y0: gy0, x1: gx0 + cols * unit, y1: gy0 + rows * unit, sx: unit, sy: unit };
      drawRectGrid(g, config.major ? 5 : 0);
      const cx = g.x0 + 20 * unit;
      const cy = g.y0 + 20 * unit;
      const fs = Math.min(2.4, unit * 0.48 + 0.45);
      const tickHalf = Math.min(0.95, unit * 0.22);
      pushLine(g.x0, cy, g.x1, cy, bw * 1.3, AX);
      pushLine(cx, g.y0, cx, g.y1, bw * 1.3, AX);
      pushArrowRight(g.x1, cy);
      pushArrowLeft(g.x0, cy);
      pushArrowUp(cx, g.y0);
      pushArrowDown(cx, g.y1);
      pushText(g.x1 - 1.2, cy - 1.6, 'x', Math.max(2.6, fs * 1.15), AX, 'end', true);
      pushText(cx + 2.0, g.y0 + 3.0, 'y', Math.max(2.6, fs * 1.15), AX, 'start', true);
      pushRect(cx - fs * 0.9 - 1.0, cy + 0.55, fs * 0.85 + 0.45, fs * 1.05, { fill: '#FFFFFF', opacity: 0.92 });
      pushText(cx - 0.95, cy + fs + 0.65, '0', fs * 0.9, '#475569', 'end');
      for (let i = -20; i <= 20; i += 5) {
        if (i !== 0 && Math.abs(i) < 20) {
          const lx = cx + i * unit;
          const label = String(i);
          const hw = Math.max(2.2, label.length * fs * 0.62 + 0.7);
          pushLine(lx, cy - tickHalf, lx, cy + tickHalf, bw * 0.85, AX);
          pushRect(lx - hw / 2, cy + 0.95, hw, fs * 1.05, { fill: '#FFFFFF', opacity: 0.92 });
          pushText(lx, cy + fs + 1.1, label, fs, '#475569', 'middle');
        }
      }
      for (let j = -20; j <= 20; j += 5) {
        if (j !== 0 && Math.abs(j) < 20) {
          const ly = cy - j * unit;
          const label = String(j);
          const hw = Math.max(2.2, label.length * fs * 0.62 + 0.65);
          pushLine(cx - tickHalf, ly, cx + tickHalf, ly, bw * 0.85, AX);
          pushRect(cx - 1.05 - hw, ly - fs * 0.52, hw, fs * 1.05, { fill: '#FFFFFF', opacity: 0.92 });
          pushText(cx - 1.2, ly + fs * 0.35, label, fs, '#475569', 'end');
        }
      }
      if (config.quadrantLabels) {
        const qFs = Math.min(4.0, unit * 0.8);
        pushText(cx + 10 * unit, cy - 10 * unit, 'I', qFs, '#94A3B8', 'middle');
        pushText(cx - 10 * unit, cy - 10 * unit, 'II', qFs, '#94A3B8', 'middle');
        pushText(cx - 10 * unit, cy + 10 * unit, 'III', qFs, '#94A3B8', 'middle');
        pushText(cx + 10 * unit, cy + 10 * unit, 'IV', qFs, '#94A3B8', 'middle');
      }
      info = '-20 to 20 · 40 × 40 plane';
      break;
    }
    case 'coordtrig': {
      // -2π to +2π horizontal (16 cols: 4 squares per π, 2 squares per π/2), -4 to +4 vertical (16 rows: 2 squares per unit)
      const cols = 16;
      const rows = 16;
      const unit = Math.min(Math.max(s, 5), AW / cols, AH / rows);
      const gx0 = X0 + (AW - cols * unit) / 2;
      const gy0 = Y0 + (AH - rows * unit) / 2;
      const g = { cols, rows, x0: gx0, y0: gy0, x1: gx0 + cols * unit, y1: gy0 + rows * unit, sx: unit, sy: unit };
      drawRectGrid(g, config.major ? 2 : 0);
      const cx = g.x0 + 8 * unit;
      const cy = g.y0 + 8 * unit;
      const fs = Math.min(2.5, unit * 0.28 + 0.6);
      pushLine(g.x0, cy, g.x1, cy, bw * 1.35, AX);
      pushLine(cx, g.y0, cx, g.y1, bw * 1.35, AX);
      pushArrowRight(g.x1, cy);
      pushArrowLeft(g.x0, cy);
      pushArrowUp(cx, g.y0);
      pushArrowDown(cx, g.y1);
      pushText(g.x1 - 1.2, cy - 1.8, 'x (rad)', Math.max(2.4, fs), AX, 'end', true);
      pushText(cx + 2.2, g.y0 + 3.2, 'y', Math.max(2.6, fs * 1.1), AX, 'start', true);
      const xTicks: [number, string][] = [
        [-6, '-3π/2'],
        [-4, '-π'],
        [-2, '-π/2'],
        [2, 'π/2'],
        [4, 'π'],
        [6, '3π/2'],
      ];
      for (const [idx, lbl] of xTicks) {
        const tx = cx + idx * unit;
        pushLine(tx, cy - 1.1, tx, cy + 1.1, bw, AX);
        pushText(tx, cy + fs + 1.4, lbl, fs, '#334155', 'middle');
      }
      for (let j = -3; j <= 3; j++) {
        if (j !== 0) {
          const ty = cy - j * 2 * unit;
          pushLine(cx - 1.1, ty, cx + 1.1, ty, bw, AX);
          pushText(cx - 1.6, ty + fs * 0.35, String(j), fs, '#334155', 'end');
        }
      }
      info = 'Trig −2π to 2π · π/2 ticks';
      break;
    }
    case 'unitcircle': {
      // Blank Trigonometric Unit Circle practice worksheet (16 standard angles: 0..330 deg)
      const cx = X0 + AW / 2;
      const cy = Y0 + AH / 2;
      // Keep R <= AW*0.255 so outer ( __ , __ ) blanks at 0° and 180° stay comfortably inside printable margins
      const R = Math.min(AW * 0.255, AH * 0.295);
      const axisLen = R * 1.22;

      // Subtle background grid behind the unit circle for sketching reference
      const bgStep = Math.max(5, R / 8);
      for (let k = -8; k <= 8; k++) {
        const x = cx + k * bgStep;
        const y = cy + k * bgStep;
        if (x >= X0 && x <= X1) pushLine(x, cy - axisLen, x, cy + axisLen, lw * 0.55, c, { opacity: 0.35 });
        if (y >= Y0 && y <= Y1) pushLine(cx - axisLen, y, cx + axisLen, y, lw * 0.55, c, { opacity: 0.35 });
      }

      // Main X & Y axes + arrows
      pushLine(cx - axisLen, cy, cx + axisLen, cy, bw * 1.25, AX);
      pushLine(cx, cy - axisLen, cx, cy + axisLen, bw * 1.25, AX);
      pushArrowRight(cx + axisLen, cy);
      pushArrowLeft(cx - axisLen, cy);
      pushArrowUp(cx, cy - axisLen);
      pushArrowDown(cx, cy + axisLen);
      pushText(cx + axisLen - 1, cy - 2.2, 'x', 2.8, AX, 'end', true);
      pushText(cx + 2.2, cy - axisLen + 3.0, 'y', 2.8, AX, 'start', true);

      // Main Unit Circle
      pushCircle(cx, cy, R, undefined, AX, bw * 1.35);

      // 16 standard unit circle angles in degrees (CCW from +X)
      const anglesDeg = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330];
      for (const deg of anglesDeg) {
        const rad = (deg * Math.PI) / 180;
        const cosA = Math.cos(rad);
        const sinA = Math.sin(rad);
        const px = cx + R * cosA;
        const py = cy - R * sinA;

        // Ray from origin to rim (skip cardinal axes which already have bold lines)
        if (deg % 90 !== 0) {
          pushLine(cx, cy, px, py, lw * 1.15, cd, { dashMm: 1.8 });
        }
        // Rim dot
        pushCircle(px, py, 1.0, AX);

        // Compact degree fill-in blank inside the circle (never overlaps adjacent 15° rays)
        const innerR = R * 0.72;
        const ix = cx + innerR * cosA;
        const iy = cy - innerR * sinA;
        if (deg % 90 !== 0) {
          pushText(ix, iy + 0.7, '__°', 1.9, '#64748B', 'middle');
        }

        // Coordinate ( __ , __ ) blank outside the circle
        const outerR = deg % 90 === 0 ? R * 1.29 : R * 1.17;
        const ox = cx + outerR * cosA;
        const oy = cy - outerR * sinA;
        const anchor: 'start' | 'middle' | 'end' =
          Math.abs(cosA) < 0.15 ? 'middle' : cosA > 0 ? 'start' : 'end';
        const nudgeX = anchor === 'start' ? 1.2 : anchor === 'end' ? -1.2 : 0;
        pushText(ox + nudgeX, oy + 0.8, '( ___ , ___ )', 2.1, '#475569', anchor);
      }

      // Bottom legend prompt for students
      pushText(cx, Y1 - 2.5, 'Fill in degrees, radians (pi), and exact (cos, sin) coordinates for all 16 unit circle angles', 2.3, '#64748B', 'middle');
      info = 'Unit Circle · 16 angles (0°–360°)';
      break;
    }
    case 'coord4up': {
      const pc = 2;
      const pr = 2;
      const n = 20;
      const cw = AW / pc;
      const ch = AH / pr;
      const ss = (Math.min(cw, ch) * 0.84) / n;
      const fs = Math.min(2.1, ss * 0.45);
      for (let b = 0; b < pr; b++) {
        for (let a = 0; a < pc; a++) {
          const gx = X0 + a * cw + (cw - n * ss) / 2;
          const gy = Y0 + b * ch + (ch - n * ss) / 2 + ch * 0.03;
          const g = { cols: n, rows: n, x0: gx, y0: gy, x1: gx + n * ss, y1: gy + n * ss, sx: ss, sy: ss };
          drawRectGrid(g, config.major ? 5 : 0);
          const cx = gx + 10 * ss;
          const cy = gy + 10 * ss;
          pushLine(gx, cy, g.x1, cy, bw * 1.1, AX);
          pushLine(cx, gy, cx, g.y1, bw * 1.1, AX);
          pushArrowRight(g.x1, cy, bw * 0.8);
          pushArrowLeft(gx, cy, bw * 0.8);
          pushArrowUp(cx, gy, bw * 0.8);
          pushArrowDown(cx, g.y1, bw * 0.8);
          for (const v of [-5, 5]) {
            pushText(cx + v * ss, cy + fs + 0.8, String(v), fs, '#475569', 'middle');
            pushText(cx - 0.9, cy - v * ss + fs * 0.35, String(v), fs, '#475569', 'end');
          }
          pushText(gx, gy - 1.4, `${b * pc + a + 1}.`, Math.min(3.1, ss * 0.8), '#475569');
        }
      }
      info = '4 planes · -10 to 10';
      break;
    }
    case 'coord1': {
      const cs = Math.max(s, 2);
      const g = fit(cs);
      const cMajor = getMajorInterval(cs);
      drawRectGrid(g, config.major ? cMajor : 0);
      const ox = g.x0 + 2 * cs;
      const oy = g.y1 - 2 * cs;
      const k = cs >= 9 ? 1 : cs < 4 ? 5 : cMajor >= 4 ? cMajor : 4;
      const fs = Math.min(2.6, cs * 0.42 + 0.6);
      pushLine(ox, oy, g.x1, oy, bw * 1.3, AX);
      pushLine(ox, oy, ox, g.y0, bw * 1.3, AX);
      pushArrowRight(g.x1, oy);
      pushArrowUp(ox, g.y0);
      pushText(g.x1 - 1.2, oy - 1.8, 'x', Math.max(2.8, fs * 1.15), AX, 'end', true);
      pushText(ox + 2.2, g.y0 + 3.2, 'y', Math.max(2.8, fs * 1.15), AX, 'start', true);
      pushText(ox - 1.2, oy + fs + 1, '0', fs, '#475569', 'end');
      for (let i = k; i <= g.cols - 3; i += k) {
        const px = ox + i * cs;
        if (px < g.x1 - 3.5) pushText(px, oy + fs + 1, String(i), fs, '#475569', 'middle');
      }
      for (let j = k; j <= g.rows - 3; j += k) {
        const py = oy - j * cs;
        if (py > g.y0 + 3.5) pushText(ox - 1.2, py + fs * 0.35, String(j), fs, '#475569', 'end');
      }
      info = 'Quadrant I · labeled x/y';
      break;
    }
    case 'coordmulti': {
      const pc = AW > AH ? 3 : 2;
      const pr = AW > AH ? 2 : 3;
      const n = 12;
      const cw = AW / pc;
      const ch = AH / pr;
      const ss = (Math.min(cw, ch) * 0.82) / n;
      for (let b = 0; b < pr; b++) {
        for (let a = 0; a < pc; a++) {
          const gx = X0 + a * cw + (cw - n * ss) / 2;
          const gy = Y0 + b * ch + (ch - n * ss) / 2 + ch * 0.04;
          const g = { cols: n, rows: n, x0: gx, y0: gy, x1: gx + n * ss, y1: gy + n * ss, sx: ss, sy: ss };
          drawRectGrid(g);
          pushLine(gx, gy + 6 * ss, gx + n * ss, gy + 6 * ss, bw, AX);
          pushLine(gx + 6 * ss, gy, gx + 6 * ss, gy + n * ss, bw, AX);
          pushText(gx, gy - 1.2, `${b * pc + a + 1}.`, Math.min(3, ss * 0.9), '#475569');
        }
      }
      info = `${pc * pr} planes · 12 × 12`;
      break;
    }
    case 'polar': {
      const ps = Math.max(s, 3);
      const cx = X0 + AW / 2;
      const cy = Y0 + AH / 2;
      const Rr = Math.min(AW, AH) / 2 - 5;
      for (let a = 0; a < 360; a += 15) {
        const b = a % 90 === 0;
        const md = a % 30 === 0;
        const rad = (a * Math.PI) / 180;
        pushLine(cx, cy, cx + Rr * Math.cos(rad), cy - Rr * Math.sin(rad), b ? bw : lw, md ? cd : c);
        if (md) {
          pushText(
            cx + (Rr + 2.8) * Math.cos(rad),
            cy - (Rr + 2.8) * Math.sin(rad) + 0.8,
            `${a}°`,
            2.2,
            '#64748B',
            'middle',
          );
        }
      }
      const ringCount = Math.floor(Rr / ps + 1e-6);
      for (let i = 1; i <= ringCount; i++) {
        const rr = i * ps;
        const b = config.major && i % 5 === 0;
        pushCircle(cx, cy, rr, undefined, b ? cd : c, b ? bw : lw);
      }
      info = `${ringCount} rings · 15° spokes`;
      break;
    }
    case 'semilog':
    case 'loglog': {
      const lsStep = Math.max(s, 2);
      const lsMajor = getMajorInterval(lsStep);
      const logs = (len: number, cyc: number): [number, boolean][] => {
        const arr: [number, boolean][] = [];
        const d = len / cyc;
        for (let q = 0; q < cyc; q++) {
          for (let k = 1; k < 10; k++) {
            arr.push([q * d + Math.log10(k) * d, k === 1]);
          }
        }
        arr.push([len, true]);
        return arr;
      };
      for (const [p, b] of logs(AH, 3)) {
        pushLine(X0, Y1 - p, X1, Y1 - p, b ? bw : lw, b ? cd : c);
      }
      if (config.styleId === 'loglog') {
        for (const [p, b] of logs(AW, 2)) {
          pushLine(X0 + p, Y0, X0 + p, Y1, b ? bw : lw, b ? cd : c);
        }
      } else {
        const cols = Math.floor(AW / lsStep + 1e-6);
        for (let i = 0; i <= cols; i++) {
          const x = X0 + i * lsStep;
          const b = config.major && lsMajor > 0 && i % lsMajor === 0;
          pushLine(x, Y0, x, Y1, b ? bw : lw, b ? cd : c);
        }
        pushLine(X1, Y0, X1, Y1, bw, cd);
      }
      info = config.styleId === 'loglog' ? '2 × 3 log cycles' : '3 log cycles × linear';
      break;
    }
    case 'dot': {
      const ds = Math.max(s, 3.175);
      const dMajor = getMajorInterval(ds);
      const g = fit(ds);
      const r = 0.22 + config.weight * 0.14;
      for (let i = 0; i <= g.cols; i++) {
        for (let j = 0; j <= g.rows; j++) {
          const b = config.major && dMajor > 0 && i % dMajor === 0 && j % dMajor === 0;
          pushCircle(g.x0 + i * ds, g.y0 + j * ds, b ? r * 1.6 : r, cd);
        }
      }
      info = `${g.cols + 1} × ${g.rows + 1} dots`;
      break;
    }
    case 'iso': {
      const is = Math.max(s, 3);
      const h = (is * Math.sqrt(3)) / 2;
      const t = Math.tan(Math.PI / 6);
      const span = AH + AW * t;
      const vCols = Math.floor(AW / h + 1e-6);
      for (let i = 0; i <= vCols; i++) {
        const x = X0 + i * h;
        pushLine(x, Y0, x, Y1, lw, c, { clip: true });
      }
      const mMin = Math.floor(-span / is);
      const mMax = Math.ceil(span / is);
      for (let m = mMin; m <= mMax; m++) {
        const k = m * is;
        pushLine(X0, Y0 + k, X1, Y0 + k + AW * t, lw, c, { clip: true });
        pushLine(X0, Y0 + k, X1, Y0 + k - AW * t, lw, c, { clip: true });
      }
      info = '30° / 90° / 150° lines';
      break;
    }
    case 'isodot': {
      const is = Math.max(s, 3.175);
      const h = (is * Math.sqrt(3)) / 2;
      const r = 0.22 + config.weight * 0.14;
      const vCols = Math.floor(AW / h + 1e-6);
      for (let n = 0; n <= vCols; n++) {
        const x = X0 + n * h;
        const yOff = n % 2 ? is / 2 : 0;
        const vRows = Math.floor((AH - yOff) / is + 1e-6);
        for (let j = 0; j <= vRows; j++) {
          pushCircle(x, Y0 + yOff + j * is, r, cd);
        }
      }
      info = 'triangular dot lattice';
      break;
    }
    case 'triangle': {
      const ts = Math.max(s, 3);
      const h = (ts * Math.sqrt(3)) / 2;
      const q = AH / Math.sqrt(3);
      const hRows = Math.floor(AH / h + 1e-6);
      for (let j = 0; j <= hRows; j++) {
        const y = Y1 - j * h;
        pushLine(X0, y, X1, y, lw, c, { clip: true });
      }
      const mMin = Math.floor(-(q + ts) / ts);
      const mMax = Math.ceil((AW + q + ts) / ts);
      for (let m = mMin; m <= mMax; m++) {
        const x = X0 + m * ts;
        pushLine(x, Y1, x + q, Y0, lw, c, { clip: true });
        pushLine(x, Y1, x - q, Y0, lw, c, { clip: true });
      }
      info = 'equilateral triangles';
      break;
    }
    case 'hex': {
      const hs = Math.max(s, 4);
      const r = hs * 0.6;
      const w = Math.sqrt(3) * r;
      let n = 0;
      const rowMax = Math.ceil((AH + r) / (1.5 * r));
      const colMax = Math.ceil((AW + w) / w);
      for (let row = 0; row <= rowMax; row++) {
        const y = Y0 + row * 1.5 * r;
        const xStart = X0 + (row % 2 ? w / 2 : 0);
        for (let col = 0; col <= colMax; col++) {
          const x = xStart + col * w;
          const pts: [number, number][] = [];
          for (let i = 0; i < 6; i++) {
            const a = (Math.PI / 180) * (60 * i - 30);
            pts.push([round4(x + r * Math.cos(a)), round4(y + r * Math.sin(a))]);
          }
          commands.push({ kind: 'polygon', points: pts, stroke: c, strokeWidth: round4(lw * 1.2), clip: true });
          if (config.hexCoords && row >= 1 && col >= 1 && x <= X1 - r * 0.6 && y <= Y1 - r * 0.6) {
            const label = `${String(col).padStart(2, '0')}${String(row).padStart(2, '0')}`;
            pushText(x, y - r * 0.42, label, Math.min(2.6, Math.max(1.5, r * 0.2)), '#64748B', 'middle');
          }
          n++;
        }
      }
      info = config.hexCoords ? `${n} numbered hexes (0101)` : `${n} hexagons`;
      break;
    }
    case 'diamond': {
      const ds = Math.max(s, 3);
      const mMin = Math.floor(-AH / ds);
      const mMax = Math.ceil(AW / ds);
      for (let m = mMin; m <= mMax; m++) {
        const x = X0 + m * ds;
        pushLine(x, Y1, x + AH, Y0, lw, c, { clip: true });
        pushLine(x, Y0, x + AH, Y1, lw, c, { clip: true });
      }
      info = '45° diamond lattice';
      break;
    }
    case 'perspective': {
      const ps = Math.max(s, 4);
      const vx = X0 + AW / 2;
      const vy = Y0 + AH * 0.42;
      const Rr = Math.hypot(AW, AH);
      for (let a = 0; a < 360; a += 7.5) {
        const rad = (a * Math.PI) / 180;
        pushLine(vx, vy, vx + Rr * Math.cos(rad), vy + Rr * Math.sin(rad), lw, c, { clip: true });
      }
      for (let x = X0; x <= X1 + 1e-6; x += ps * 3) {
        pushLine(x, Y0, x, Y1, lw * 0.7, c, { opacity: 0.6, clip: true });
      }
      pushLine(X0, vy, X1, vy, bw * 1.2, cd, { clip: true });
      pushCircle(vx, vy, bw * 2, cd, undefined, undefined, true);
      info = '1-point perspective';
      break;
    }
    case 'perspective2': {
      const ps = Math.max(s, 4);
      const vy = Y0 + AH * 0.44;
      const Rr = Math.hypot(AW, AH) * 1.2;
      for (let a = -64; a <= 64; a += 6.4) {
        const rad = (a * Math.PI) / 180;
        pushLine(X0, vy, X0 + Rr * Math.cos(rad), vy + Rr * Math.sin(rad), lw, c, { clip: true });
        pushLine(X1, vy, X1 - Rr * Math.cos(rad), vy + Rr * Math.sin(rad), lw, c, { clip: true });
      }
      for (let x = X0; x <= X1 + 1e-6; x += ps * 2.5) {
        pushLine(x, Y0, x, Y1, lw * 0.65, c, { opacity: 0.55, clip: true });
      }
      pushLine(X0, vy, X1, vy, bw * 1.2, cd, { clip: true });
      pushCircle(X0, vy, bw * 1.8, cd, undefined, undefined, true);
      pushCircle(X1, vy, bw * 1.8, cd, undefined, undefined, true);
      info = '2-point perspective';
      break;
    }
    case 'wireframe': {
      const barH = 7.5;
      pushRect(X0, Y0, AW, AH, { stroke: cd, strokeWidth: bw });
      pushRect(X0, Y0, AW, barH, { fill: c, opacity: 0.16 });
      pushLine(X0, Y0 + barH, X1, Y0 + barH, bw, cd);
      for (let d = 0; d < 3; d++) {
        pushCircle(X0 + 3.8 + d * 3.2, Y0 + barH / 2, 0.95, cd);
      }
      pushRect(X0 + 16, Y0 + 1.8, AW * 0.52, barH - 3.6, { rx: 1.5, stroke: cd, strokeWidth: lw });
      const colsN = 12;
      const pad = 4;
      const gut = 2.2;
      const innerW = AW - pad * 2;
      const colW = (innerW - gut * (colsN - 1)) / colsN;
      const bodyY = Y0 + barH + 2.5;
      const bodyH = Y1 - bodyY - 2.5;
      for (let i = 0; i < colsN; i++) {
        const cx = X0 + pad + i * (colW + gut);
        pushRect(cx, bodyY, colW, bodyH, { fill: c, opacity: 0.11 });
        pushLine(cx, bodyY, cx, bodyY + bodyH, lw * 0.7, c, { dashMm: dashLen, opacity: 0.65 });
        pushLine(cx + colW, bodyY, cx + colW, bodyY + bodyH, lw * 0.7, c, { dashMm: dashLen, opacity: 0.65 });
      }
      const rowS = Math.max(s, 6.35);
      for (let y = bodyY + rowS; y < bodyY + bodyH; y += rowS) {
        pushLine(X0 + pad, y, X1 - pad, y, lw * 0.6, c, { opacity: 0.45 });
      }
      info = '12-column UI wireframe';
      break;
    }
    case 'lined': {
      const ls = Math.max(s, 5);
      let n = 0;
      for (let y = Y0 + ls; y <= Y1 + 1e-6; y += ls, n++) {
        pushLine(X0, y, X1, y, lw * 1.2, c);
      }
      const mx = X0 + Math.min(25, AW * 0.15);
      pushLine(mx, Y0, mx, Y1, lw * 1.2, '#F87171');
      info = `${n} lines · ${round2(ls)} mm`;
      break;
    }
    case 'cornell':
    case 'cornellgrid': {
      const ls = Math.max(s, 5);
      const tY = Y0 + AH * 0.06;
      const sY = Y1 - AH * 0.18;
      const cX = X0 + AW * 0.3;
      const fs = Math.min(3, AH * 0.028);
      pushText(X0, Y0 + fs, 'Title / Topic', fs, '#475569');
      pushText(X1 - AW * 0.25, Y0 + fs, 'Date', fs, '#475569');
      pushLine(X0, tY, X1, tY, bw, cd);
      pushLine(X0, sY, X1, sY, bw, cd);
      pushLine(cX, tY, cX, sY, bw, cd);
      pushText(X0 + 1, tY + fs * 1.3, 'Cues', fs * 0.9, '#94A3B8');
      pushText(cX + 1.5, tY + fs * 1.3, 'Notes', fs * 0.9, '#94A3B8');
      pushText(X0 + 1, sY + fs * 1.3, 'Summary', fs * 0.9, '#94A3B8');
      if (config.styleId === 'cornellgrid') {
        const gs = Math.max(s, 4);
        const gMajor = getMajorInterval(gs);
        for (let x = cX + gs, i = 1; x < X1 - 0.5; x += gs, i++) {
          const b = config.major && gMajor > 0 && i % gMajor === 0;
          pushLine(x, tY, x, sY, b ? bw * 0.85 : lw, b ? cd : c);
        }
        for (let y = tY + gs, j = 1; y < sY - 0.5; y += gs, j++) {
          const b = config.major && gMajor > 0 && j % gMajor === 0;
          pushLine(cX, y, X1, y, b ? bw * 0.85 : lw, b ? cd : c);
        }
        for (let y = sY + Math.max(gs, 6); y <= Y1 + 1e-6; y += Math.max(gs, 6)) pushLine(X0, y, X1, y);
        info = 'Cornell · square grid notes';
      } else {
        for (let y = tY + ls; y < sY - 1; y += ls) pushLine(cX, y, X1, y);
        for (let y = sY + ls; y <= Y1 + 1e-6; y += ls) pushLine(X0, y, X1, y);
        info = 'Cues · Notes · Summary';
      }
      break;
    }
    case 'handwriting': {
      const u = Math.max(s, 4) * 0.95;
      const rh = u * 4;
      let n = 0;
      for (let y = Y0 + u * 0.3; y + 3 * u <= Y1 + 1e-6; y += rh, n++) {
        pushLine(X0, y, X1, y, lw * 1.2, c);
        pushLine(X0, y + u, X1, y + u, lw, c, { dashMm: dashLen });
        pushLine(X0, y + 2 * u, X1, y + 2 * u, lw * 1.8, cd);
        pushLine(X0, y + 3 * u, X1, y + 3 * u, lw * 0.8, c, { dashMm: dashLen, opacity: 0.6 });
      }
      info = `${n} rows · dashed midline`;
      break;
    }
    case 'tianzige':
    case 'mizige': {
      const b = Math.max(s * 2.4, 10);
      const g = fit(b);
      drawRectGrid(g, 1);
      for (let i = 0; i < g.cols; i++) {
        pushLine(g.x0 + (i + 0.5) * b, g.y0, g.x0 + (i + 0.5) * b, g.y1, lw, c, { dashMm: dashLen });
      }
      for (let j = 0; j < g.rows; j++) {
        pushLine(g.x0, g.y0 + (j + 0.5) * b, g.x1, g.y0 + (j + 0.5) * b, lw, c, { dashMm: dashLen });
      }
      if (config.styleId === 'mizige') {
        for (let i = 0; i < g.cols; i++) {
          for (let j = 0; j < g.rows; j++) {
            const x = g.x0 + i * b;
            const y = g.y0 + j * b;
            pushLine(x, y, x + b, y + b, lw, c, { dashMm: dashLen });
            pushLine(x + b, y, x, y + b, lw, c, { dashMm: dashLen });
          }
        }
      }
      pushRect(g.x0, g.y0, g.x1 - g.x0, g.y1 - g.y0, { stroke: cd, strokeWidth: bw * 1.4 });
      info = `${g.cols} × ${g.rows} boxes`;
      break;
    }
    case 'calligraphy': {
      const ls = Math.max(s, 5);
      for (let y = Y0, n = 0; y <= Y1 + 1e-6; y += ls, n++) {
        pushLine(X0, y, X1, y, n % 3 === 0 ? bw : lw, n % 3 === 0 ? cd : c, { clip: true });
      }
      const dx = AH / Math.tan((55 * Math.PI) / 180);
      for (let x = X0 - dx; x <= X1; x += ls * 2) {
        pushLine(x, Y1, x + dx, Y0, lw * 0.8, c, { opacity: 0.7, clip: true });
      }
      info = '55° slant guides';
      break;
    }
    case 'music': {
      const g2 = Math.max(1.6, s * 0.32);
      const sh = g2 * 4;
      const gap = sh * 1.9;
      let n = 0;
      for (let y = Y0 + gap * 0.3; y + sh <= Y1; y += sh + gap, n++) {
        for (let k = 0; k < 5; k++) {
          pushLine(X0, y + k * g2, X1, y + k * g2, lw * 1.1, cd);
        }
        pushLine(X0, y, X0, y + sh, bw, cd);
        pushLine(X1, y, X1, y + sh, bw, cd);
      }
      info = `${n} staves`;
      break;
    }
    case 'guitartab': {
      const g2 = Math.max(1.8, Math.min(3.2, s * 0.36));
      const sh = g2 * 5;
      const gap = sh * 1.55;
      const fs = Math.min(2.7, g2 * 1.35);
      let n = 0;
      for (let y = Y0 + gap * 0.25; y + sh <= Y1; y += sh + gap, n++) {
        for (let k = 0; k < 6; k++) {
          pushLine(X0, y + k * g2, X1, y + k * g2, lw * 1.05, cd);
        }
        pushLine(X0, y, X0, y + sh, bw * 1.1, cd);
        pushLine(X0 + AW * 0.52, y, X0 + AW * 0.52, y + sh, lw, cd);
        pushLine(X1, y, X1, y + sh, bw * 1.1, cd);
        pushText(X0 + 3.2, y + sh * 0.28, 'T', fs, '#334155', 'middle');
        pushText(X0 + 3.2, y + sh * 0.58, 'A', fs, '#334155', 'middle');
        pushText(X0 + 3.2, y + sh * 0.88, 'B', fs, '#334155', 'middle');
      }
      info = `${n} TAB staves · 6 strings`;
      break;
    }
    case 'knitting': {
      const ks = Math.max(s, 2.5);
      const g = fit(ks, ks * 0.8);
      drawRectGrid(g, config.major ? 10 : 0);
      info = `${g.cols} × ${g.rows} stitches · 5:4`;
      break;
    }
    case 'crossstitch': {
      const cs = Math.max(s, 2.5);
      const g = fit(cs);
      drawRectGrid(g, 10);
      const cx = g.x0 + Math.floor(g.cols / 2) * cs;
      const cy = g.y0 + Math.floor(g.rows / 2) * cs;
      const a = Math.max(1.4, cs * 0.35);
      commands.push(
        {
          kind: 'triangle',
          points: [
            [round4(cx), round4(g.y0 - 0.4)],
            [round4(cx - a / 2), round4(g.y0 - 0.4 - a)],
            [round4(cx + a / 2), round4(g.y0 - 0.4 - a)],
          ],
          fill: cd,
        },
        {
          kind: 'triangle',
          points: [
            [round4(cx), round4(g.y1 + 0.4)],
            [round4(cx - a / 2), round4(g.y1 + 0.4 + a)],
            [round4(cx + a / 2), round4(g.y1 + 0.4 + a)],
          ],
          fill: cd,
        },
        {
          kind: 'triangle',
          points: [
            [round4(g.x0 - 0.4), round4(cy)],
            [round4(g.x0 - 0.4 - a), round4(cy - a / 2)],
            [round4(g.x0 - 0.4 - a), round4(cy + a / 2)],
          ],
          fill: cd,
        },
        {
          kind: 'triangle',
          points: [
            [round4(g.x1 + 0.4), round4(cy)],
            [round4(g.x1 + 0.4 + a), round4(cy - a / 2)],
            [round4(g.x1 + 0.4 + a), round4(cy + a / 2)],
          ],
          fill: cd,
        },
      );
      info = `${g.cols} × ${g.rows} · center marks`;
      break;
    }
    case 'pixel': {
      const ps = Math.max(s, 2.5);
      const g = fit(ps);
      drawRectGrid(g, config.major ? 8 : 0);
      info = `${g.cols} × ${g.rows} pixels`;
      break;
    }
    case 'brick': {
      const bs = Math.max(s, 4);
      const sy = bs * 0.75;
      const g = fit(bs, sy);
      for (let j = 0; j <= g.rows; j++) {
        pushLine(g.x0, g.y0 + j * sy, g.x1, g.y0 + j * sy);
      }
      for (let j = 0; j < g.rows; j++) {
        const y = g.y0 + j * sy;
        pushLine(g.x0, y, g.x0, y + sy);
        pushLine(g.x1, y, g.x1, y + sy);
        for (let x = g.x0 + (j % 2 ? bs / 2 : bs); x < g.x1 - 1e-6; x += bs) {
          pushLine(x, y, x, y + sy);
        }
      }
      info = `${g.rows} offset rows`;
      break;
    }
    case 'quilting': {
      const qs = Math.max(s, 6.35);
      const g = fit(qs);
      drawRectGrid(g, config.major ? 4 : 0);
      for (let i = 0; i < g.cols; i++) {
        for (let j = 0; j < g.rows; j++) {
          const x = g.x0 + i * qs;
          const y = g.y0 + j * qs;
          if ((i + j) % 2 === 0) {
            pushLine(x, y, x + qs, y + qs, lw * 0.85, c, { dashMm: dashLen, opacity: 0.65 });
          } else {
            pushLine(x + qs, y, x, y + qs, lw * 0.85, c, { dashMm: dashLen, opacity: 0.65 });
          }
        }
      }
      pushRect(g.x0, g.y0, g.x1 - g.x0, g.y1 - g.y0, { stroke: cd, strokeWidth: bw * 1.25 });
      info = `${g.cols} × ${g.rows} HST blocks`;
      break;
    }
    case 'ledger': {
      const cols: [string, number][] = [
        ['Date', 0.13],
        ['Description', 0.41],
        ['Ref', 0.09],
        ['Debit', 0.123],
        ['Credit', 0.123],
        ['Balance', 0.124],
      ];
      const rh = Math.max(s * 1.1, 6);
      const hh = rh * 1.3;
      const fs = Math.min(2.6, hh * 0.38);
      pushRect(X0, Y0, AW, hh, { fill: c, opacity: 0.2 });
      let x = X0;
      for (const [nm, p] of cols) {
        pushText(x + 1, Y0 + hh * 0.64, nm, fs, '#334155');
        x += AW * p;
      }
      let n = 0;
      for (let y = Y0 + hh; y + rh <= Y1 + 1e-6; y += rh, n++) {
        pushLine(X0, y + rh, X1, y + rh);
      }
      const yE = Y0 + hh + n * rh;
      pushLine(X0, Y0 + hh, X1, Y0 + hh, bw, cd);
      pushLine(X0, Y0 + hh + bw * 2.4, X1, Y0 + hh + bw * 2.4, bw * 0.6, cd);
      x = X0;
      for (const [, p] of cols.slice(0, -1)) {
        x += AW * p;
        pushLine(x, Y0, x, yE, lw * 1.3, cd);
      }
      pushRect(X0, Y0, AW, yE - Y0, { stroke: cd, strokeWidth: bw });
      info = `${n} rows · 6 columns`;
      break;
    }
    case 'table': {
      const nc = AW > AH ? 6 : 4;
      const rh = Math.max(s * 1.4, 7);
      const cw = AW / nc;
      const n = Math.floor(AH / rh);
      const yE = Y0 + n * rh;
      pushRect(X0, Y0, AW, rh, { fill: c, opacity: 0.2 });
      for (let j = 0; j <= n; j++) {
        pushLine(X0, Y0 + j * rh, X1, Y0 + j * rh, j === 1 ? bw : lw, j === 1 ? cd : c);
      }
      for (let i = 1; i < nc; i++) {
        pushLine(X0 + i * cw, Y0, X0 + i * cw, yE, lw, cd);
      }
      pushRect(X0, Y0, AW, yE - Y0, { stroke: cd, strokeWidth: bw });
      info = `${nc} columns × ${n - 1} rows`;
      break;
    }
    case 'checklist': {
      const rh = Math.max(s * 1.3, 7.5);
      const bx = rh * 0.46;
      let n = 0;
      for (let y = Y0; y + rh <= Y1 + 1e-6; y += rh, n++) {
        pushRect(X0 + 0.5, y + (rh - bx) / 2, bx, bx, { rx: bx * 0.18, stroke: cd, strokeWidth: lw * 1.5 });
        pushLine(X0 + bx + 3, y + rh * 0.78, X1, y + rh * 0.78);
      }
      info = `${n} items`;
      break;
    }
    case 'calendar': {
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const cw = AW / 7;
      const th = Math.min(14, AH * 0.09);
      const dh = Math.min(7, AH * 0.05);
      const y0 = Y0 + th;
      const ch = (Y1 - y0 - dh) / 6;
      pushText(X0, Y0 + th * 0.6, 'Month ________', Math.min(5.5, th * 0.42), '#334155');
      pushText(X1, Y0 + th * 0.6, 'Year ______', Math.min(3.6, th * 0.3), '#64748B', 'end');
      pushRect(X0, y0, AW, dh, { fill: c, opacity: 0.22 });
      pushRect(X0, y0 + dh, cw, Y1 - y0 - dh, { fill: c, opacity: 0.07 });
      pushRect(X0 + 6 * cw, y0 + dh, cw, Y1 - y0 - dh, { fill: c, opacity: 0.07 });
      days.forEach((d, i) => pushText(X0 + (i + 0.5) * cw, y0 + dh * 0.68, d, Math.min(2.8, dh * 0.45), '#334155', 'middle'));
      for (let i = 0; i <= 7; i++) pushLine(X0 + i * cw, y0, X0 + i * cw, Y1, lw * 1.3, cd);
      pushLine(X0, y0, X1, y0, lw * 1.3, cd);
      for (let j = 0; j <= 6; j++) pushLine(X0, y0 + dh + j * ch, X1, y0 + dh + j * ch, j === 0 ? bw : lw * 1.3, cd);
      info = '7 × 6 month grid';
      break;
    }
    case 'weekly': {
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const hours = ['7 AM', '8 AM', '9 AM', '10 AM', '11 AM', '12 PM', '1 PM', '2 PM', '3 PM', '4 PM', '5 PM', '6 PM', '7 PM', '8 PM', '9 PM'];
      const th = Math.min(11, AH * 0.065);
      const hh = Math.min(7.5, AH * 0.048);
      const y0 = Y0 + th;
      const timeW = Math.max(15, AW * 0.105);
      const dayW = (AW - timeW) / 7;
      const rh = (Y1 - y0 - hh) / hours.length;
      pushText(X0, Y0 + th * 0.62, 'Week of ________________', Math.min(4.2, th * 0.42), '#334155');
      pushRect(X0, y0, AW, hh, { fill: c, opacity: 0.22 });
      pushText(X0 + timeW / 2, y0 + hh * 0.66, 'Time', Math.min(2.4, hh * 0.38), '#334155', 'middle');
      days.forEach((d, i) => {
        pushText(X0 + timeW + (i + 0.5) * dayW, y0 + hh * 0.66, d, Math.min(2.6, hh * 0.4), '#334155', 'middle');
      });
      pushLine(X0, y0 + hh, X1, y0 + hh, bw, cd);
      hours.forEach((hr, idx) => {
        const ry = y0 + hh + idx * rh;
        pushText(X0 + timeW - 1.5, ry + rh * 0.6, hr, Math.min(2.15, rh * 0.34), '#475569', 'end');
        pushLine(X0 + timeW, ry + rh * 0.5, X1, ry + rh * 0.5, lw * 0.7, c, { dashMm: dashLen, opacity: 0.45 });
        pushLine(X0, ry + rh, X1, ry + rh, lw, c);
      });
      pushLine(X0 + timeW, y0, X0 + timeW, Y1, bw * 0.9, cd);
      for (let i = 1; i < 7; i++) {
        pushLine(X0 + timeW + i * dayW, y0, X0 + timeW + i * dayW, Y1, lw * 1.1, cd);
      }
      pushRect(X0, y0, AW, Y1 - y0, { stroke: cd, strokeWidth: bw });
      info = 'Mon-Sun · 7 AM-9 PM';
      break;
    }
    case 'habit': {
      const th = Math.min(11, AH * 0.065);
      const hh = Math.min(7, AH * 0.045);
      const y0 = Y0 + th;
      const labelW = AW > AH ? AW * 0.24 : AW * 0.29;
      const dayW = (AW - labelW) / 31;
      const rh = Math.max(s * 1.15, 6.8);
      const n = Math.max(1, Math.floor((Y1 - y0 - hh) / rh));
      const yE = y0 + hh + n * rh;
      pushText(X0, Y0 + th * 0.62, 'Monthly Habit Tracker', Math.min(4.2, th * 0.42), '#334155');
      pushText(X1, Y0 + th * 0.62, 'Month ____________', Math.min(3.4, th * 0.34), '#64748B', 'end');
      pushRect(X0, y0, AW, hh, { fill: c, opacity: 0.22 });
      pushText(X0 + 1.8, y0 + hh * 0.67, 'Habit / Daily Goal', Math.min(2.5, hh * 0.4), '#334155');
      const dayFs = Math.min(2.05, dayW * 0.5);
      for (let d = 1; d <= 31; d++) {
        pushText(X0 + labelW + (d - 0.5) * dayW, y0 + hh * 0.66, String(d), dayFs, '#334155', 'middle');
      }
      pushLine(X0, y0 + hh, X1, y0 + hh, bw, cd);
      for (let j = 1; j <= n; j++) {
        pushLine(X0, y0 + hh + j * rh, X1, y0 + hh + j * rh, lw, c);
      }
      pushLine(X0 + labelW, y0, X0 + labelW, yE, bw * 0.95, cd);
      for (let d = 1; d < 31; d++) {
        const wk = d % 7 === 0;
        pushLine(X0 + labelW + d * dayW, y0, X0 + labelW + d * dayW, yE, wk ? bw * 0.85 : lw * 0.85, wk ? cd : c);
      }
      pushRect(X0, y0, AW, yE - y0, { stroke: cd, strokeWidth: bw });
      info = `${n} habits × 31 days`;
      break;
    }
    case 'gantt': {
      const th = Math.min(11, AH * 0.065);
      const hh = Math.min(7.5, AH * 0.048);
      const y0 = Y0 + th;
      const taskW = AW * 0.36;
      const ownerW = AW * 0.14;
      const weeks = 8;
      const wkW = (AW - taskW - ownerW) / weeks;
      const rh = Math.max(s * 1.2, 7);
      const n = Math.max(1, Math.floor((Y1 - y0 - hh) / rh));
      const yE = y0 + hh + n * rh;
      pushText(X0, Y0 + th * 0.62, 'Project ________________________', Math.min(4.2, th * 0.42), '#334155');
      pushText(X1, Y0 + th * 0.62, 'Start Date __________', Math.min(3.3, th * 0.34), '#64748B', 'end');
      pushRect(X0, y0, AW, hh, { fill: c, opacity: 0.22 });
      const fs = Math.min(2.5, hh * 0.38);
      pushText(X0 + 1.8, y0 + hh * 0.66, 'Task / Deliverable', fs, '#334155');
      pushText(X0 + taskW + 1.5, y0 + hh * 0.66, 'Owner', fs, '#334155');
      for (let w = 1; w <= weeks; w++) {
        pushText(X0 + taskW + ownerW + (w - 0.5) * wkW, y0 + hh * 0.66, `W${w}`, fs, '#334155', 'middle');
      }
      pushLine(X0, y0 + hh, X1, y0 + hh, bw, cd);
      for (let j = 1; j <= n; j++) {
        pushLine(X0, y0 + hh + j * rh, X1, y0 + hh + j * rh, lw, c);
      }
      pushLine(X0 + taskW, y0, X0 + taskW, yE, lw * 1.25, cd);
      pushLine(X0 + taskW + ownerW, y0, X0 + taskW + ownerW, yE, bw * 0.9, cd);
      for (let w = 0; w < weeks; w++) {
        const wx = X0 + taskW + ownerW + w * wkW;
        pushLine(wx + wkW / 2, y0 + hh, wx + wkW / 2, yE, lw * 0.65, c, { dashMm: dashLen, opacity: 0.5 });
        if (w > 0) pushLine(wx, y0, wx, yE, lw * 1.1, cd);
      }
      pushRect(X0, y0, AW, yE - y0, { stroke: cd, strokeWidth: bw });
      info = `${n} tasks × 8 weeks`;
      break;
    }
    case 'signinsheet': {
      const cols: [string, number][] = [
        ['#', 0.065],
        ['Full Name', 0.285],
        ['Email / Phone / Dept', 0.29],
        ['Time', 0.13],
        ['Signature', 0.23],
      ];
      const th = Math.min(11, AH * 0.065);
      const rh = Math.max(s * 1.35, 8);
      const hh = Math.min(8, rh * 1.05);
      const y0 = Y0 + th;
      const n = Math.max(1, Math.floor((Y1 - y0 - hh) / rh));
      const yE = y0 + hh + n * rh;
      pushText(X0, Y0 + th * 0.62, 'Event / Class ________________________', Math.min(4.1, th * 0.41), '#334155');
      pushText(X1, Y0 + th * 0.62, 'Date __________', Math.min(3.3, th * 0.34), '#64748B', 'end');
      pushRect(X0, y0, AW, hh, { fill: c, opacity: 0.22 });
      const fs = Math.min(2.5, hh * 0.38);
      let x = X0;
      for (const [nm, p] of cols) {
        pushText(nm === '#' ? x + (AW * p) / 2 : x + 1.5, y0 + hh * 0.66, nm, fs, '#334155', nm === '#' ? 'middle' : 'start');
        x += AW * p;
      }
      pushLine(X0, y0 + hh, X1, y0 + hh, bw, cd);
      for (let j = 1; j <= n; j++) {
        const ry = y0 + hh + j * rh;
        pushText(X0 + (AW * cols[0][1]) / 2, ry - rh * 0.34, String(j), Math.min(2.2, rh * 0.3), '#64748B', 'middle');
        pushLine(X0, ry, X1, ry, lw, c);
      }
      x = X0;
      for (const [, p] of cols.slice(0, -1)) {
        x += AW * p;
        pushLine(x, y0, x, yE, lw * 1.2, cd);
      }
      pushRect(X0, y0, AW, yE - y0, { stroke: cd, strokeWidth: bw });
      info = `${n} sign-in rows · 5 cols`;
      break;
    }
    case 'storyboard': {
      const pc = AW > AH ? 3 : 2;
      const pr = AW > AH ? 2 : 3;
      const cw = AW / pc;
      const ch = AH / pr;
      const pad = Math.min(cw, ch) * 0.08;
      let k = 1;
      for (let b = 0; b < pr; b++) {
        for (let a = 0; a < pc; a++) {
          const fw = cw - pad * 2;
          const fh = Math.min((fw * 9) / 16, ch * 0.6);
          const x = X0 + a * cw + pad;
          const y = Y0 + b * ch + pad;
          const ls = Math.min(6, (ch - fh - pad * 1.5) / 3);
          pushRect(x, y, fw, fh, { fill: '#FFFFFF', stroke: cd, strokeWidth: bw });
          pushText(x, y - 0.9, `Scene ${k++}`, Math.min(2.6, pad * 0.7), '#64748B');
          for (let q = 1; q <= 2; q++) pushLine(x, y + fh + q * ls, x + fw, y + fh + q * ls);
        }
      }
      info = `${pc * pr} frames · 16:9`;
      break;
    }
    default: {
      const g = fit(s);
      drawRectGrid(g, config.major ? majorEvery : 0);
      info = `${g.cols} × ${g.rows} squares`;
    }
  }

  if (config.bindingMargin && H >= 200) {
    // Faint standard binder punch-hole guides (mirrors automatically on duplex even pages)
    const holeX = bindingSide === 'left' ? 11.5 : W - 11.5;
    const isUsBinder =
      config.paper === 'letter' ||
      config.paper === 'legal' ||
      config.paper === 'tabloid' ||
      config.paper === 'archc' ||
      config.paper === 'archd';
    const holeYs = isUsBinder
      ? [H / 2 - 107.95, H / 2, H / 2 + 107.95] // Standard US 3-hole (4.25 in = 107.95 mm spacing)
      : [H / 2 - 40, H / 2 + 40]; // Standard ISO 838 2-hole (80 mm spacing)
    for (const hy of holeYs) {
      if (hy > 10 && hy < H - 10) {
        pushCircle(holeX, hy, 3.0, undefined, '#CBD5E1', 0.22);
        pushCircle(holeX, hy, 0.35, '#CBD5E1');
      }
    }
  }

  if (config.calibration) {
    const calY = Math.min(H - margin - 1.5, H - 6.5);
    const calColor = '#475569';
    const subTickColor = '#64748B';
    // 50 mm precision vernier metric calibration ruler (left): 1 mm / 5 mm / 10 mm ticks
    pushLine(X0, calY, X0 + 50, calY, 0.3, calColor);
    for (let mm = 0; mm <= 50; mm++) {
      const isCm = mm % 10 === 0;
      const isHalfCm = !isCm && mm % 5 === 0;
      const tickH = isCm ? 2.1 : isHalfCm ? 1.4 : 0.8;
      const tickW = isCm ? 0.3 : isHalfCm ? 0.22 : 0.14;
      pushLine(X0 + mm, calY - tickH, X0 + mm, calY, tickW, isCm || isHalfCm ? calColor : subTickColor);
      if (isCm) {
        const cmVal = mm / 10;
        pushText(X0 + mm, calY - 2.45, cmVal === 5 ? '5 cm' : String(cmVal), 1.8, calColor, cmVal === 0 ? 'start' : 'middle');
      }
    }
    pushText(X0 + 53, calY - 0.3, AW < 130 ? '50 mm' : '50 mm scale check (print at 100%)', 2.35, calColor);

    // 1 inch (25.4 mm) precision imperial calibration ruler (right): 1/8" / 1/4" / 1/2" / 1" ticks
    const ix = X1 - 25.4;
    pushLine(ix, calY, X1, calY, 0.3, calColor);
    for (let k = 0; k <= 8; k++) {
      const tx = ix + (k * 25.4) / 8;
      const isWhole = k === 0 || k === 8;
      const isHalf = k === 4;
      const isQuarter = k === 2 || k === 6;
      const tickH = isWhole ? 2.1 : isHalf ? 1.65 : isQuarter ? 1.25 : 0.8;
      const tickW = isWhole ? 0.3 : isHalf ? 0.24 : isQuarter ? 0.18 : 0.14;
      pushLine(tx, calY - tickH, tx, calY, tickW, isWhole || isHalf || isQuarter ? calColor : subTickColor);
      if (k === 0) pushText(tx, calY - 2.45, '0', 1.8, calColor, 'start');
      else if (k === 4) pushText(tx, calY - 2.45, '1/2', 1.65, calColor, 'middle');
      else if (k === 8) pushText(tx, calY - 2.45, '1"', 1.8, calColor, 'end');
    }
    pushText(ix - 2, calY - 0.3, '1 in', 2.35, calColor, 'end');
  }

  return {
    widthMm: W,
    heightMm: H,
    clipBox: { x: round4(X0), y: round4(Y0), w: round4(AW), h: round4(AH) },
    commands,
    info,
  };
}
