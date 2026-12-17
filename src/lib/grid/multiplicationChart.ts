import { PAPERS } from './engine';
import type { DrawCommand, GridScene } from './types';

export type ChartSize = 10 | 12 | 15 | 20;
export type ChartMode = 'completed' | 'blank' | 'quiz';
export type ChartLayout = 'full' | '2up' | '4up';
export type ChartTheme = 'rainbow' | 'zebra' | 'blue' | 'bw';

export interface MultiplicationChartConfig {
  size: ChartSize;
  mode: ChartMode;
  layout: ChartLayout;
  theme: ChartTheme;
  paper: 'letter' | 'a4';
  highlightSquares: boolean;
  hideMirror: boolean;
  masteredFactors: number[];
  masteredStyle: 'dim' | 'hide';
  fractionRows: [number, number] | null;
  missedFacts: string[];
  quizMissingPct: 30 | 50 | 70;
  quizSeed: number;
  showHeader: boolean;
  customTitle?: string;
}

export const DEFAULT_MULT_CONFIG: MultiplicationChartConfig = {
  size: 12,
  mode: 'completed',
  layout: 'full',
  theme: 'rainbow',
  paper: 'letter',
  highlightSquares: true,
  hideMirror: false,
  masteredFactors: [],
  masteredStyle: 'dim',
  fractionRows: null,
  missedFacts: [],
  quizMissingPct: 50,
  quizSeed: 1,
  showHeader: true,
};

const PASTEL_ROW_COLORS = [
  '#FEE2E2', // rose-100
  '#FFEDD5', // orange-100
  '#FEF3C7', // amber-100
  '#ECFCCB', // lime-100
  '#DCFCE7', // green-100
  '#CCFBF1', // teal-100
  '#E0F2FE', // sky-100
  '#DBEAFE', // blue-100
  '#E0E7FF', // indigo-100
  '#EDE9FE', // violet-100
  '#FAE8FF', // fuchsia-100
  '#FCE7F3', // pink-100
];

export function factKey(r: number, c: number): string {
  return `${r}x${c}`;
}

export function isCellMastered(r: number, c: number, masteredSet: Set<number>): boolean {
  return masteredSet.has(r) || masteredSet.has(c);
}

/**
 * Deterministic PRNG for reproducible Fill-in Quiz blank selection
 * so Student Page 1 and Answer Key Page 2 always match 100%.
 */
function cellHash(r: number, c: number, seed: number): number {
  let h = (r * 73856093) ^ (c * 19349663) ^ (seed * 83492791);
  h = ((h >>> 16) ^ h) * 0x45d9f3b;
  h = ((h >>> 16) ^ h) * 0x45d9f3b;
  h = (h >>> 16) ^ h;
  return (h >>> 0) % 100;
}

export function isQuizBlankCell(
  r: number,
  c: number,
  config: MultiplicationChartConfig,
  masteredSet: Set<number>,
  missedSet: Set<string>,
  onlyMissedBlank = false,
): boolean {
  if (config.hideMirror && c > r) return false;
  if (onlyMissedBlank) {
    return missedSet.has(factKey(r, c)) || missedSet.has(factKey(c, r));
  }
  if (config.mode === 'blank') return true;
  if (config.mode !== 'quiz') return false;
  // In quiz mode, if the user marked easy factors as mastered, keep those pre-filled
  // so the quiz focuses strictly on remaining unmastered facts!
  if (masteredSet.size > 0 && isCellMastered(r, c, masteredSet)) return false;
  if (missedSet.has(factKey(r, c))) return true;
  return cellHash(r, c, config.quizSeed) < config.quizMissingPct;
}

export function countRemainingFacts(
  size: ChartSize,
  masteredFactors: number[],
  hideMirror: boolean,
): { total: number; remaining: number; eliminatedPct: number } {
  const total = size * size;
  const masteredSet = new Set(masteredFactors);
  let remaining = 0;
  for (let r = 1; r <= size; r++) {
    for (let c = 1; c <= size; c++) {
      if (hideMirror && c > r) continue;
      if (isCellMastered(r, c, masteredSet)) continue;
      remaining++;
    }
  }
  const eliminatedPct = total > 0 ? Math.round(((total - remaining) / total) * 100) : 0;
  return { total, remaining, eliminatedPct };
}

function drawSingleChartBlock(
  cmds: DrawCommand[],
  box: { x: number; y: number; w: number; h: number },
  config: MultiplicationChartConfig,
  opts: {
    compact: boolean;
    isAnswerKey: boolean;
    onlyMissedBlank: boolean;
    titleText?: string;
  },
): void {
  const { size, theme, highlightSquares, hideMirror, fractionRows } = config;
  const masteredSet = new Set(config.masteredFactors);
  const missedSet = new Set(config.missedFacts);

  let topY = box.y;
  const titleSize = opts.compact ? 3.2 : 4.6;
  const headerSize = opts.compact ? 2.4 : 3.2;

  // Optional Name / Date header (on Full Page, or compact top line)
  if (config.showHeader && !opts.isAnswerKey) {
    if (!opts.compact) {
      cmds.push({
        kind: 'text',
        x: box.x,
        y: topY + 3.2,
        text: 'Name: ___________________________',
        size: headerSize,
        color: '#334155',
      });
      cmds.push({
        kind: 'text',
        x: box.x + box.w,
        y: topY + 3.2,
        text: 'Date: _______________',
        size: headerSize,
        color: '#334155',
        anchor: 'end',
      });
      topY += 7.5;
    } else {
      cmds.push({
        kind: 'text',
        x: box.x,
        y: topY + 2.4,
        text: 'Name: ________________',
        size: headerSize,
        color: '#475569',
      });
      topY += 4.5;
    }
  }

  // Title line
  const modeLabel = opts.isAnswerKey
    ? 'ANSWER KEY'
    : opts.onlyMissedBlank
      ? 'Personal Missed-Facts Practice'
      : config.mode === 'blank'
        ? 'Blank Fill-in Chart'
        : config.mode === 'quiz'
          ? `Practice Quiz (${config.quizMissingPct}% Blank)`
          : 'Multiplication Chart';

  const heading = opts.titleText ?? `${size} × ${size} ${modeLabel}`;
  cmds.push({
    kind: 'text',
    x: box.x + box.w / 2,
    y: topY + titleSize,
    text: heading,
    size: titleSize,
    color: opts.isAnswerKey ? '#B91C1C' : '#0F172A',
    anchor: 'middle',
  });
  topY += titleSize + (opts.compact ? 2.5 : 3.8);

  // Subtitle when special teaching modes are active (full page)
  if (!opts.compact) {
    const badges: string[] = [];
    if (fractionRows) {
      const [n, d] = fractionRows;
      const chain = [1, 2, 3, 4, 5, 6].map((k) => `${n * k}/${d * k}`).join(' = ');
      badges.push(`Equivalent Fractions: ${chain} ...`);
    } else if (config.masteredFactors.length > 0 || hideMirror) {
      const stats = countRemainingFacts(size, config.masteredFactors, hideMirror);
      badges.push(
        `Focus Mode: ${stats.remaining} active facts of ${stats.total} (${stats.eliminatedPct}% simplified)`,
      );
    }
    if (badges.length > 0) {
      cmds.push({
        kind: 'text',
        x: box.x + box.w / 2,
        y: topY + 2.2,
        text: badges.join('  |  '),
        size: 2.75,
        color: '#1D4ED8',
        anchor: 'middle',
      });
      topY += 5.2;
    }
  }

  // Fit square (size + 1) x (size + 1) table cleanly inside remaining box
  const cols = size + 1;
  const availH = box.y + box.h - topY - (opts.compact ? 2 : 6);
  const cell = Math.min(box.w / cols, availH / cols);
  const gridW = cell * cols;
  const gridH = cell * cols;
  const gx = box.x + (box.w - gridW) / 2;
  const gy = topY + Math.max(0, (availH - gridH) / 2);

  const fontSize = Math.max(1.85, Math.min(cell * (size >= 20 ? 0.36 : 0.42), opts.compact ? 3.2 : 5.4));
  const hdrBg = theme === 'bw' || theme === 'zebra' ? '#1E293B' : '#1D4ED8';
  const borderCol = theme === 'bw' ? '#334155' : '#94A3B8';

  // Cell fills
  for (let r = 0; r <= size; r++) {
    for (let c = 0; c <= size; c++) {
      const cx = gx + c * cell;
      const cy = gy + r * cell;
      const isHdr = r === 0 || c === 0;

      if (isHdr) {
        cmds.push({
          kind: 'rect',
          x: cx,
          y: cy,
          w: cell,
          h: cell,
          fill: r === 0 && c === 0 ? '#0F172A' : hdrBg,
        });
        continue;
      }

      const hiddenMirror = hideMirror && c > r;
      if (hiddenMirror) {
        cmds.push({
          kind: 'rect',
          x: cx,
          y: cy,
          w: cell,
          h: cell,
          fill: '#F8FAFC',
        });
        continue;
      }

      const mastered = isCellMastered(r, c, masteredSet);
      const isMissed = missedSet.has(factKey(r, c)) || missedSet.has(factKey(c, r));
      const isFracRow = fractionRows !== null && (r === fractionRows[0] || r === fractionRows[1]);
      const isSquare = highlightSquares && r === c;

      let fill: string | null = null;
      if (fractionRows) {
        if (r === fractionRows[0]) fill = '#FEF08A'; // amber-200
        else if (r === fractionRows[1]) fill = '#BAE6FD'; // sky-200
        else fill = '#F8FAFC';
      } else if (isMissed && (opts.isAnswerKey || config.mode === 'completed')) {
        fill = '#FFE4E6'; // rose-100
      } else if (mastered && config.masteredStyle === 'dim') {
        fill = '#F1F5F9'; // muted slate-100
      } else if (isSquare) {
        fill = theme === 'bw' ? '#E2E8F0' : '#FEF08A';
      } else if (theme === 'rainbow') {
        fill = PASTEL_ROW_COLORS[(r - 1) % PASTEL_ROW_COLORS.length];
      } else if (theme === 'zebra') {
        if (r % 2 === 0) fill = '#F1F5F9';
      } else if (theme === 'blue') {
        if (r % 2 === 0) fill = '#EFF6FF';
      }

      if (fill) {
        cmds.push({ kind: 'rect', x: cx, y: cy, w: cell, h: cell, fill });
      }
    }
  }

  // Grid lines
  const lineW = opts.compact ? 0.16 : 0.24;
  for (let i = 0; i <= cols; i++) {
    const isOuter = i === 0 || i === 1 || i === cols;
    const w = isOuter ? lineW * 1.8 : lineW;
    const col = isOuter ? '#0F172A' : borderCol;
    cmds.push({
      kind: 'line',
      x1: gx + i * cell,
      y1: gy,
      x2: gx + i * cell,
      y2: gy + gridH,
      width: w,
      color: col,
    });
    cmds.push({
      kind: 'line',
      x1: gx,
      y1: gy + i * cell,
      x2: gx + gridW,
      y2: gy + i * cell,
      width: w,
      color: col,
    });
  }

  // Cell text
  for (let r = 0; r <= size; r++) {
    for (let c = 0; c <= size; c++) {
      const tx = gx + c * cell + cell / 2;
      const ty = gy + r * cell + cell / 2 + fontSize * 0.34;

      if (r === 0 && c === 0) {
        cmds.push({ kind: 'text', x: tx, y: ty, text: 'x', size: fontSize * 1.05, color: '#FFFFFF', anchor: 'middle' });
        continue;
      }
      if (r === 0) {
        cmds.push({ kind: 'text', x: tx, y: ty, text: String(c), size: fontSize, color: '#FFFFFF', anchor: 'middle' });
        continue;
      }
      if (c === 0) {
        cmds.push({ kind: 'text', x: tx, y: ty, text: String(r), size: fontSize, color: '#FFFFFF', anchor: 'middle' });
        continue;
      }

      if (hideMirror && c > r) continue;

      const mastered = isCellMastered(r, c, masteredSet);
      if (mastered && config.masteredStyle === 'hide' && config.mode === 'completed' && !opts.onlyMissedBlank) {
        continue;
      }

      const blank = isQuizBlankCell(r, c, config, masteredSet, missedSet, opts.onlyMissedBlank);
      if (blank && !opts.isAnswerKey) {
        // If this is a missed-fact target cell, draw an inset focus frame
        if (opts.onlyMissedBlank) {
          cmds.push({
            kind: 'rect',
            x: gx + c * cell + 0.45,
            y: gy + r * cell + 0.45,
            w: cell - 0.9,
            h: cell - 0.9,
            stroke: '#E11D48',
            strokeWidth: 0.45,
          });
        }
        continue;
      }

      let txtColor = '#0F172A';
      if (blank && opts.isAnswerKey) {
        txtColor = '#DC2626'; // Answer Key highlight in bold red
      } else if (fractionRows && r !== fractionRows[0] && r !== fractionRows[1]) {
        txtColor = '#CBD5E1';
      } else if (mastered && config.masteredStyle === 'dim') {
        txtColor = '#94A3B8';
      } else if (missedSet.has(factKey(r, c)) || missedSet.has(factKey(c, r))) {
        txtColor = '#BE123C';
      }

      cmds.push({
        kind: 'text',
        x: tx,
        y: ty,
        text: String(r * c),
        size: fontSize,
        color: txtColor,
        anchor: 'middle',
      });
    }
  }

  // Subtle bottom caption on full-page layout
  if (!opts.compact) {
    cmds.push({
      kind: 'text',
      x: box.x + box.w / 2,
      y: gy + gridH + 5.2,
      text: `MMGrid.com  ·  CC0 1.0 Free Printable  ·  Print at 100% Actual Size`,
      size: 2.3,
      color: '#94A3B8',
      anchor: 'middle',
    });
  }
}

export function buildMultiplicationChartScene(
  config: MultiplicationChartConfig,
  options?: { isAnswerKey?: boolean; onlyMissedBlank?: boolean; titleOverride?: string },
): GridScene {
  const isAnswerKey = options?.isAnswerKey ?? false;
  const onlyMissedBlank = options?.onlyMissedBlank ?? false;
  const spec = PAPERS[config.paper] ?? PAPERS.letter;

  // 2-Up Half-Page uses Landscape; Full Page and 4-Up Mini Desk Cards use Portrait
  const isLandscape = config.layout === '2up';
  const W = isLandscape ? spec.heightMm : spec.widthMm;
  const H = isLandscape ? spec.widthMm : spec.heightMm;
  const cmds: DrawCommand[] = [];

  if (config.layout === 'full') {
    const m = 12;
    drawSingleChartBlock(cmds, { x: m, y: m, w: W - m * 2, h: H - m * 2 }, config, {
      compact: false,
      isAnswerKey,
      onlyMissedBlank,
      titleText: options?.titleOverride ?? config.customTitle,
    });
  } else if (config.layout === '2up') {
    const m = 10;
    const halfW = W / 2;
    // Center dashed vertical cut line
    cmds.push({
      kind: 'line',
      x1: halfW,
      y1: 5,
      x2: halfW,
      y2: H - 5,
      width: 0.3,
      color: '#94A3B8',
      dashMm: 2.5,
    });
    drawSingleChartBlock(cmds, { x: m, y: m, w: halfW - m * 1.6, h: H - m * 2 }, config, {
      compact: true,
      isAnswerKey,
      onlyMissedBlank,
      titleText: options?.titleOverride,
    });
    drawSingleChartBlock(cmds, { x: halfW + m * 0.6, y: m, w: halfW - m * 1.6, h: H - m * 2 }, config, {
      compact: true,
      isAnswerKey,
      onlyMissedBlank,
      titleText: options?.titleOverride,
    });
  } else {
    // 4-Up Mini Desk Cards (2x2 with dashed cross cut lines)
    const m = 8;
    const halfW = W / 2;
    const halfH = H / 2;
    cmds.push({
      kind: 'line',
      x1: halfW,
      y1: 4,
      x2: halfW,
      y2: H - 4,
      width: 0.3,
      color: '#94A3B8',
      dashMm: 2.5,
    });
    cmds.push({
      kind: 'line',
      x1: 4,
      y1: halfH,
      x2: W - 4,
      y2: halfH,
      width: 0.3,
      color: '#94A3B8',
      dashMm: 2.5,
    });
    const slots = [
      { x: m, y: m },
      { x: halfW + m * 0.6, y: m },
      { x: m, y: halfH + m * 0.6 },
      { x: halfW + m * 0.6, y: halfH + m * 0.6 },
    ];
    const bw = halfW - m * 1.6;
    const bh = halfH - m * 1.6;
    for (const slot of slots) {
      drawSingleChartBlock(cmds, { x: slot.x, y: slot.y, w: bw, h: bh }, config, {
        compact: true,
        isAnswerKey,
        onlyMissedBlank,
        titleText: options?.titleOverride ?? `${config.size} × ${config.size} Desk Card`,
      });
    }
  }

  const layoutLabel =
    config.layout === '4up'
      ? '4-Up Mini Desk Cards'
      : config.layout === '2up'
        ? '2-Up Half-Page Cut-Sheet'
        : 'Full Page';

  return {
    widthMm: W,
    heightMm: H,
    clipBox: { x: 0, y: 0, w: W, h: H },
    commands: cmds,
    info: `${spec.name} · ${config.size}×${config.size} · ${layoutLabel}${isAnswerKey ? ' · Answer Key' : ''}`,
  };
}

/**
 * 6-Page All-in-One Classroom Multiplication Bundle:
 * 1. 12×12 Pastel Rainbow Reference Chart (with Perfect Squares)
 * 2. 12×12 Zebra Copier-Friendly B&W Reference Chart
 * 3. 12×12 Reduced Hard-Facts Chart (×1, 2, 5, 10 dimmed + Triangle Half-Chart)
 * 4. 12×12 Completely Blank Test Chart
 * 5. 12×12 Fill-in-the-Blank Practice Quiz (50% missing)
 * 6. 12×12 4-Up Mini Desk Cards (4 cut-out cards per page)
 */
export function buildMultiplicationBundleScenes(paper: 'letter' | 'a4' = 'letter'): GridScene[] {
  const base: MultiplicationChartConfig = { ...DEFAULT_MULT_CONFIG, paper, size: 12 };
  return [
    buildMultiplicationChartScene({ ...base, theme: 'rainbow', mode: 'completed', highlightSquares: true }),
    buildMultiplicationChartScene({
      ...base,
      theme: 'zebra',
      mode: 'completed',
      highlightSquares: true,
      customTitle: '12 × 12 Copier-Friendly Zebra Multiplication Chart',
    }),
    buildMultiplicationChartScene({
      ...base,
      theme: 'rainbow',
      mode: 'completed',
      hideMirror: true,
      masteredFactors: [1, 2, 5, 10],
      masteredStyle: 'dim',
      customTitle: '12 × 12 Hard-Facts Focus Chart (Easy & Mirror Eliminated)',
    }),
    buildMultiplicationChartScene({ ...base, theme: 'bw', mode: 'blank', highlightSquares: false }),
    buildMultiplicationChartScene({ ...base, theme: 'blue', mode: 'quiz', quizMissingPct: 50, quizSeed: 7 }),
    buildMultiplicationChartScene({
      ...base,
      theme: 'rainbow',
      mode: 'completed',
      layout: '4up',
      showHeader: false,
      highlightSquares: true,
    }),
  ];
}

/**
 * Generates a 2-page Personalized Practice PDF (Student Sheet + Answer Key)
 * from a student's missed facts in the 60-Second Quick Drill.
 */
export function buildMissedFactsWorksheetScenes(
  missedFacts: string[],
  size: ChartSize = 12,
  paper: 'letter' | 'a4' = 'letter',
): { student: GridScene; answer: GridScene } {
  const cleanMissed = missedFacts.length > 0 ? missedFacts : ['6x7', '7x8', '8x9', '6x8', '7x9', '12x8'];
  const cfg: MultiplicationChartConfig = {
    ...DEFAULT_MULT_CONFIG,
    size,
    paper,
    mode: 'quiz',
    theme: 'blue',
    layout: 'full',
    missedFacts: cleanMissed,
    highlightSquares: false,
    showHeader: true,
  };
  return {
    student: buildMultiplicationChartScene(cfg, {
      isAnswerKey: false,
      onlyMissedBlank: true,
      titleOverride: `My Missed Multiplication Facts Practice (${cleanMissed.length} Target Facts)`,
    }),
    answer: buildMultiplicationChartScene(cfg, {
      isAnswerKey: true,
      onlyMissedBlank: true,
      titleOverride: `ANSWER KEY — Missed Multiplication Facts (${cleanMissed.length} Target Facts)`,
    }),
  };
}
