import type { DrawCommand, GridConfig, GridScene, Orientation, PaperId, PaperSpec } from './types';

export const PAPERS: Record<PaperId, PaperSpec> = {
  letter: { id: 'letter', name: 'Letter', label: 'Letter · 8.5 × 11 in', widthMm: 215.9, heightMm: 279.4 },
  a4: { id: 'a4', name: 'A4', label: 'A4 · 210 × 297 mm', widthMm: 210, heightMm: 297 },
  legal: { id: 'legal', name: 'Legal', label: 'Legal · 8.5 × 14 in', widthMm: 215.9, heightMm: 355.6 },
  a3: { id: 'a3', name: 'A3', label: 'A3 · 297 × 420 mm', widthMm: 297, heightMm: 420 },
};

export const GRID_SIZES = [
  { label: '1/8 inch', mm: 3.175, unit: 'in' },
  { label: '1/5 inch', mm: 5.08, unit: 'in' },
  { label: '1/4 inch', mm: 6.35, unit: 'in' },
  { label: '1/2 inch', mm: 12.7, unit: 'in' },
  { label: '1 inch', mm: 25.4, unit: 'in' },
  { label: '2 mm', mm: 2, unit: 'mm' },
  { label: '5 mm', mm: 5, unit: 'mm' },
  { label: '1 cm', mm: 10, unit: 'mm' },
] as const;

export const LINE_COLORS = [
  { name: 'Sky Blue', hex: '#93C5FD' },
  { name: 'Cool Gray', hex: '#B6C2D2' },
  { name: 'Slate Black', hex: '#64748B' },
  { name: 'Mint Green', hex: '#86C9A0' },
  { name: 'Coral Red', hex: '#F4A3B0' },
  { name: 'Warm Amber', hex: '#E7B94A' },
  { name: 'Soft Violet', hex: '#A99BF0' },
] as const;

const round2 = (v: number): number => Math.round(v * 100) / 100;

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
    [2, 5],     // 2 mm -> every 1 cm (5 squares)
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

export function buildGridScene(config: GridConfig): GridScene {
  const [W, H] = getPaperDimensions(config.paper, config.orient);
  const defaultMargin = config.paper === 'a4' || config.paper === 'a3' ? 10 : 12.7;
  const margin = config.marginMm ?? defaultMargin;
  const top = config.header ? margin + 13 : margin;
  const bottom = config.calibration ? margin + 8 : margin;
  const X0 = margin;
  const Y0 = top;
  const X1 = W - margin;
  const Y1 = H - bottom;
  const AW = X1 - X0;
  const AH = Y1 - Y0;

  const c = config.color;
  const cd = darkenHex(c, 0.7);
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
      x1: round2(x1),
      y1: round2(y1),
      x2: round2(x2),
      y2: round2(y2),
      width: round2(width),
      color,
      dashMm: opts?.dashMm ? round2(opts.dashMm) : undefined,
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
      x: round2(x),
      y: round2(y),
      text,
      size: round2(size),
      color,
      anchor,
      italic,
    });
  };

  const pushCircle = (cx: number, cy: number, r: number, fill?: string, stroke?: string, strokeWidth?: number, clip?: boolean) => {
    commands.push({
      kind: 'circle',
      cx: round2(cx),
      cy: round2(cy),
      r: round2(r),
      fill,
      stroke,
      strokeWidth: strokeWidth ? round2(strokeWidth) : undefined,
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
      x: round2(x),
      y: round2(y),
      w: round2(w),
      h: round2(h),
      stroke: opts.stroke,
      strokeWidth: opts.strokeWidth ? round2(opts.strokeWidth) : undefined,
      fill: opts.fill,
      opacity: opts.opacity,
      rx: opts.rx ? round2(opts.rx) : undefined,
      clip: opts.clip,
    });
  };

  const pushArrowRight = (x: number, y: number, scale = bw, color = AX) => {
    commands.push({
      kind: 'triangle',
      points: [
        [round2(x), round2(y)],
        [round2(x - scale * 5), round2(y - scale * 2.5)],
        [round2(x - scale * 5), round2(y + scale * 2.5)],
      ],
      fill: color,
    });
  };

  const pushArrowUp = (x: number, y: number, scale = bw, color = AX) => {
    commands.push({
      kind: 'triangle',
      points: [
        [round2(x), round2(y)],
        [round2(x - scale * 2.5), round2(y + scale * 5)],
        [round2(x + scale * 2.5), round2(y + scale * 5)],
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

  const dashLen = lw * 4;

  if (config.header) {
    const hy = margin + 7;
    pushText(X0, hy, 'Name', 3.4);
    pushLine(X0 + 11, hy + 0.8, X0 + AW * 0.55, hy + 0.8, 0.25, '#94A3B8');
    pushText(X0 + AW * 0.6, hy, 'Date', 3.4);
    pushLine(X0 + AW * 0.6 + 9, hy + 0.8, X1, hy + 0.8, 0.25, '#94A3B8');
  }

  let info = '';

  const majorEvery = getMajorInterval(s);

  switch (config.styleId) {
    case 'square': {
      const g = fit(s);
      drawRectGrid(g, config.major ? majorEvery : 0);
      info = `${g.cols} × ${g.rows} squares`;
      break;
    }
    case 'engineering': {
      const g = fit(s);
      drawRectGrid(g, 5);
      pushRect(g.x0, g.y0, g.x1 - g.x0, g.y1 - g.y0, { stroke: cd, strokeWidth: bw * 1.5 });
      info = `${g.cols} × ${g.rows} · bold every 5`;
      break;
    }
    case 'coord4':
    case 'coord4blank': {
      const g = fit(s);
      drawRectGrid(g, config.major ? majorEvery : 0);
      const ci = Math.floor(g.cols / 2);
      const cj = Math.floor(g.rows / 2);
      const cx = g.x0 + ci * s;
      const cy = g.y0 + cj * s;
      const k = s >= 9 ? 1 : majorEvery >= 4 ? majorEvery : 4;
      const fs = Math.min(2.6, s * 0.42 + 0.6);
      pushLine(g.x0, cy, g.x1, cy, bw * 1.3, AX);
      pushLine(cx, g.y0, cx, g.y1, bw * 1.3, AX);
      pushArrowRight(g.x1, cy);
      pushArrowUp(cx, g.y0);
      if (config.styleId === 'coord4') {
        for (let i = -ci; i <= g.cols - ci; i++) {
          if (i !== 0 && i % k === 0) pushText(cx + i * s, cy + fs + 1, String(i), fs, '#475569', 'middle');
        }
        for (let j = -(g.rows - cj); j <= cj; j++) {
          if (j !== 0 && j % k === 0) pushText(cx - 1.1, cy - j * s + fs * 0.35, String(j), fs, '#475569', 'end');
        }
      }
      info = config.styleId === 'coord4' ? '4 quadrants · labeled axes' : '4 quadrants · blank axes';
      break;
    }
    case 'coord1': {
      const g = fit(s);
      drawRectGrid(g, config.major ? majorEvery : 0);
      const ox = g.x0 + 2 * s;
      const oy = g.y1 - 2 * s;
      const k = s >= 9 ? 1 : majorEvery >= 4 ? majorEvery : 4;
      const fs = Math.min(2.6, s * 0.42 + 0.6);
      pushLine(ox, oy, g.x1, oy, bw * 1.3, AX);
      pushLine(ox, oy, ox, g.y0, bw * 1.3, AX);
      pushArrowRight(g.x1, oy);
      pushArrowUp(ox, g.y0);
      pushText(ox - 1.1, oy + fs + 1, '0', fs, '#475569', 'end');
      for (let i = k; i <= g.cols - 3; i += k) {
        pushText(ox + i * s, oy + fs + 1, String(i), fs, '#475569', 'middle');
      }
      for (let j = k; j <= g.rows - 3; j += k) {
        pushText(ox - 1.1, oy - j * s + fs * 0.35, String(j), fs, '#475569', 'end');
      }
      info = 'Quadrant I · labeled axes';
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
      let n = 0;
      for (let rr = s; rr <= Rr + 1e-6; rr += s, n++) {
        const b = config.major && (n + 1) % 5 === 0;
        pushCircle(cx, cy, rr, undefined, b ? cd : c, b ? bw : lw);
      }
      info = `${n} rings · 15° spokes`;
      break;
    }
    case 'semilog':
    case 'loglog': {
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
        let i = 0;
        for (let x = X0; x <= X1 + 1e-6; x += s, i++) {
          const b = config.major && majorEvery > 0 && i % majorEvery === 0;
          pushLine(x, Y0, x, Y1, b ? bw : lw, b ? cd : c);
        }
        pushLine(X1, Y0, X1, Y1, bw, cd);
      }
      info = config.styleId === 'loglog' ? '2 × 3 log cycles' : '3 log cycles × linear';
      break;
    }
    case 'dot': {
      const g = fit(s);
      const r = 0.22 + config.weight * 0.14;
      for (let i = 0; i <= g.cols; i++) {
        for (let j = 0; j <= g.rows; j++) {
          const b = config.major && majorEvery > 0 && i % majorEvery === 0 && j % majorEvery === 0;
          pushCircle(g.x0 + i * s, g.y0 + j * s, b ? r * 1.6 : r, cd);
        }
      }
      info = `${g.cols + 1} × ${g.rows + 1} dots`;
      break;
    }
    case 'iso': {
      const h = (s * Math.sqrt(3)) / 2;
      const t = Math.tan(Math.PI / 6);
      const span = AH + AW * t;
      for (let x = X0; x <= X1 + 1e-6; x += h) {
        pushLine(x, Y0, x, Y1, lw, c, { clip: true });
      }
      for (let k = -span; k <= span; k += s) {
        pushLine(X0, Y0 + k, X1, Y0 + k + AW * t, lw, c, { clip: true });
        pushLine(X0, Y0 + k, X1, Y0 + k - AW * t, lw, c, { clip: true });
      }
      info = '30° / 90° / 150° lines';
      break;
    }
    case 'isodot': {
      const h = (s * Math.sqrt(3)) / 2;
      const r = 0.22 + config.weight * 0.14;
      let n = 0;
      for (let x = X0; x <= X1 + 1e-6; x += h, n++) {
        for (let y = Y0 + (n % 2 ? s / 2 : 0); y <= Y1 + 1e-6; y += s) {
          pushCircle(x, y, r, cd);
        }
      }
      info = 'triangular dot lattice';
      break;
    }
    case 'triangle': {
      const h = (s * Math.sqrt(3)) / 2;
      const q = AH / Math.sqrt(3);
      for (let y = Y1; y >= Y0 - 1e-6; y -= h) {
        pushLine(X0, y, X1, y, lw, c, { clip: true });
      }
      for (let x = X0 - q - s; x <= X1 + q + s; x += s) {
        pushLine(x, Y1, x + q, Y0, lw, c, { clip: true });
        pushLine(x, Y1, x - q, Y0, lw, c, { clip: true });
      }
      info = 'equilateral triangles';
      break;
    }
    case 'hex': {
      const r = s * 0.6;
      const w = Math.sqrt(3) * r;
      let n = 0;
      for (let row = 0, y = Y0; y < Y1 + r; y += 1.5 * r, row++) {
        for (let x = X0 + (row % 2 ? w / 2 : 0); x < X1 + w; x += w) {
          const pts: [number, number][] = [];
          for (let i = 0; i < 6; i++) {
            const a = (Math.PI / 180) * (60 * i - 30);
            pts.push([round2(x + r * Math.cos(a)), round2(y + r * Math.sin(a))]);
          }
          commands.push({ kind: 'polygon', points: pts, stroke: c, strokeWidth: round2(lw * 1.2), clip: true });
          n++;
        }
      }
      info = `${n} hexagons`;
      break;
    }
    case 'diamond': {
      for (let x = X0 - AH; x <= X1 + 1e-6; x += s) {
        pushLine(x, Y1, x + AH, Y0, lw, c, { clip: true });
        pushLine(x, Y0, x + AH, Y1, lw, c, { clip: true });
      }
      info = '45° diamond lattice';
      break;
    }
    case 'perspective': {
      const vx = X0 + AW / 2;
      const vy = Y0 + AH * 0.42;
      const Rr = Math.hypot(AW, AH);
      for (let a = 0; a < 360; a += 7.5) {
        const rad = (a * Math.PI) / 180;
        pushLine(vx, vy, vx + Rr * Math.cos(rad), vy + Rr * Math.sin(rad), lw, c, { clip: true });
      }
      for (let x = X0; x <= X1 + 1e-6; x += s * 3) {
        pushLine(x, Y0, x, Y1, lw * 0.7, c, { opacity: 0.6, clip: true });
      }
      pushLine(X0, vy, X1, vy, bw * 1.2, cd, { clip: true });
      pushCircle(vx, vy, bw * 2, cd, undefined, undefined, true);
      info = '1-point perspective';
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
    case 'cornell': {
      const ls = Math.max(s, 5);
      const tY = Y0 + AH * 0.06;
      const sY = Y1 - AH * 0.18;
      const cX = X0 + AW * 0.3;
      const fs = Math.min(3, AH * 0.028);
      pushText(X0, Y0 + fs, 'Title / Topic', fs, '#475569');
      pushLine(X0, tY, X1, tY, bw, cd);
      pushLine(X0, sY, X1, sY, bw, cd);
      pushLine(cX, tY, cX, sY, bw, cd);
      pushText(X0 + 1, tY + fs * 1.3, 'Cues', fs * 0.9, '#94A3B8');
      pushText(cX + 1.5, tY + fs * 1.3, 'Notes', fs * 0.9, '#94A3B8');
      pushText(X0 + 1, sY + fs * 1.3, 'Summary', fs * 0.9, '#94A3B8');
      for (let y = tY + ls; y < sY - 1; y += ls) pushLine(cX, y, X1, y);
      for (let y = sY + ls; y <= Y1 + 1e-6; y += ls) pushLine(X0, y, X1, y);
      info = 'Cues · Notes · Summary';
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
    case 'knitting': {
      const g = fit(s, s * 0.8);
      drawRectGrid(g, config.major ? 10 : 0);
      info = `${g.cols} × ${g.rows} stitches · 5:4`;
      break;
    }
    case 'crossstitch': {
      const g = fit(s);
      drawRectGrid(g, 10);
      const cx = g.x0 + Math.floor(g.cols / 2) * s;
      const cy = g.y0 + Math.floor(g.rows / 2) * s;
      const a = Math.max(1.4, s * 0.35);
      commands.push(
        {
          kind: 'triangle',
          points: [
            [round2(cx), round2(g.y0 - 0.4)],
            [round2(cx - a / 2), round2(g.y0 - 0.4 - a)],
            [round2(cx + a / 2), round2(g.y0 - 0.4 - a)],
          ],
          fill: cd,
        },
        {
          kind: 'triangle',
          points: [
            [round2(cx), round2(g.y1 + 0.4)],
            [round2(cx - a / 2), round2(g.y1 + 0.4 + a)],
            [round2(cx + a / 2), round2(g.y1 + 0.4 + a)],
          ],
          fill: cd,
        },
        {
          kind: 'triangle',
          points: [
            [round2(g.x0 - 0.4), round2(cy)],
            [round2(g.x0 - 0.4 - a), round2(cy - a / 2)],
            [round2(g.x0 - 0.4 - a), round2(cy + a / 2)],
          ],
          fill: cd,
        },
        {
          kind: 'triangle',
          points: [
            [round2(g.x1 + 0.4), round2(cy)],
            [round2(g.x1 + 0.4 + a), round2(cy - a / 2)],
            [round2(g.x1 + 0.4 + a), round2(cy + a / 2)],
          ],
          fill: cd,
        },
      );
      info = `${g.cols} × ${g.rows} · center marks`;
      break;
    }
    case 'pixel': {
      const g = fit(s);
      drawRectGrid(g, config.major ? 8 : 0);
      info = `${g.cols} × ${g.rows} pixels`;
      break;
    }
    case 'brick': {
      const sy = s * 0.75;
      const g = fit(s, sy);
      for (let j = 0; j <= g.rows; j++) {
        pushLine(g.x0, g.y0 + j * sy, g.x1, g.y0 + j * sy);
      }
      for (let j = 0; j < g.rows; j++) {
        const y = g.y0 + j * sy;
        pushLine(g.x0, y, g.x0, y + sy);
        pushLine(g.x1, y, g.x1, y + sy);
        for (let x = g.x0 + (j % 2 ? s / 2 : s); x < g.x1 - 1e-6; x += s) {
          pushLine(x, y, x, y + sy);
        }
      }
      info = `${g.rows} offset rows`;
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
      pushRect(X0, y0, AW, dh, { fill: c, opacity: 0.2 });
      days.forEach((d, i) => pushText(X0 + (i + 0.5) * cw, y0 + dh * 0.68, d, Math.min(2.8, dh * 0.45), '#334155', 'middle'));
      for (let i = 0; i <= 7; i++) pushLine(X0 + i * cw, y0, X0 + i * cw, Y1, lw * 1.3, cd);
      pushLine(X0, y0, X1, y0, lw * 1.3, cd);
      for (let j = 0; j <= 6; j++) pushLine(X0, y0 + dh + j * ch, X1, y0 + dh + j * ch, lw * 1.3, cd);
      info = '7 × 6 month grid';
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

  if (config.calibration) {
    const calY = H - margin - 1.5;
    const calColor = '#475569';
    // 50 mm metric calibration ruler (left)
    pushLine(X0, calY, X0 + 50, calY, 0.3, calColor);
    for (let mm = 0; mm <= 50; mm += 10) {
      pushLine(X0 + mm, calY - 1.8, X0 + mm, calY, 0.3, calColor);
    }
    pushText(X0 + 52, calY - 0.3, '50 mm scale check (print at 100%)', 2.4, calColor);

    // 1 inch (25.4 mm) imperial calibration ruler (right)
    const ix = X1 - 25.4;
    pushLine(ix, calY, X1, calY, 0.3, calColor);
    pushLine(ix, calY - 1.8, ix, calY, 0.3, calColor);
    pushLine(ix + 12.7, calY - 1.2, ix + 12.7, calY, 0.25, calColor);
    pushLine(X1, calY - 1.8, X1, calY, 0.3, calColor);
    pushText(ix - 2, calY - 0.3, '1 in', 2.4, calColor, 'end');
  }

  return {
    widthMm: W,
    heightMm: H,
    clipBox: { x: round2(X0), y: round2(Y0), w: round2(AW), h: round2(AH) },
    commands,
    info,
  };
}
