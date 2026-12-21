import {
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFName,
  PDFNumber,
  PDFPage,
  PDFRef,
  PDFString,
  PDFFont,
  rgb,
  StandardFonts,
} from 'pdf-lib';
import type { QrMatrix } from '../engine/qr';

export const MM_TO_PT = 72 / 25.4;

/**
 * Normalizes arbitrary user text into PDF StandardFont WinAnsi-safe characters
 * so custom cover titles or classroom names can never throw a WinAnsi encoding error.
 */
export function winAnsiSafe(str: string): string {
  return str
    .replaceAll('→', '->')
    .replaceAll('←', '<-')
    .replaceAll('↔', '<->')
    .replaceAll('↩', '<')
    .replaceAll('×', 'x')
    .replaceAll('’', "'")
    .replaceAll('‘', "'")
    .replaceAll('“', '"')
    .replaceAll('”', '"')
    .replaceAll('…', '...')
    // Strip characters outside printable Latin-1 / WinAnsi safe subset
    .replace(/[^\x20-\x7E\xA0-\xFF\u2013\u2014\u2022]/g, '');
}

export const PAPER_SIZES = {
  letter: { width: 8.5 * 72, height: 11 * 72, label: 'US Letter (8.5 × 11 in)' },
  a4: { width: 210 * MM_TO_PT, height: 297 * MM_TO_PT, label: 'A4 (210 × 297 mm)' },
} as const;

export type PaperFormat = keyof typeof PAPER_SIZES;

export async function yieldToMain(): Promise<void> {
  if (typeof window !== 'undefined') {
    const win = window as unknown as { scheduler?: { yield?: () => Promise<void> } };
    if (win.scheduler?.yield) {
      await win.scheduler.yield();
      return;
    }
    await new Promise((r) => setTimeout(r, 0));
  }
}

/**
 * Writes ISO PDF ViewerPreferences /PrintScaling /None so browsers and PDF readers
 * default to 100% Actual Size rather than shrinking physical grids by 4–7%.
 */
export function setActualSizeViewerPrefs(pdfDoc: PDFDocument): void {
  const prefs = pdfDoc.context.obj({
    PrintScaling: PDFName.of('None'),
  });
  pdfDoc.catalog.set(PDFName.of('ViewerPreferences'), prefs);
}

/**
 * Adds a real PDF 1.4 internal page hyperlink annotation (/Subtype /Link)
 * supported natively on reMarkable (2.6+), Kindle Scribe (Send to Kindle PDF),
 * Supernote, Boox, GoodNotes, Notability, Chrome, and Apple Preview.
 */
export function addInternalLink(
  pdfDoc: PDFDocument,
  sourcePage: PDFPage,
  targetPage: PDFPage,
  rect: [number, number, number, number]
): void {
  const linkAnnot = pdfDoc.context.obj({
    Type: PDFName.of('Annot'),
    Subtype: PDFName.of('Link'),
    Rect: rect,
    Border: [0, 0, 0],
    Dest: [targetPage.ref, PDFName.of('Fit')],
  });
  const annotRef = pdfDoc.context.register(linkAnnot);
  const existing = sourcePage.node.lookup(PDFName.of('Annots'));
  if (existing instanceof PDFArray) {
    existing.push(annotRef);
  } else {
    sourcePage.node.set(PDFName.of('Annots'), pdfDoc.context.obj([annotRef]));
  }
}

export interface FontBundle {
  regular: PDFFont;
  bold: PDFFont;
  serif: PDFFont;
  serifBold: PDFFont;
}

export async function loadStandardFonts(pdfDoc: PDFDocument): Promise<FontBundle> {
  const [regular, bold, serif, serifBold] = await Promise.all([
    pdfDoc.embedFont(StandardFonts.Helvetica),
    pdfDoc.embedFont(StandardFonts.HelveticaBold),
    pdfDoc.embedFont(StandardFonts.TimesRoman),
    pdfDoc.embedFont(StandardFonts.TimesRomanBold),
  ]);
  return { regular, bold, serif, serifBold };
}

export function drawVectorQr(
  page: PDFPage,
  qr: QrMatrix,
  x: number,
  y: number,
  sizePt: number,
  darkColor = rgb(0.1, 0.1, 0.1)
): void {
  const mod = sizePt / qr.size;
  for (let r = 0; r < qr.size; r++) {
    for (let c = 0; c < qr.size; c++) {
      if (qr.modules[r][c]) {
        page.drawRectangle({
          x: x + c * mod,
          y: y + (qr.size - 1 - r) * mod,
          width: mod + 0.08,
          height: mod + 0.08,
          color: darkColor,
        });
      }
    }
  }
}

export function drawScaleCheckBar(page: PDFPage, x: number, y: number, font: PDFFont): void {
  const barW = 50 * MM_TO_PT;
  const ink = rgb(0.35, 0.35, 0.35);
  page.drawLine({ start: { x, y }, end: { x: x + barW, y }, thickness: 0.7, color: ink });
  for (let mm = 0; mm <= 50; mm += 10) {
    const tx = x + mm * MM_TO_PT;
    const h = mm % 50 === 0 ? 5 : 3;
    page.drawLine({ start: { x: tx, y }, end: { x: tx, y: y + h }, thickness: 0.7, color: ink });
  }
  page.drawText('50 mm scale check (print at 100% Actual Size)', {
    x: x + barW + 6,
    y: y - 1,
    size: 6.5,
    font,
    color: ink,
  });
}

function drawKidShape(page: PDFPage, val: number, cx: number, cy: number, radius: number): void {
  const stroke = rgb(0.1, 0.1, 0.1);
  const fill = rgb(0.92, 0.92, 0.92);
  if (val === 1) {
    // Circle
    page.drawCircle({ x: cx, y: cy, size: radius * 0.72, borderColor: stroke, borderWidth: 1.6, color: fill });
  } else if (val === 2) {
    // Square
    const s = radius * 1.3;
    page.drawRectangle({ x: cx - s / 2, y: cy - s / 2, width: s, height: s, borderColor: stroke, borderWidth: 1.6, color: fill });
  } else if (val === 3) {
    // Triangle (3 lines)
    const r = radius * 0.85;
    const p1 = { x: cx, y: cy + r };
    const p2 = { x: cx - r * 0.9, y: cy - r * 0.65 };
    const p3 = { x: cx + r * 0.9, y: cy - r * 0.65 };
    page.drawLine({ start: p1, end: p2, thickness: 1.8, color: stroke });
    page.drawLine({ start: p2, end: p3, thickness: 1.8, color: stroke });
    page.drawLine({ start: p3, end: p1, thickness: 1.8, color: stroke });
  } else if (val === 4) {
    // Diamond / 4-point star
    const r = radius * 0.85;
    const pts = [
      { x: cx, y: cy + r },
      { x: cx + r * 0.8, y: cy },
      { x: cx, y: cy - r },
      { x: cx - r * 0.8, y: cy },
    ];
    for (let i = 0; i < 4; i++) {
      page.drawLine({ start: pts[i], end: pts[(i + 1) % 4], thickness: 1.8, color: stroke });
    }
    page.drawCircle({ x: cx, y: cy, size: radius * 0.2, color: stroke });
  }
}

export interface DrawGridOptions {
  x: number;
  y: number; // bottom-left corner of grid
  gridSizePt: number;
  dimension: 4 | 6 | 9 | 16;
  puzzle?: string;
  solution?: string; // if provided, draws answer key (givens bold, solved lighter)
  fonts: FontBundle;
  fontSizeScale?: number;
  softLines?: boolean;
  pencilMarkGuides?: boolean; // faint 1..9 micro digits in empty cells for blank grids
  useShapesFor4x4?: boolean;
  accentAnswerColor?: boolean;
}

export function drawSudokuGrid(page: PDFPage, opts: DrawGridOptions): void {
  const {
    x,
    y,
    gridSizePt,
    dimension,
    puzzle,
    solution,
    fonts,
    fontSizeScale = 0.6,
    softLines = false,
    pencilMarkGuides = false,
    useShapesFor4x4 = false,
    accentAnswerColor = false,
  } = opts;

  const boxRows = dimension === 4 ? 2 : dimension === 6 ? 2 : dimension === 9 ? 3 : 4;
  const boxCols = dimension === 4 ? 2 : dimension === 6 ? 3 : dimension === 9 ? 3 : 4;
  const cell = gridSizePt / dimension;

  const outerColor = softLines ? rgb(0.22, 0.22, 0.22) : rgb(0.08, 0.08, 0.08);
  const boxColor = softLines ? rgb(0.28, 0.28, 0.28) : rgb(0.12, 0.12, 0.12);
  const thinColor = softLines ? rgb(0.68, 0.68, 0.68) : rgb(0.52, 0.52, 0.52);

  // Clean crisp white background under grid
  page.drawRectangle({ x, y, width: gridSizePt, height: gridSizePt, color: rgb(1, 1, 1) });

  // Interior thin grid lines first
  for (let i = 1; i < dimension; i++) {
    if (i % boxCols !== 0) {
      const lx = x + i * cell;
      page.drawLine({ start: { x: lx, y }, end: { x: lx, y: y + gridSizePt }, thickness: 0.45, color: thinColor });
    }
    if (i % boxRows !== 0) {
      const ly = y + gridSizePt - i * cell;
      page.drawLine({ start: { x, y: ly }, end: { x: x + gridSizePt, y: ly }, thickness: 0.45, color: thinColor });
    }
  }

  // Medium box lines
  const boxThick = Math.max(1.1, Math.min(1.8, gridSizePt / 210));
  for (let c = boxCols; c < dimension; c += boxCols) {
    const lx = x + c * cell;
    page.drawLine({ start: { x: lx, y }, end: { x: lx, y: y + gridSizePt }, thickness: boxThick, color: boxColor });
  }
  for (let r = boxRows; r < dimension; r += boxRows) {
    const ly = y + gridSizePt - r * cell;
    page.drawLine({ start: { x, y: ly }, end: { x: x + gridSizePt, y: ly }, thickness: boxThick, color: boxColor });
  }

  // Crisp heavy outer border
  const outerThick = Math.max(1.7, Math.min(2.4, gridSizePt / 160));
  page.drawRectangle({
    x,
    y,
    width: gridSizePt,
    height: gridSizePt,
    borderWidth: outerThick,
    borderColor: outerColor,
  });

  // Draw optional faint 1-9 pencil mark guides for 9x9 blank grids
  if (pencilMarkGuides && dimension === 9) {
    const guideSize = Math.max(4.5, cell * 0.19);
    const guideColor = rgb(0.78, 0.78, 0.78);
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const idx = r * 9 + c;
        if (puzzle && puzzle[idx] && puzzle[idx] !== '0') continue;
        const cx = x + c * cell;
        const cy = y + gridSizePt - (r + 1) * cell;
        for (let d = 1; d <= 9; d++) {
          const sr = Math.floor((d - 1) / 3);
          const sc = (d - 1) % 3;
          const label = String(d);
          const tw = fonts.regular.widthOfTextAtSize(label, guideSize);
          page.drawText(label, {
            x: cx + (sc + 0.5) * (cell / 3) - tw / 2,
            y: cy + (2.5 - sr) * (cell / 3) - guideSize * 0.35,
            size: guideSize,
            font: fonts.regular,
            color: guideColor,
          });
        }
      }
    }
  }

  if (!puzzle && !solution) return;

  const fontSize = cell * fontSizeScale;
  const givenColor = rgb(0.07, 0.07, 0.07);
  const solvedColor = accentAnswerColor ? rgb(0.11, 0.31, 0.72) : rgb(0.46, 0.46, 0.46);

  for (let r = 0; r < dimension; r++) {
    for (let c = 0; c < dimension; c++) {
      const idx = r * dimension + c;
      const pCh = puzzle ? puzzle[idx] : '0';
      const sCh = solution ? solution[idx] : '0';
      const isGiven = pCh !== '0' && pCh !== '.' && pCh !== undefined;
      const valCh = isGiven ? pCh : solution ? sCh : '0';
      if (!valCh || valCh === '0' || valCh === '.') continue;

      const cx = x + (c + 0.5) * cell;
      const cy = y + gridSizePt - (r + 0.5) * cell;

      if (useShapesFor4x4 && dimension === 4) {
        drawKidShape(page, Number(valCh), cx, cy, cell * 0.36);
        continue;
      }

      const font = isGiven ? fonts.bold : fonts.regular;
      const color = isGiven ? givenColor : solvedColor;
      const tw = font.widthOfTextAtSize(valCh, fontSize);
      const th = font.heightAtSize(fontSize, { descender: false });
      page.drawText(valCh, {
        x: cx - tw / 2,
        y: cy - th * 0.47,
        size: fontSize,
        font,
        color,
      });
    }
  }
}

export interface PdfOutlineEntry {
  title: string;
  page: PDFPage;
}

/**
 * Writes a valid ISO PDF 1.4 /Outlines sidebar bookmark tree into the document catalog
 * so BOOX NeoReader, Supernote, reMarkable, GoodNotes, Preview, and Acrobat show
 * clickable section bookmarks alongside in-page hyperlinks.
 */
export function addPdfOutlines(pdfDoc: PDFDocument, entries: PdfOutlineEntry[]): number {
  if (entries.length === 0) return 0;
  const ctx = pdfDoc.context;
  const outlineRoot = ctx.obj({
    Type: PDFName.of('Outlines'),
    Count: PDFNumber.of(entries.length),
  }) as PDFDict;
  const rootRef = ctx.register(outlineRoot);

  const itemRefs: PDFRef[] = [];
  const itemDicts: PDFDict[] = [];

  for (const entry of entries) {
    const dict = ctx.obj({
      Title: PDFString.of(winAnsiSafe(entry.title)),
      Parent: rootRef,
      Dest: [entry.page.ref, PDFName.of('Fit')],
    }) as PDFDict;
    const ref = ctx.register(dict);
    itemDicts.push(dict);
    itemRefs.push(ref);
  }

  for (let i = 0; i < itemDicts.length; i++) {
    if (i > 0) itemDicts[i].set(PDFName.of('Prev'), itemRefs[i - 1]);
    if (i < itemDicts.length - 1) itemDicts[i].set(PDFName.of('Next'), itemRefs[i + 1]);
  }

  outlineRoot.set(PDFName.of('First'), itemRefs[0]);
  outlineRoot.set(PDFName.of('Last'), itemRefs[itemRefs.length - 1]);
  pdfDoc.catalog.set(PDFName.of('Outlines'), rootRef);
  pdfDoc.catalog.set(PDFName.of('PageMode'), PDFName.of('UseOutlines'));
  return entries.length;
}

/**
 * Draws a KrazyDad-inspired offline spoiler-free Step-Order Hint Grid:
 * original givens appear in muted gray, while empty cells display the logical
 * solve-order index (1, 2, 3...) showing WHICH square can be solved next without
 * revealing any answer digit!
 */
export function drawStepOrderHintGrid(
  page: PDFPage,
  opts: {
    x: number;
    y: number;
    gridSizePt: number;
    puzzle: string;
    stepOrder: Record<number, number>;
    fonts: FontBundle;
    maxShown?: number;
  }
): void {
  const { x, y, gridSizePt, puzzle, stepOrder, fonts, maxShown = 25 } = opts;
  const cell = gridSizePt / 9;

  // Draw clean subtle 9x9 grid first (no givens yet)
  drawSudokuGrid(page, {
    x,
    y,
    gridSizePt,
    dimension: 9,
    fonts,
    softLines: true,
  });

  const givenColor = rgb(0.58, 0.58, 0.58);
  const orderColor = rgb(0.11, 0.31, 0.72);
  const earlyBg = rgb(0.93, 0.96, 1);

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const idx = r * 9 + c;
      const cx = x + (c + 0.5) * cell;
      const cy = y + gridSizePt - (r + 0.5) * cell;
      const ch = puzzle[idx];

      if (ch && ch !== '0') {
        const fs = cell * 0.52;
        const tw = fonts.regular.widthOfTextAtSize(ch, fs);
        const th = fonts.regular.heightAtSize(fs, { descender: false });
        page.drawText(ch, {
          x: cx - tw / 2,
          y: cy - th * 0.45,
          size: fs,
          font: fonts.regular,
          color: givenColor,
        });
      } else if (stepOrder[idx] && stepOrder[idx] <= maxShown) {
        const numStr = String(stepOrder[idx]);
        if (stepOrder[idx] <= 5) {
          page.drawRectangle({
            x: x + c * cell + 1,
            y: y + gridSizePt - (r + 1) * cell + 1,
            width: cell - 2,
            height: cell - 2,
            color: earlyBg,
          });
        }
        const fs = cell * 0.42;
        const tw = fonts.bold.widthOfTextAtSize(numStr, fs);
        const th = fonts.bold.heightAtSize(fs, { descender: false });
        page.drawText(numStr, {
          x: cx - tw / 2,
          y: cy - th * 0.45,
          size: fs,
          font: fonts.bold,
          color: orderColor,
        });
      }
    }
  }
}

export function triggerPdfDownload(bytes: Uint8Array, filename: string): void {
  const blob = new Blob([bytes as unknown as BlobPart], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
