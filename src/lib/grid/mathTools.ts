import { PAPERS } from './engine';
import type { DrawCommand, GridScene } from './types';

function round4(n: number): number {
  return Math.round(n * 10000) / 10000;
}

/* ==========================================================================
   1. PRINTABLE RULER & 180° PROTRACTOR (1:1 EXACT VECTOR MILLIMETERS)
   ========================================================================== */

export type RulerMode = '4up-dual' | 'tape-12in' | 'protractor-2up';

export interface PrintableRulerConfig {
  mode: RulerMode;
  paper: 'letter' | 'a4';
  showVerificationBar: boolean;
}

export const DEFAULT_RULER_CONFIG: PrintableRulerConfig = {
  mode: '4up-dual',
  paper: 'letter',
  showVerificationBar: true,
};

function drawVerificationStrip(cmds: DrawCommand[], xLeft: number, xRight: number, yBase: number): void {
  const col = '#334155';
  const sub = '#64748B';
  // Left: Exact 50 mm precision vernier bar
  cmds.push({ kind: 'line', x1: xLeft, y1: yBase, x2: xLeft + 50, y2: yBase, width: 0.32, color: col });
  for (let mm = 0; mm <= 50; mm++) {
    const isCm = mm % 10 === 0;
    const isHalf = !isCm && mm % 5 === 0;
    const h = isCm ? 2.6 : isHalf ? 1.8 : 1.0;
    cmds.push({
      kind: 'line',
      x1: round4(xLeft + mm),
      y1: round4(yBase - h),
      x2: round4(xLeft + mm),
      y2: yBase,
      width: isCm ? 0.3 : isHalf ? 0.2 : 0.13,
      color: isCm || isHalf ? col : sub,
    });
    if (isCm) {
      cmds.push({
        kind: 'text',
        x: round4(xLeft + mm),
        y: round4(yBase - 3.0),
        text: mm === 50 ? '5 cm' : String(mm / 10),
        size: 1.9,
        color: col,
        anchor: mm === 0 ? 'start' : 'middle',
      });
    }
  }
  cmds.push({
    kind: 'text',
    x: xLeft,
    y: round4(yBase + 3.0),
    text: 'SCALE CHECK: 50 mm bar (print at 100% Actual Size, disable Fit to Page)',
    size: 2.05,
    color: '#475569',
  });

  // Right: ISO/IEC 7810 ID-1 Standard Credit Card Width Check (exact 85.60 mm)
  const cardW = 85.6;
  const cx = xRight - cardW;
  if (cx > xLeft + 62) {
    cmds.push({
      kind: 'rect',
      x: round4(cx),
      y: round4(yBase - 6.8),
      w: cardW,
      h: 7.4,
      stroke: '#2563EB',
      strokeWidth: 0.3,
      fill: '#EFF6FF',
      rx: 1.0,
    });
    cmds.push({
      kind: 'text',
      x: round4(cx + cardW / 2),
      y: round4(yBase - 2.2),
      text: 'CREDIT CARD / ID WIDTH CHECK  (EXACT 85.60 mm)',
      size: 2.05,
      color: '#1D4ED8',
      anchor: 'middle',
    });
    cmds.push({
      kind: 'text',
      x: round4(cx + cardW / 2),
      y: round4(yBase + 3.0),
      text: 'No ruler? Lay any bank/ID card here — edges must match blue box exactly',
      size: 1.9,
      color: '#475569',
      anchor: 'middle',
    });
  }
}

function drawDualScaleRulerStrip(
  cmds: DrawCommand[],
  opts: {
    x: number;
    y: number;
    bodyW: number;
    bodyH: number;
    scaleStartX: number;
    startInch: number;
    endInch: number;
    startMm: number;
    endMm: number;
    mmOriginOffset: number; // x = scaleStartX + (mm - mmOriginOffset)
    label: string;
    rightOverlapTabMm?: number;
    seamJoinX?: number;
  },
): void {
  const { x, y, bodyW, bodyH, scaleStartX, startInch, endInch, startMm, endMm, mmOriginOffset, label } = opts;

  // Outer cut-out border (dashed) + crisp inner ruler outline
  cmds.push({
    kind: 'rect',
    x: round4(x),
    y: round4(y),
    w: round4(bodyW),
    h: round4(bodyH),
    fill: '#FFFFFF',
    stroke: '#0F172A',
    strokeWidth: 0.35,
  });

  // Subtle center band
  cmds.push({
    kind: 'rect',
    x: round4(x + 0.3),
    y: round4(y + bodyH / 2 - 2.6),
    w: round4(bodyW - 0.6),
    h: 5.2,
    fill: '#F8FAFC',
  });

  // Top edge: Exact Imperial 1/16" scale (25.4 mm / 16 = 1.5875 mm)
  const totalSixteenths = Math.round((endInch - startInch) * 16);
  for (let s = 0; s <= totalSixteenths; s++) {
    const tx = round4(scaleStartX + (s * 25.4) / 16);
    if (tx > x + bodyW - 0.4) break;
    const isInch = s % 16 === 0;
    const isHalf = !isInch && s % 8 === 0;
    const isQuarter = !isInch && !isHalf && s % 4 === 0;
    const isEighth = !isInch && !isHalf && !isQuarter && s % 2 === 0;
    const tickH = isInch ? 7.2 : isHalf ? 5.6 : isQuarter ? 4.3 : isEighth ? 3.1 : 2.1;
    const tickW = isInch ? 0.36 : isHalf ? 0.26 : isQuarter ? 0.2 : isEighth ? 0.16 : 0.12;
    const col = isInch ? '#0F172A' : isHalf || isQuarter ? '#1E293B' : '#475569';

    cmds.push({ kind: 'line', x1: tx, y1: y, x2: tx, y2: round4(y + tickH), width: tickW, color: col });

    if (isInch) {
      const inchVal = startInch + s / 16;
      cmds.push({
        kind: 'text',
        x: tx,
        y: round4(y + 10.6),
        text: String(inchVal),
        size: 3.1,
        color: '#0F172A',
        anchor: inchVal === startInch ? 'start' : inchVal === endInch ? 'end' : 'middle',
      });
    } else if (isHalf) {
      cmds.push({
        kind: 'text',
        x: tx,
        y: round4(y + 7.9),
        text: '1/2',
        size: 1.75,
        color: '#64748B',
        anchor: 'middle',
      });
    }
  }

  // Bottom edge: Exact Metric 1 mm scale
  const yBot = y + bodyH;
  for (let mm = startMm; mm <= endMm; mm++) {
    const tx = round4(scaleStartX + (mm - mmOriginOffset));
    if (tx < x + 0.4 || tx > x + bodyW - 0.4) continue;
    const isCm = mm % 10 === 0;
    const isHalfCm = !isCm && mm % 5 === 0;
    const tickH = isCm ? 7.0 : isHalfCm ? 4.8 : 2.6;
    const tickW = isCm ? 0.36 : isHalfCm ? 0.24 : 0.13;
    const col = isCm ? '#0F172A' : isHalfCm ? '#1E293B' : '#475569';

    cmds.push({ kind: 'line', x1: tx, y1: round4(yBot - tickH), x2: tx, y2: yBot, width: tickW, color: col });

    if (isCm) {
      const cmVal = mm / 10;
      cmds.push({
        kind: 'text',
        x: tx,
        y: round4(yBot - 8.2),
        text: String(cmVal),
        size: 2.9,
        color: '#1D4ED8',
        anchor: mm === startMm ? 'start' : mm === endMm ? 'end' : 'middle',
      });
    }
  }

  // Center unit tags & label
  cmds.push({
    kind: 'text',
    x: round4(scaleStartX + 4.5),
    y: round4(y + bodyH / 2 + 0.9),
    text: 'TOP EDGE: INCHES (1/16")',
    size: 1.95,
    color: '#475569',
  });
  cmds.push({
    kind: 'text',
    x: round4(x + bodyW / 2),
    y: round4(y + bodyH / 2 + 0.9),
    text: label,
    size: 2.05,
    color: '#64748B',
    anchor: 'middle',
  });
  cmds.push({
    kind: 'text',
    x: round4(x + bodyW - 4.5),
    y: round4(y + bodyH / 2 + 0.9),
    text: 'BOTTOM EDGE: CENTIMETERS (mm)',
    size: 1.95,
    color: '#1D4ED8',
    anchor: 'end',
  });

  // Optional right-side glue/tape overlap tab for 12-inch / 30 cm assembly
  if (opts.rightOverlapTabMm && opts.seamJoinX !== undefined) {
    const tabX = opts.seamJoinX;
    const tabW = opts.rightOverlapTabMm;
    cmds.push({
      kind: 'rect',
      x: round4(tabX),
      y: round4(y),
      w: round4(tabW),
      h: round4(bodyH),
      fill: '#FEF3C7',
      stroke: '#D97706',
      strokeWidth: 0.25,
    });
    cmds.push({
      kind: 'line',
      x1: round4(tabX),
      y1: y,
      x2: round4(tabX),
      y2: yBot,
      width: 0.35,
      color: '#DC2626',
      dashMm: 1.5,
    });
    cmds.push({
      kind: 'text',
      x: round4(tabX + tabW / 2),
      y: round4(y + bodyH / 2 - 1.5),
      text: 'GLUE / TAPE',
      size: 2.2,
      color: '#92400E',
      anchor: 'middle',
    });
    cmds.push({
      kind: 'text',
      x: round4(tabX + tabW / 2),
      y: round4(y + bodyH / 2 + 2.2),
      text: 'ALIGN 6" LINE',
      size: 2.0,
      color: '#B45309',
      anchor: 'middle',
    });
  }
}

function drawProtractor(cmds: DrawCommand[], cx: number, cy: number, outerR: number, indexLabel: string): void {
  const innerR = outerR * 0.5;
  const skirtH = 12.0;

  // Semicircular outer arc (180 exact 1° vector chords)
  for (let deg = 0; deg < 180; deg++) {
    const a1 = (deg * Math.PI) / 180;
    const a2 = ((deg + 1) * Math.PI) / 180;
    cmds.push({
      kind: 'line',
      x1: round4(cx + outerR * Math.cos(a1)),
      y1: round4(cy - outerR * Math.sin(a1)),
      x2: round4(cx + outerR * Math.cos(a2)),
      y2: round4(cy - outerR * Math.sin(a2)),
      width: 0.4,
      color: '#0F172A',
    });
  }

  // Inner cutout semicircle arc (dashed cut-out window)
  for (let deg = 0; deg < 180; deg += 2) {
    const a1 = (deg * Math.PI) / 180;
    const a2 = ((deg + 2) * Math.PI) / 180;
    cmds.push({
      kind: 'line',
      x1: round4(cx + innerR * Math.cos(a1)),
      y1: round4(cy - innerR * Math.sin(a1)),
      x2: round4(cx + innerR * Math.cos(a2)),
      y2: round4(cy - innerR * Math.sin(a2)),
      width: 0.25,
      color: '#94A3B8',
    });
  }
  cmds.push({
    kind: 'line',
    x1: round4(cx - innerR),
    y1: round4(cy),
    x2: round4(cx + innerR),
    y2: round4(cy),
    width: 0.25,
    color: '#94A3B8',
  });

  // Base straightedge skirt
  cmds.push({ kind: 'line', x1: round4(cx - outerR), y1: round4(cy), x2: round4(cx - outerR), y2: round4(cy + skirtH), width: 0.4, color: '#0F172A' });
  cmds.push({ kind: 'line', x1: round4(cx + outerR), y1: round4(cy), x2: round4(cx + outerR), y2: round4(cy + skirtH), width: 0.4, color: '#0F172A' });
  cmds.push({ kind: 'line', x1: round4(cx - outerR), y1: round4(cy + skirtH), x2: round4(cx + outerR), y2: round4(cy + skirtH), width: 0.4, color: '#0F172A' });

  // Full 0°-180° baseline & 90° vertical guide
  cmds.push({ kind: 'line', x1: round4(cx - outerR), y1: round4(cy), x2: round4(cx + outerR), y2: round4(cy), width: 0.35, color: '#1E293B' });
  cmds.push({ kind: 'line', x1: round4(cx), y1: round4(cy), x2: round4(cx), y2: round4(cy - outerR + 7), width: 0.22, color: '#94A3B8', dashMm: 1.5 });

  // Center origin vertex crosshair + target ring
  cmds.push({ kind: 'circle', cx: round4(cx), cy: round4(cy), r: 2.2, fill: '#FFFFFF', stroke: '#DC2626', strokeWidth: 0.32 });
  cmds.push({ kind: 'line', x1: round4(cx - 3.6), y1: round4(cy), x2: round4(cx + 3.6), y2: round4(cy), width: 0.25, color: '#DC2626' });
  cmds.push({ kind: 'line', x1: round4(cx), y1: round4(cy - 3.6), x2: round4(cx), y2: round4(cy + 3.6), width: 0.25, color: '#DC2626' });

  // Radial 1° / 5° / 10° tick marks & dual clockwise/CCW degree labels
  for (let deg = 0; deg <= 180; deg++) {
    const rad = (deg * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const isTen = deg % 10 === 0;
    const isFive = !isTen && deg % 5 === 0;
    const len = isTen ? 7.2 : isFive ? 4.8 : 2.8;
    const w = isTen ? 0.34 : isFive ? 0.22 : 0.13;
    const col = isTen ? '#0F172A' : isFive ? '#334155' : '#64748B';

    cmds.push({
      kind: 'line',
      x1: round4(cx + (outerR - len) * cos),
      y1: round4(cy - (outerR - len) * sin),
      x2: round4(cx + outerR * cos),
      y2: round4(cy - outerR * sin),
      width: w,
      color: col,
    });

    // Subtle 10° radial guide tick on inner ring
    if (isTen && deg > 0 && deg < 180) {
      cmds.push({
        kind: 'line',
        x1: round4(cx + innerR * cos),
        y1: round4(cy - innerR * sin),
        x2: round4(cx + (innerR + 2.4) * cos),
        y2: round4(cy - (innerR + 2.4) * sin),
        width: 0.2,
        color: '#94A3B8',
      });
    }

    if (isTen) {
      // Outer scale: 0° right -> 180° left (standard math CCW)
      const isBaseline = deg === 0 || deg === 180;
      const rOuterLbl = outerR - 11.4;
      const ox = round4(cx + rOuterLbl * cos);
      const oy = round4(isBaseline ? cy - 1.5 : cy - rOuterLbl * sin + 0.9);
      cmds.push({
        kind: 'text',
        x: ox,
        y: oy,
        text: deg === 90 ? '90°' : String(deg),
        size: deg === 90 ? 2.8 : 2.35,
        color: '#0F172A',
        anchor: 'middle',
      });

      // Inner scale: 180° right -> 0° left (standard CW)
      if (deg !== 90) {
        const rInnerLbl = outerR - 18.2;
        const ix = round4(cx + rInnerLbl * cos);
        const iy = round4(isBaseline ? cy - 1.5 : cy - rInnerLbl * sin + 0.85);
        cmds.push({
          kind: 'text',
          x: ix,
          y: iy,
          text: String(180 - deg),
          size: 2.15,
          color: '#1D4ED8',
          anchor: 'middle',
        });
      }
    }
  }

  // Bottom 10 cm centered precision ruler along straightedge base (-50 mm to +50 mm)
  const yBot = cy + skirtH;
  for (let mm = 0; mm <= 100; mm++) {
    const tx = round4(cx - 50 + mm);
    const isCm = mm % 10 === 0;
    const isHalf = !isCm && mm % 5 === 0;
    const th = isCm ? 4.4 : isHalf ? 3.0 : 1.7;
    cmds.push({
      kind: 'line',
      x1: tx,
      y1: round4(yBot - th),
      x2: tx,
      y2: yBot,
      width: isCm ? 0.3 : isHalf ? 0.2 : 0.12,
      color: isCm ? '#0F172A' : '#475569',
    });
    if (isCm) {
      cmds.push({
        kind: 'text',
        x: tx,
        y: round4(yBot - 5.2),
        text: String(mm / 10),
        size: 2.1,
        color: '#334155',
        anchor: 'middle',
      });
    }
  }

  cmds.push({
    kind: 'text',
    x: round4(cx),
    y: round4(cy - 12),
    text: `180° PROTRACTOR ${indexLabel}  ·  1° PRECISION`,
    size: 2.45,
    color: '#475569',
    anchor: 'middle',
  });
  cmds.push({
    kind: 'text',
    x: round4(cx),
    y: round4(cy - 7.5),
    text: 'Outer (black): 0°–180° CCW   |   Inner (blue): 0°–180° CW',
    size: 1.95,
    color: '#64748B',
    anchor: 'middle',
  });
}

export function buildPrintableRulerScene(config: PrintableRulerConfig): GridScene {
  const spec = PAPERS[config.paper] ?? PAPERS.letter;
  const isLandscape = config.mode !== 'protractor-2up';
  const W = isLandscape ? spec.heightMm : spec.widthMm;
  const H = isLandscape ? spec.widthMm : spec.heightMm;
  const cmds: DrawCommand[] = [];

  if (config.mode === '4up-dual') {
    const maxInches = 10;
    const maxCm = config.paper === 'a4' ? 27 : 25;
    const scaleSpan = Math.max(maxInches * 25.4, maxCm * 10);
    const bodyW = scaleSpan + 8;
    const x0 = (W - bodyW) / 2;
    const scaleStartX = x0 + 4;

    cmds.push({
      kind: 'text',
      x: W / 2,
      y: 13.5,
      text: `1:1 True-Scale Printable Rulers (4 Cut-Out Strips · ${maxInches}" / ${maxCm} cm)`,
      size: 4.1,
      color: '#0F172A',
      anchor: 'middle',
    });
    cmds.push({
      kind: 'text',
      x: W / 2,
      y: 18.8,
      text: 'Print at 100% Actual Size (never "Fit to Page") · Cut along outer borders · Free CC0 (mmgrid.com)',
      size: 2.45,
      color: '#64748B',
      anchor: 'middle',
    });

    const rulerH = 34;
    const gapY = 5.5;
    const startY = 24;
    for (let i = 0; i < 4; i++) {
      const ry = startY + i * (rulerH + gapY);
      drawDualScaleRulerStrip(cmds, {
        x: x0,
        y: ry,
        bodyW,
        bodyH: rulerH,
        scaleStartX,
        startInch: 0,
        endInch: maxInches,
        startMm: 0,
        endMm: maxCm * 10,
        mmOriginOffset: 0,
        label: `MMGrid 1:1 Precision Ruler #${i + 1}`,
      });
    }

    if (config.showVerificationBar) {
      drawVerificationStrip(cmds, x0, x0 + bodyW, H - 12);
    }

    return {
      widthMm: W,
      heightMm: H,
      clipBox: { x: 0, y: 0, w: W, h: H },
      commands: cmds,
      info: `${spec.name} Landscape · 4-Up Dual Ruler (${maxInches}" / ${maxCm} cm · 1/16" & 1 mm)`,
    };
  }

  if (config.mode === 'tape-12in') {
    const segSpan = 6 * 25.4; // exact 152.4000 mm
    const overlapW = 22;
    const bodyWA = segSpan + 5 + overlapW; // 4mm left margin + 152.4mm + 22mm glue tab
    const bodyWB = segSpan + 10; // exact start at 6" + 152.4mm + 5mm right pad
    const xA = (W - Math.max(bodyWA, bodyWB)) / 2;

    cmds.push({
      kind: 'text',
      x: W / 2,
      y: 13.5,
      text: '12-Inch / 30 cm Tape-Together Printable Rulers (2 Complete Sets)',
      size: 4.1,
      color: '#0F172A',
      anchor: 'middle',
    });
    cmds.push({
      kind: 'text',
      x: W / 2,
      y: 18.8,
      text: 'Cut both strips, align the red 6" seam line over the amber glue/tape tab for a full 12" (30 cm) ruler',
      size: 2.45,
      color: '#64748B',
      anchor: 'middle',
    });

    const rulerH = 34;
    const gapY = 5.5;
    const startY = 24;
    for (let set = 0; set < 2; set++) {
      const yA = startY + (set * 2) * (rulerH + gapY);
      const yB = startY + (set * 2 + 1) * (rulerH + gapY);
      // Part A: 0–6 in (0–152 mm) + glue tab
      drawDualScaleRulerStrip(cmds, {
        x: xA,
        y: yA,
        bodyW: segSpan + 5,
        bodyH: rulerH,
        scaleStartX: xA + 5,
        startInch: 0,
        endInch: 6,
        startMm: 0,
        endMm: 152,
        mmOriginOffset: 0,
        label: `SET ${set + 1} · PART A (0–6 in / 0–15.2 cm)`,
        rightOverlapTabMm: overlapW,
        seamJoinX: xA + 5 + segSpan,
      });
      // Part B: 6–12 in (153–300 mm)
      drawDualScaleRulerStrip(cmds, {
        x: xA,
        y: yB,
        bodyW: segSpan + 5,
        bodyH: rulerH,
        scaleStartX: xA,
        startInch: 6,
        endInch: 12,
        startMm: 153,
        endMm: 300,
        mmOriginOffset: segSpan,
        label: `SET ${set + 1} · PART B (6–12 in / 15.3–30 cm)`,
      });
    }

    if (config.showVerificationBar) {
      drawVerificationStrip(cmds, 14, W - 14, H - 12);
    }

    return {
      widthMm: W,
      heightMm: H,
      clipBox: { x: 0, y: 0, w: W, h: H },
      commands: cmds,
      info: `${spec.name} Landscape · 2× Full 12-Inch / 30 cm Tape-Together Rulers`,
    };
  }

  // Mode 3: 2-Up 180° Precision Protractors (Portrait)
  cmds.push({
    kind: 'text',
    x: W / 2,
    y: 14.5,
    text: '1:1 Precision 180° Printable Protractors (2-Up · 1° Dual Scale)',
    size: 4.2,
    color: '#0F172A',
    anchor: 'middle',
  });
  cmds.push({
    kind: 'text',
    x: W / 2,
    y: 20.0,
    text: 'Print at 100% Actual Size on paper or transparency film · Cut outer arc & optional inner window',
    size: 2.45,
    color: '#64748B',
    anchor: 'middle',
  });

  const outerR = 72;
  drawProtractor(cmds, W / 2, 106, outerR, '#1');
  // Horizontal dashed cut divider between the two protractors
  cmds.push({
    kind: 'line',
    x1: 12,
    y1: 128,
    x2: W - 12,
    y2: 128,
    width: 0.28,
    color: '#94A3B8',
    dashMm: 2.5,
  });
  drawProtractor(cmds, W / 2, 214, outerR, '#2');

  if (config.showVerificationBar) {
    drawVerificationStrip(cmds, 14, W - 14, H - 13);
  }

  return {
    widthMm: W,
    heightMm: H,
    clipBox: { x: 0, y: 0, w: W, h: H },
    commands: cmds,
    info: `${spec.name} Portrait · 2-Up 180° Precision Protractors (1° ticks + 10 cm base)`,
  };
}

/* ==========================================================================
   2. HUNDREDS CHART GENERATOR (1–100 & 1–120 · SKIP-COUNTING · QUIZ + KEY)
   ========================================================================== */

export type HundredsMax = 100 | 120;
export type HundredsMode = 'completed' | 'blank' | 'quiz';
export type HundredsLayout = 'full' | '2up' | '4up';
export type HundredsTheme = 'rainbow' | 'zebra' | 'blue' | 'bw';
export type SkipHighlight = 'none' | '2' | '3' | '4' | '5' | '10' | 'even' | 'odd' | 'primes';

export interface HundredsChartConfig {
  maxNum: HundredsMax;
  mode: HundredsMode;
  layout: HundredsLayout;
  theme: HundredsTheme;
  skipHighlight: SkipHighlight;
  quizMissingPct: 30 | 50 | 70;
  quizSeed: number;
  paper: 'letter' | 'a4';
  showHeader: boolean;
}

export const DEFAULT_HUNDREDS_CONFIG: HundredsChartConfig = {
  maxNum: 100,
  mode: 'completed',
  layout: 'full',
  theme: 'rainbow',
  skipHighlight: 'none',
  quizMissingPct: 50,
  quizSeed: 1,
  paper: 'letter',
  showHeader: true,
};

const COLUMN_RAINBOW = [
  '#FEE2E2', // 1s
  '#FFEDD5', // 2s
  '#FEF3C7', // 3s
  '#ECFCCB', // 4s
  '#DCFCE7', // 5s
  '#CCFBF1', // 6s
  '#E0F2FE', // 7s
  '#DBEAFE', // 8s
  '#E0E7FF', // 9s
  '#EDE9FE', // 10s
];

export function isPrimeNumber(n: number): boolean {
  if (n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  for (let i = 3; i * i <= n; i += 2) {
    if (n % i === 0) return false;
  }
  return true;
}

export function isHundredsCellHighlighted(n: number, skip: SkipHighlight): boolean {
  switch (skip) {
    case 'none':
      return false;
    case '2':
    case 'even':
      return n % 2 === 0;
    case 'odd':
      return n % 2 === 1;
    case '3':
      return n % 3 === 0;
    case '4':
      return n % 4 === 0;
    case '5':
      return n % 5 === 0;
    case '10':
      return n % 10 === 0;
    case 'primes':
      return isPrimeNumber(n);
  }
}

export function isHundredsQuizBlank(n: number, config: HundredsChartConfig): boolean {
  if (config.mode === 'blank') return true;
  if (config.mode !== 'quiz') return false;
  let h = (n * 73856093) ^ (config.quizSeed * 83492791);
  h = ((h >>> 16) ^ h) * 0x45d9f3b;
  h = ((h >>> 16) ^ h) * 0x45d9f3b;
  h = (h >>> 16) ^ h;
  return (h >>> 0) % 100 < config.quizMissingPct;
}

function drawHundredsBlock(
  cmds: DrawCommand[],
  box: { x: number; y: number; w: number; h: number },
  config: HundredsChartConfig,
  opts: { compact: boolean; isAnswerKey: boolean },
): void {
  const rows = config.maxNum / 10; // 10 or 12
  const cols = 10;
  let topY = box.y;
  const titleSize = opts.compact ? 3.2 : 4.8;
  const headerSize = opts.compact ? 2.3 : 3.2;

  if (config.showHeader && !opts.isAnswerKey) {
    if (!opts.compact) {
      cmds.push({ kind: 'text', x: box.x, y: topY + 3.2, text: 'Name: ___________________________', size: headerSize, color: '#334155' });
      cmds.push({ kind: 'text', x: box.x + box.w, y: topY + 3.2, text: 'Date: _______________', size: headerSize, color: '#334155', anchor: 'end' });
      topY += 7.5;
    } else {
      cmds.push({ kind: 'text', x: box.x, y: topY + 2.3, text: 'Name: _______________', size: headerSize, color: '#475569' });
      topY += 4.3;
    }
  }

  const modeTag = opts.isAnswerKey
    ? 'ANSWER KEY'
    : config.mode === 'blank'
      ? 'Blank Chart'
      : config.mode === 'quiz'
        ? `Missing Numbers Quiz (${config.quizMissingPct}% Blank)`
        : config.skipHighlight !== 'none'
          ? `Skip Counting (${config.skipHighlight === 'primes' ? 'Prime Numbers' : config.skipHighlight === 'even' ? 'Even' : config.skipHighlight === 'odd' ? 'Odd' : `by ${config.skipHighlight}s`})`
          : 'Hundreds Chart';

  cmds.push({
    kind: 'text',
    x: box.x + box.w / 2,
    y: topY + titleSize,
    text: `1–${config.maxNum} ${modeTag}`,
    size: titleSize,
    color: opts.isAnswerKey ? '#B91C1C' : '#0F172A',
    anchor: 'middle',
  });
  topY += titleSize + (opts.compact ? 2.4 : 4.2);

  const availH = box.y + box.h - topY - (opts.compact ? 2 : 6);
  const cell = Math.min(box.w / cols, availH / rows);
  const gridW = cell * cols;
  const gridH = cell * rows;
  const gx = box.x + (box.w - gridW) / 2;
  const gy = topY + Math.max(0, (availH - gridH) / 2);
  const fontSize = Math.max(2.1, Math.min(cell * 0.44, opts.compact ? 3.5 : 6.2));

  // Cell fills
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const n = r * 10 + c + 1;
      const cx = gx + c * cell;
      const cy = gy + r * cell;
      const highlighted = isHundredsCellHighlighted(n, config.skipHighlight);
      let fill: string | null = null;

      if (highlighted) {
        fill = config.theme === 'bw' ? '#CBD5E1' : '#FDE047'; // bright yellow highlight
      } else if (config.skipHighlight !== 'none') {
        fill = '#FFFFFF';
      } else if (config.theme === 'rainbow') {
        fill = COLUMN_RAINBOW[c % COLUMN_RAINBOW.length];
      } else if (config.theme === 'zebra' && r % 2 === 1) {
        fill = '#F1F5F9';
      } else if (config.theme === 'blue' && r % 2 === 1) {
        fill = '#EFF6FF';
      }

      if (fill) {
        cmds.push({ kind: 'rect', x: round4(cx), y: round4(cy), w: round4(cell), h: round4(cell), fill });
      }
    }
  }

  // Grid lines
  const lineW = opts.compact ? 0.18 : 0.26;
  const borderCol = config.theme === 'bw' ? '#334155' : '#94A3B8';
  for (let i = 0; i <= cols; i++) {
    const outer = i === 0 || i === cols;
    cmds.push({
      kind: 'line',
      x1: round4(gx + i * cell),
      y1: round4(gy),
      x2: round4(gx + i * cell),
      y2: round4(gy + gridH),
      width: outer ? lineW * 2.0 : lineW,
      color: outer ? '#0F172A' : borderCol,
    });
  }
  for (let j = 0; j <= rows; j++) {
    const outer = j === 0 || j === rows;
    cmds.push({
      kind: 'line',
      x1: round4(gx),
      y1: round4(gy + j * cell),
      x2: round4(gx + gridW),
      y2: round4(gy + j * cell),
      width: outer ? lineW * 2.0 : lineW,
      color: outer ? '#0F172A' : borderCol,
    });
  }

  // Cell numbers
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const n = r * 10 + c + 1;
      const blank = isHundredsQuizBlank(n, config);
      if (blank && !opts.isAnswerKey) continue;
      const tx = round4(gx + c * cell + cell / 2);
      const ty = round4(gy + r * cell + cell / 2 + fontSize * 0.35);
      const highlighted = isHundredsCellHighlighted(n, config.skipHighlight);
      let txtColor = '#0F172A';
      if (blank && opts.isAnswerKey) txtColor = '#DC2626';
      else if (config.skipHighlight !== 'none' && !highlighted) txtColor = '#94A3B8';

      cmds.push({
        kind: 'text',
        x: tx,
        y: ty,
        text: String(n),
        size: fontSize,
        color: txtColor,
        anchor: 'middle',
      });
    }
  }

  if (!opts.compact) {
    cmds.push({
      kind: 'text',
      x: box.x + box.w / 2,
      y: round4(gy + gridH + 5.0),
      text: 'MMGrid.com  ·  CC0 1.0 Free Printable  ·  Print at 100% Actual Size',
      size: 2.3,
      color: '#94A3B8',
      anchor: 'middle',
    });
  }
}

export function buildHundredsChartScene(
  config: HundredsChartConfig,
  options?: { isAnswerKey?: boolean },
): GridScene {
  const isAnswerKey = options?.isAnswerKey ?? false;
  const spec = PAPERS[config.paper] ?? PAPERS.letter;
  const isLandscape = config.layout === '2up';
  const W = isLandscape ? spec.heightMm : spec.widthMm;
  const H = isLandscape ? spec.widthMm : spec.heightMm;
  const cmds: DrawCommand[] = [];

  if (config.layout === 'full') {
    const m = 13;
    drawHundredsBlock(cmds, { x: m, y: m, w: W - m * 2, h: H - m * 2 }, config, { compact: false, isAnswerKey });
  } else if (config.layout === '2up') {
    const m = 10;
    const halfW = W / 2;
    cmds.push({ kind: 'line', x1: halfW, y1: 5, x2: halfW, y2: H - 5, width: 0.3, color: '#94A3B8', dashMm: 2.5 });
    drawHundredsBlock(cmds, { x: m, y: m, w: halfW - m * 1.6, h: H - m * 2 }, config, { compact: true, isAnswerKey });
    drawHundredsBlock(cmds, { x: halfW + m * 0.6, y: m, w: halfW - m * 1.6, h: H - m * 2 }, config, { compact: true, isAnswerKey });
  } else {
    const m = 8;
    const halfW = W / 2;
    const halfH = H / 2;
    cmds.push({ kind: 'line', x1: halfW, y1: 4, x2: halfW, y2: H - 4, width: 0.3, color: '#94A3B8', dashMm: 2.5 });
    cmds.push({ kind: 'line', x1: 4, y1: halfH, x2: W - 4, y2: halfH, width: 0.3, color: '#94A3B8', dashMm: 2.5 });
    const slots = [
      { x: m, y: m },
      { x: halfW + m * 0.6, y: m },
      { x: m, y: halfH + m * 0.6 },
      { x: halfW + m * 0.6, y: halfH + m * 0.6 },
    ];
    for (const s of slots) {
      drawHundredsBlock(cmds, { x: s.x, y: s.y, w: halfW - m * 1.6, h: halfH - m * 1.6 }, config, { compact: true, isAnswerKey });
    }
  }

  return {
    widthMm: W,
    heightMm: H,
    clipBox: { x: 0, y: 0, w: W, h: H },
    commands: cmds,
    info: `${spec.name} · 1–${config.maxNum} Chart · ${config.layout === 'full' ? 'Full Page' : config.layout === '2up' ? '2-Up Half' : '4-Up Mini'}${isAnswerKey ? ' · Answer Key' : ''}`,
  };
}

/* ==========================================================================
   3. PRINTABLE NUMBER LINE GENERATOR (INTEGERS, NEGATIVES, FRACTIONS, BLANK)
   ========================================================================== */

export type NumberLinePreset = '0-10' | '0-20' | '-10-10' | '-20-20' | 'frac-4' | 'frac-8' | 'frac-3' | 'frac-10' | 'blank';

export interface NumberLineConfig {
  preset: NumberLinePreset;
  linesPerPage: 4 | 6 | 8;
  paper: 'letter' | 'a4';
  showHeader: boolean;
  cutLines: boolean;
  showSubTicks: boolean;
}

export const DEFAULT_NUMBER_LINE_CONFIG: NumberLineConfig = {
  preset: '0-20',
  linesPerPage: 6,
  paper: 'letter',
  showHeader: true,
  cutLines: true,
  showSubTicks: true,
};

export const NUMBER_LINE_PRESET_LABELS: Record<NumberLinePreset, string> = {
  '0-10': '0 to 10 (K–1)',
  '0-20': '0 to 20 (Grade 1–2)',
  '-10-10': '-10 to 10 (Integers)',
  '-20-20': '-20 to 20 (Integers)',
  'frac-4': 'Fractions 0–1 (Fourths)',
  'frac-8': 'Fractions 0–1 (Eighths)',
  'frac-3': 'Fractions 0–1 (Thirds & Sixths)',
  'frac-10': 'Fractions & Decimals (Tenths)',
  blank: 'Blank Open Number Line',
};

function drawSingleNumberLine(
  cmds: DrawCommand[],
  x0: number,
  x1: number,
  cy: number,
  preset: NumberLinePreset,
  showSubTicks: boolean,
): void {
  const axCol = '#0F172A';
  const span = x1 - x0;

  // Main horizontal line + double-ended arrowheads
  cmds.push({ kind: 'line', x1: x0 - 4, y1: cy, x2: x1 + 4, y2: cy, width: 0.55, color: axCol });
  const a = 2.4;
  cmds.push({ kind: 'line', x1: x1 + 4, y1: cy, x2: x1 + 4 - a, y2: cy - a * 0.65, width: 0.5, color: axCol });
  cmds.push({ kind: 'line', x1: x1 + 4, y1: cy, x2: x1 + 4 - a, y2: cy + a * 0.65, width: 0.5, color: axCol });
  cmds.push({ kind: 'line', x1: x0 - 4, y1: cy, x2: x0 - 4 + a, y2: cy - a * 0.65, width: 0.5, color: axCol });
  cmds.push({ kind: 'line', x1: x0 - 4, y1: cy, x2: x0 - 4 + a, y2: cy + a * 0.65, width: 0.5, color: axCol });

  if (preset === 'blank') {
    const ticks = 10;
    for (let i = 0; i <= ticks; i++) {
      const tx = round4(x0 + (span * i) / ticks);
      const isMajor = i === 0 || i === 5 || i === 10;
      const th = isMajor ? 3.2 : 2.1;
      cmds.push({ kind: 'line', x1: tx, y1: round4(cy - th), x2: tx, y2: round4(cy + th), width: isMajor ? 0.45 : 0.3, color: axCol });
    }
    return;
  }

  if (preset.startsWith('frac-')) {
    const den = preset === 'frac-4' ? 4 : preset === 'frac-8' ? 8 : preset === 'frac-3' ? 6 : 10;
    for (let i = 0; i <= den; i++) {
      const tx = round4(x0 + (span * i) / den);
      const isEnd = i === 0 || i === den;
      const isHalf = i * 2 === den;
      const isThird = preset === 'frac-3' && i % 2 === 0;
      const th = isEnd ? 4.2 : isHalf || isThird ? 3.4 : 2.5;
      const col = isEnd ? '#0F172A' : isHalf ? '#1D4ED8' : '#334155';

      cmds.push({ kind: 'line', x1: tx, y1: round4(cy - th), x2: tx, y2: round4(cy + th), width: isEnd || isHalf ? 0.5 : 0.32, color: col });

      // Top/bottom fraction label
      let lbl = `${i}/${den}`;
      if (i === 0) lbl = '0';
      else if (i === den) lbl = '1';
      else if (preset === 'frac-3' && i % 2 === 0) lbl = `${i / 2}/3`;

      cmds.push({
        kind: 'text',
        x: tx,
        y: round4(cy + 7.2),
        text: lbl,
        size: isEnd ? 3.2 : 2.75,
        color: col,
        anchor: 'middle',
      });

      // Secondary equivalent / decimal callout above line
      if (preset === 'frac-10') {
        cmds.push({
          kind: 'text',
          x: tx,
          y: round4(cy - 5.2),
          text: (i / 10).toFixed(1),
          size: 2.35,
          color: '#2563EB',
          anchor: 'middle',
        });
      } else if (isHalf) {
        cmds.push({
          kind: 'text',
          x: tx,
          y: round4(cy - 5.2),
          text: '= 1/2',
          size: 2.35,
          color: '#1D4ED8',
          anchor: 'middle',
        });
      } else if (preset === 'frac-8' && (i === 2 || i === 6)) {
        cmds.push({
          kind: 'text',
          x: tx,
          y: round4(cy - 5.2),
          text: i === 2 ? '= 1/4' : '= 3/4',
          size: 2.2,
          color: '#475569',
          anchor: 'middle',
        });
      } else if (preset === 'frac-3' && (i === 2 || i === 4)) {
        cmds.push({
          kind: 'text',
          x: tx,
          y: round4(cy - 5.2),
          text: `= ${i}/6`,
          size: 2.2,
          color: '#475569',
          anchor: 'middle',
        });
      }
    }
    return;
  }

  // Integer number lines
  const [minVal, maxVal] =
    preset === '0-10' ? [0, 10] : preset === '0-20' ? [0, 20] : preset === '-10-10' ? [-10, 10] : [-20, 20];
  const count = maxVal - minVal;
  const labelEvery = count > 25 ? 2 : 1;

  for (let v = minVal; v <= maxVal; v++) {
    const i = v - minVal;
    const tx = round4(x0 + (span * i) / count);
    const isZero = v === 0;
    const isFive = v % 5 === 0;
    const th = isZero ? 4.0 : isFive ? 3.2 : 2.1;
    const col = isZero && minVal < 0 ? '#1D4ED8' : axCol;

    cmds.push({
      kind: 'line',
      x1: tx,
      y1: round4(cy - th),
      x2: tx,
      y2: round4(cy + th),
      width: isZero || isFive ? 0.48 : 0.3,
      color: col,
    });

    if (isZero && minVal < 0) {
      cmds.push({ kind: 'circle', cx: tx, cy, r: 1.15, fill: '#1D4ED8' });
    }

    if (v % labelEvery === 0) {
      cmds.push({
        kind: 'text',
        x: tx,
        y: round4(cy + 7.2),
        text: String(v),
        size: count >= 40 ? 2.4 : count >= 20 ? 2.75 : 3.25,
        color: isZero && minVal < 0 ? '#1D4ED8' : '#1E293B',
        anchor: 'middle',
      });
    }

    // Optional half-unit sub-ticks when spacing allows
    if (showSubTicks && count <= 20 && v < maxVal) {
      const mx = round4(x0 + (span * (i + 0.5)) / count);
      cmds.push({ kind: 'line', x1: mx, y1: round4(cy - 1.25), x2: mx, y2: round4(cy + 1.25), width: 0.18, color: '#94A3B8' });
    }
  }
}

export function buildNumberLineScene(config: NumberLineConfig): GridScene {
  const spec = PAPERS[config.paper] ?? PAPERS.letter;
  // Portrait for 6 or 8 strips; still crisp 175 mm wide number lines!
  const W = spec.widthMm;
  const H = spec.heightMm;
  const cmds: DrawCommand[] = [];

  let topY = 13;
  if (config.showHeader) {
    cmds.push({ kind: 'text', x: 14, y: topY + 2.5, text: 'Name: ___________________________', size: 3.1, color: '#334155' });
    cmds.push({ kind: 'text', x: W - 14, y: topY + 2.5, text: 'Date: _______________', size: 3.1, color: '#334155', anchor: 'end' });
    topY += 8.5;
  }

  cmds.push({
    kind: 'text',
    x: W / 2,
    y: topY + 3.8,
    text: `Printable Number Lines — ${NUMBER_LINE_PRESET_LABELS[config.preset]}`,
    size: 4.3,
    color: '#0F172A',
    anchor: 'middle',
  });
  topY += 10.5;

  const botMargin = 14;
  const availH = H - topY - botMargin;
  const rowH = availH / config.linesPerPage;
  const x0 = 18;
  const x1 = W - 18;

  for (let i = 0; i < config.linesPerPage; i++) {
    const rowTop = topY + i * rowH;
    const cy = round4(rowTop + rowH * 0.52);

    if (config.cutLines && i > 0) {
      cmds.push({
        kind: 'line',
        x1: 10,
        y1: round4(rowTop),
        x2: W - 10,
        y2: round4(rowTop),
        width: 0.24,
        color: '#CBD5E1',
        dashMm: 2.5,
      });
    }

    drawSingleNumberLine(cmds, x0, x1, cy, config.preset, config.showSubTicks);
  }

  cmds.push({
    kind: 'text',
    x: W / 2,
    y: H - 7.5,
    text: 'MMGrid.com  ·  CC0 1.0 Free Printable Classroom Number Lines  ·  Print at 100% Actual Size',
    size: 2.25,
    color: '#94A3B8',
    anchor: 'middle',
  });

  return {
    widthMm: W,
    heightMm: H,
    clipBox: { x: 0, y: 0, w: W, h: H },
    commands: cmds,
    info: `${spec.name} · ${config.linesPerPage} Number Lines · ${NUMBER_LINE_PRESET_LABELS[config.preset]}`,
  };
}

/* ==========================================================================
   4. PRINTABLE FRACTION STRIPS & FRACTION WALL (EXACT 240 mm ALIGNED WIDTH)
   ========================================================================== */

export type FractionStripsMode = 'color' | 'bw' | 'blank' | 'decimals';

export interface FractionStripsConfig {
  mode: FractionStripsMode;
  paper: 'letter' | 'a4';
  showCutLines: boolean;
  showHeader: boolean;
  includeTwelfths: boolean;
}

export const DEFAULT_FRACTION_STRIPS_CONFIG: FractionStripsConfig = {
  mode: 'color',
  paper: 'letter',
  showCutLines: true,
  showHeader: true,
  includeTwelfths: true,
};

interface FractionRowSpec {
  den: number;
  fill: string;
  border: string;
  text: string;
  decText: string;
}

const FRACTION_WALL_ROWS: FractionRowSpec[] = [
  { den: 1, fill: '#FEE2E2', border: '#DC2626', text: '#991B1B', decText: '1.00 · 100%' },
  { den: 2, fill: '#FFEDD5', border: '#EA580C', text: '#9A3412', decText: '0.50 · 50%' },
  { den: 3, fill: '#FEF3C7', border: '#D97706', text: '#92400E', decText: '0.33 · 33.3%' },
  { den: 4, fill: '#ECFCCB', border: '#65A30D', text: '#3F6212', decText: '0.25 · 25%' },
  { den: 5, fill: '#DCFCE7', border: '#16A34A', text: '#166534', decText: '0.20 · 20%' },
  { den: 6, fill: '#CCFBF1', border: '#0D9488', text: '#115E59', decText: '0.167 · 16.7%' },
  { den: 8, fill: '#E0F2FE', border: '#0284C7', text: '#075985', decText: '0.125 · 12.5%' },
  { den: 10, fill: '#E0E7FF', border: '#4F46E5', text: '#3730A3', decText: '0.10 · 10%' },
  { den: 12, fill: '#F3E8FF', border: '#9333EA', text: '#6B21A8', decText: '0.083 · 8.3%' },
];

export function buildFractionStripsScene(config: FractionStripsConfig): GridScene {
  const spec = PAPERS[config.paper] ?? PAPERS.letter;
  // Landscape gives exact 240.0000 mm wall width (evenly divisible by 1,2,3,4,5,6,8,10,12!)
  const W = spec.heightMm;
  const H = spec.widthMm;
  const cmds: DrawCommand[] = [];

  const rows = config.includeTwelfths ? FRACTION_WALL_ROWS : FRACTION_WALL_ROWS.slice(0, 7);
  const wallW = 240; // EXACT 240.0000 mm — integer mm width for every single denominator!
  const wallX = round4((W - wallW) / 2);

  let topY = 10.5;
  if (config.showHeader) {
    cmds.push({ kind: 'text', x: wallX, y: topY + 2.6, text: 'Name: ___________________________', size: 3.0, color: '#334155' });
    cmds.push({ kind: 'text', x: wallX + wallW, y: topY + 2.6, text: 'Date: _______________', size: 3.0, color: '#334155', anchor: 'end' });
    topY += 7.0;
  }

  const modeTitle =
    config.mode === 'decimals'
      ? 'Fraction, Decimal & Percentage Strips'
      : config.mode === 'blank'
        ? 'Blank Fraction Wall (Label & Color Activity)'
        : config.mode === 'bw'
          ? 'Black & White Color-In Fraction Strips'
          : 'Printable Fraction Wall & Cut-Out Fraction Strips';

  cmds.push({
    kind: 'text',
    x: W / 2,
    y: topY + 3.8,
    text: modeTitle,
    size: 4.3,
    color: '#0F172A',
    anchor: 'middle',
  });
  topY += 8.5;

  const botMargin = 13.5;
  const availH = H - topY - botMargin;
  const gapY = config.showCutLines ? 2.4 : 0;
  const stripH = round4((availH - gapY * (rows.length - 1)) / rows.length);
  const isColor = config.mode === 'color' || config.mode === 'decimals';

  for (let rIdx = 0; rIdx < rows.length; rIdx++) {
    const row = rows[rIdx];
    const ry = round4(topY + rIdx * (stripH + gapY));
    const tileW = round4(wallW / row.den);

    // Optional dashed horizontal scissor guide between strips
    if (config.showCutLines && rIdx > 0) {
      const cutY = round4(ry - gapY / 2);
      cmds.push({
        kind: 'line',
        x1: wallX - 4,
        y1: cutY,
        x2: wallX + wallW + 4,
        y2: cutY,
        width: 0.22,
        color: '#94A3B8',
        dashMm: 2.0,
      });
    }

    for (let k = 0; k < row.den; k++) {
      const tx = round4(wallX + k * tileW);
      cmds.push({
        kind: 'rect',
        x: tx,
        y: ry,
        w: tileW,
        h: stripH,
        fill: isColor ? row.fill : '#FFFFFF',
        stroke: isColor ? row.border : '#1E293B',
        strokeWidth: 0.36,
      });

      if (config.mode === 'blank') continue;

      const label = row.den === 1 ? '1 Whole' : `1/${row.den}`;
      const cx = round4(tx + tileW / 2);
      const txtCol = isColor ? row.text : '#0F172A';

      if (config.mode === 'decimals') {
        const mainFs = row.den >= 12 ? 3.0 : row.den >= 10 ? 3.3 : 3.9;
        const subFs = row.den >= 12 ? 1.8 : row.den >= 10 ? 2.05 : 2.35;
        cmds.push({
          kind: 'text',
          x: cx,
          y: round4(ry + stripH * 0.44),
          text: label,
          size: mainFs,
          color: txtCol,
          anchor: 'middle',
        });
        cmds.push({
          kind: 'text',
          x: cx,
          y: round4(ry + stripH * 0.78),
          text: row.decText,
          size: subFs,
          color: isColor ? '#334155' : '#475569',
          anchor: 'middle',
        });
      } else {
        const fs = row.den >= 12 ? 3.4 : row.den >= 8 ? 3.9 : 4.5;
        cmds.push({
          kind: 'text',
          x: cx,
          y: round4(ry + stripH / 2 + fs * 0.35),
          text: label,
          size: fs,
          color: txtCol,
          anchor: 'middle',
        });
      }
    }
  }

  cmds.push({
    kind: 'text',
    x: W / 2,
    y: H - 6.5,
    text: `MMGrid.com  ·  Exact 240 mm Equivalent Alignment (1/2 = 2/4 = 3/6 = 4/8 = 5/10 = 6/12)  ·  CC0 Free Printable`,
    size: 2.25,
    color: '#94A3B8',
    anchor: 'middle',
  });

  return {
    widthMm: W,
    heightMm: H,
    clipBox: { x: 0, y: 0, w: W, h: H },
    commands: cmds,
    info: `${spec.name} Landscape · ${rows.length}-Row Exact 240 mm Fraction Wall (1 to 1/${rows[rows.length - 1].den})`,
  };
}
