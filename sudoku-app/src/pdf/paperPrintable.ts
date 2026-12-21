import { PDFDocument, rgb } from 'pdf-lib';
import { SITE } from '../config/site';
import { pickKidsPuzzles, pickPuzzles, type BankPuzzle } from '../engine/bank';
import { computeStepOrderMap, type DifficultyTier } from '../engine/humanSolver';
import { buildQrMatrix } from '../engine/qr';
import {
  drawScaleCheckBar,
  drawStepOrderHintGrid,
  drawSudokuGrid,
  drawVectorQr,
  loadStandardFonts,
  MM_TO_PT,
  PAPER_SIZES,
  setActualSizeViewerPrefs,
  type PaperFormat,
  winAnsiSafe,
  yieldToMain,
} from './primitives';

export interface PaperPrintableOptions {
  paper: PaperFormat;
  difficulty: DifficultyTier | 'Mixed';
  count: number; // 1..48
  perPage: 1 | 2 | 4 | 6;
  largePrint?: boolean; // 42pt digits + 2-up large answers
  includeAnswers?: boolean;
  includeOfflineHints?: boolean; // KrazyDad-inspired offline step-order hints
  includeQrHints?: boolean;
  threeHolePunch?: boolean;
  scaleCheckBar?: boolean;
  nameDateHeader?: boolean;
  seed?: number;
}

export async function generatePaperSudokuPdf(opts: PaperPrintableOptions): Promise<{
  bytes: Uint8Array;
  pageCount: number;
  filename: string;
}> {
  const { width: pageW, height: pageH } = PAPER_SIZES[opts.paper];
  const count = Math.max(1, Math.min(60, Math.floor(opts.count)));
  const puzzles = pickPuzzles(opts.difficulty, count, opts.seed ?? 77);
  const perPage = opts.largePrint ? 1 : opts.perPage;

  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(winAnsiSafe(`${opts.largePrint ? 'Large Print ' : ''}Printable Sudoku - ${opts.difficulty} (${count} Puzzles)`));
  pdfDoc.setAuthor(SITE.name);
  setActualSizeViewerPrefs(pdfDoc);
  const fonts = await loadStandardFonts(pdfDoc);

  const ink = rgb(0.08, 0.08, 0.08);
  const muted = rgb(0.42, 0.42, 0.42);
  const leftMargin = (opts.threeHolePunch ? 24 : 14) * MM_TO_PT;
  const rightMargin = 14 * MM_TO_PT;
  const topMargin = 14 * MM_TO_PT;
  const bottomMargin = 14 * MM_TO_PT;
  const contentW = pageW - leftMargin - rightMargin;

  const drawHeader = (page: ReturnType<PDFDocument['addPage']>, title: string, pageLabel: string) => {
    const safeTitle = winAnsiSafe(title);
    const safePage = winAnsiSafe(pageLabel);
    const hy = pageH - topMargin - 12;
    page.drawText(safeTitle, { x: leftMargin, y: hy, size: opts.largePrint ? 16 : 13, font: fonts.serifBold, color: ink });
    const pw = fonts.regular.widthOfTextAtSize(safePage, 8.5);
    page.drawText(safePage, { x: pageW - rightMargin - pw, y: hy + 2, size: 8.5, font: fonts.regular, color: muted });
    if (opts.nameDateHeader) {
      page.drawText('Name: __________________________    Date: ______________    Time: ________', {
        x: leftMargin,
        y: hy - 18,
        size: 9,
        font: fonts.regular,
        color: muted,
      });
    }
    if (opts.threeHolePunch) {
      const hx = 10 * MM_TO_PT;
      for (const ratio of [0.15, 0.5, 0.85]) {
        page.drawCircle({ x: hx, y: pageH * ratio, size: 3.5, borderColor: rgb(0.75, 0.75, 0.75), borderWidth: 0.6 });
      }
    }
  };

  const drawFooter = (page: ReturnType<PDFDocument['addPage']>) => {
    if (opts.scaleCheckBar) {
      drawScaleCheckBar(page, leftMargin, bottomMargin - 2, fonts.regular);
    } else {
      page.drawText(`${SITE.name} (${SITE.domain}) · 100% Free Printable Sudoku · Unique-solution & pure-logic verified`, {
        x: leftMargin,
        y: bottomMargin - 2,
        size: 7.5,
        font: fonts.regular,
        color: muted,
      });
    }
  };

  const puzzlePagesCount = Math.ceil(count / perPage);
  for (let pg = 0; pg < puzzlePagesCount; pg++) {
    if (pg > 0 && pg % 10 === 0) await yieldToMain();
    const page = pdfDoc.addPage([pageW, pageH]);
    const start = pg * perPage;
    const end = Math.min(count, start + perPage);

    drawHeader(
      page,
      opts.largePrint ? `Large Print Sudoku — ${opts.difficulty}` : `Printable Sudoku — ${opts.difficulty}`,
      `Page ${pg + 1} of ${puzzlePagesCount}`
    );
    drawFooter(page);

    const areaTop = pageH - topMargin - (opts.nameDateHeader ? 46 : 28);
    const areaBottom = bottomMargin + 14;
    const areaH = areaTop - areaBottom;

    const cols = perPage === 1 ? 1 : perPage === 2 ? 1 : 2;
    const rows = perPage === 1 ? 1 : perPage === 2 ? 2 : perPage === 4 ? 2 : 3;
    const gapX = 14 * MM_TO_PT;
    const gapY = 12 * MM_TO_PT;
    const slotW = (contentW - gapX * (cols - 1)) / cols;
    const slotH = (areaH - gapY * (rows - 1)) / rows;

    const labelH = opts.largePrint ? 24 : 15;
    const qrExtra = opts.includeQrHints ? (opts.largePrint ? 36 : 24) : 0;
    const gridPt = Math.min(slotW, slotH - labelH - qrExtra - 4);

    for (let i = start; i < end; i++) {
      const local = i - start;
      const col = local % cols;
      const row = Math.floor(local / cols);
      const cellLeft = leftMargin + col * (slotW + gapX);
      const cellBottom = areaTop - (row + 1) * slotH - row * gapY;
      const gx = cellLeft + (slotW - gridPt) / 2;
      const gy = cellBottom + qrExtra + (slotH - labelH - qrExtra - gridPt) / 2;
      const p = puzzles[i];

      const caption = `#${i + 1} · ${p.tier} (${p.hardest})`;
      page.drawText(caption, {
        x: gx,
        y: gy + gridPt + 6,
        size: opts.largePrint ? 13 : 9.5,
        font: fonts.bold,
        color: ink,
      });

      drawSudokuGrid(page, {
        x: gx,
        y: gy,
        gridSizePt: gridPt,
        dimension: 9,
        puzzle: p.puzzle,
        fonts,
        fontSizeScale: opts.largePrint ? 0.68 : 0.58,
      });

      if (opts.includeQrHints) {
        const qSize = opts.largePrint ? 30 : 20;
        const qr = buildQrMatrix(`${SITE.domain}/solver?p=${p.puzzle}`);
        drawVectorQr(page, qr, gx, gy - qSize - 4, qSize);
        page.drawText(`Scan for spoiler-free hint · ID ${p.id}`, {
          x: gx + qSize + 6,
          y: gy - qSize / 2 - 5,
          size: opts.largePrint ? 9 : 7,
          font: fonts.regular,
          color: muted,
        });
      }
    }
  }

  // Optional Offline Step-Order Hint Pages (placed BEFORE answers so solvers never peek!)
  if (opts.includeOfflineHints) {
    const hintsPerPage = 4;
    const hintPages = Math.ceil(count / hintsPerPage);
    for (let hp = 0; hp < hintPages; hp++) {
      const page = pdfDoc.addPage([pageW, pageH]);
      const start = hp * hintsPerPage;
      const end = Math.min(count, start + hintsPerPage);
      drawHeader(page, 'Offline Step-Order Hints (No Digit Spoilers)', `Puzzles ${start + 1}-${end}`);
      drawFooter(page);

      const areaTop = pageH - topMargin - 30;
      const areaBottom = bottomMargin + 14;
      const areaH = areaTop - areaBottom;
      const gapX = 16 * MM_TO_PT;
      const gapY = 12 * MM_TO_PT;
      const slotW = (contentW - gapX) / 2;
      const slotH = (areaH - gapY) / 2;
      const gridPt = Math.min(slotW, slotH - 18);

      for (let i = start; i < end; i++) {
        const local = i - start;
        const col = local % 2;
        const row = Math.floor(local / 2);
        const gx = leftMargin + col * (slotW + gapX) + (slotW - gridPt) / 2;
        const gy = areaTop - (row + 1) * slotH - row * gapY + (slotH - 16 - gridPt) / 2;
        const p = puzzles[i];
        const stepOrder = computeStepOrderMap(p.puzzle);

        page.drawText(winAnsiSafe(`Hint Order #${i + 1} (${p.tier} · Follow 1 -> 25)`), {
          x: gx,
          y: gy + gridPt + 5,
          size: 8.5,
          font: fonts.bold,
          color: ink,
        });
        drawStepOrderHintGrid(page, {
          x: gx,
          y: gy,
          gridSizePt: gridPt,
          puzzle: p.puzzle,
          stepOrder,
          fonts,
          maxShown: 25,
        });
      }
    }
  }

  // Answer pages: Large Print gets TRUE Large-Print 2-up answers (not tiny 9-up ants!)
  if (opts.includeAnswers !== false) {
    const ansPerPage = opts.largePrint ? 2 : 6;
    const ansPages = Math.ceil(count / ansPerPage);
    const cols = opts.largePrint ? 1 : 2;
    const rows = opts.largePrint ? 2 : 3;

    for (let ap = 0; ap < ansPages; ap++) {
      const page = pdfDoc.addPage([pageW, pageH]);
      const start = ap * ansPerPage;
      const end = Math.min(count, start + ansPerPage);
      drawHeader(
        page,
        opts.largePrint ? 'Large Print Answer Keys' : 'Answer Keys',
        `Solutions ${start + 1}–${end}`
      );
      drawFooter(page);

      const areaTop = pageH - topMargin - 30;
      const areaBottom = bottomMargin + 14;
      const areaH = areaTop - areaBottom;
      const gapX = 16 * MM_TO_PT;
      const gapY = 12 * MM_TO_PT;
      const slotW = (contentW - gapX * (cols - 1)) / cols;
      const slotH = (areaH - gapY * (rows - 1)) / rows;
      const gridPt = Math.min(slotW, slotH - 18);

      for (let i = start; i < end; i++) {
        const local = i - start;
        const col = local % cols;
        const row = Math.floor(local / cols);
        const gx = leftMargin + col * (slotW + gapX) + (slotW - gridPt) / 2;
        const gy = areaTop - (row + 1) * slotH - row * gapY + (slotH - 16 - gridPt) / 2;
        const p = puzzles[i];

        page.drawText(`Answer #${i + 1} (${p.tier} · Bold = Givens)`, {
          x: gx,
          y: gy + gridPt + 5,
          size: opts.largePrint ? 11.5 : 8.5,
          font: fonts.bold,
          color: ink,
        });
        drawSudokuGrid(page, {
          x: gx,
          y: gy,
          gridSizePt: gridPt,
          dimension: 9,
          puzzle: p.puzzle,
          solution: p.solution,
          fonts,
          fontSizeScale: opts.largePrint ? 0.64 : 0.56,
        });
      }
    }
  }

  const bytes = await pdfDoc.save({ useObjectStreams: true });
  const modeTag = opts.largePrint ? 'large-print' : `${perPage}-per-page`;
  return {
    bytes,
    pageCount: pdfDoc.getPageCount(),
    filename: `mmgrid-sudoku-${opts.difficulty.toLowerCase()}-${modeTag}-${opts.paper}.pdf`,
  };
}

/**
 * Anti-cheat Teacher Classroom Pack:
 * Generates 1–30 unique student sheets (each with its own puzzle & Sheet #01..#30 header)
 * plus a single compact Master Teacher Answer Key page at the end.
 */
export interface TeacherPackOptions {
  paper: PaperFormat;
  gridSize: 4 | 6 | 9;
  difficulty: DifficultyTier;
  studentCount: number; // 1..30
  puzzlesPerStudent: 1 | 2 | 4;
  mode?: 'unique' | 'identical'; // Anti-cheat unique sheets vs. same-puzzle classroom race
  halfSheetCutLine?: boolean; // 2 half-sheets separated by dashed cut line (saves 50% paper!)
  classroomTitle?: string;
  useShapesFor4x4?: boolean;
  seed?: number;
}

export async function generateTeacherClassPackPdf(opts: TeacherPackOptions): Promise<{
  bytes: Uint8Array;
  pageCount: number;
  filename: string;
}> {
  const { width: pageW, height: pageH } = PAPER_SIZES[opts.paper];
  const studentCount = Math.max(1, Math.min(30, Math.floor(opts.studentCount)));
  const isIdentical = opts.mode === 'identical';
  const useHalfCut = Boolean(opts.halfSheetCutLine);
  // In half-sheet cut mode, each student half-sheet carries 1 crisp puzzle (2 students per physical page = 50% paper saved).
  const per = useHalfCut ? 1 : opts.puzzlesPerStudent;
  const totalNeeded = isIdentical ? per : studentCount * per;
  const rawPool: BankPuzzle[] =
    opts.gridSize === 9
      ? pickPuzzles(opts.difficulty, totalNeeded, opts.seed ?? 303)
      : pickKidsPuzzles(opts.gridSize, totalNeeded, opts.seed ?? 303);

  const allPuzzles: BankPuzzle[] = isIdentical
    ? Array.from({ length: studentCount * per }, (_, idx) => rawPool[idx % per])
    : rawPool;

  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(
    winAnsiSafe(
      `Classroom Sudoku Pack (${studentCount} ${isIdentical ? 'Identical Race' : 'Unique Anti-Cheat'} Sheets)`
    )
  );
  pdfDoc.setAuthor(SITE.name);
  setActualSizeViewerPrefs(pdfDoc);
  const fonts = await loadStandardFonts(pdfDoc);

  const ink = rgb(0.08, 0.08, 0.08);
  const muted = rgb(0.4, 0.4, 0.4);
  const margin = 14 * MM_TO_PT;
  const contentW = pageW - margin * 2;
  const classTitle = winAnsiSafe(opts.classroomTitle?.trim() || `${opts.gridSize}x${opts.gridSize} Logic Warm-Up`);
  const ruleText =
    opts.gridSize === 4
      ? opts.useShapesFor4x4
        ? 'Rule: Draw Circle, Square, Triangle, and Diamond once in every row, column, and 2x2 box.'
        : 'Rule: Fill 1-4 once in every row, column, and 2x2 box. No math needed!'
      : opts.gridSize === 6
        ? 'Rule: Fill 1-6 once in every row, column, and outlined 2x3 rectangular box.'
        : 'Rule: Fill 1-9 once in every row, column, and 3x3 box. One unique logical solution.';

  if (useHalfCut) {
    // 2 independent half-sheets per page with a dashed scissor cut line down the middle!
    const physicalSheets = Math.ceil(studentCount / 2);
    for (let pg = 0; pg < physicalSheets; pg++) {
      if (pg > 0 && pg % 8 === 0) await yieldToMain();
      const page = pdfDoc.addPage([pageW, pageH]);
      const midY = pageH / 2;

      // Dashed cut line across center
      for (let dx = margin; dx < pageW - margin; dx += 10) {
        page.drawLine({
          start: { x: dx, y: midY },
          end: { x: Math.min(dx + 5, pageW - margin), y: midY },
          thickness: 0.8,
          color: rgb(0.55, 0.55, 0.55),
        });
      }
      page.drawText('CUT ALONG DASHED LINE (HALF-SHEET SAVES 50% PAPER)', {
        x: margin,
        y: midY + 3,
        size: 6.5,
        font: fonts.regular,
        color: muted,
      });

      for (let half = 0; half < 2; half++) {
        const studentIdx = pg * 2 + half;
        if (studentIdx >= studentCount) break;
        const p = allPuzzles[studentIdx];
        const sheetCode = isIdentical ? 'Class Race Copy' : `Half-Sheet #${String(studentIdx + 1).padStart(2, '0')}`;
        const topY = half === 0 ? pageH - margin : midY - 12;
        const botY = half === 0 ? midY + 14 : margin;

        page.drawText(classTitle, { x: margin, y: topY - 12, size: 13, font: fonts.serifBold, color: ink });
        const cw = fonts.bold.widthOfTextAtSize(sheetCode, 9.5);
        page.drawText(sheetCode, { x: pageW - margin - cw, y: topY - 11, size: 9.5, font: fonts.bold, color: ink });
        page.drawText('Name: ________________________   Date: ___________', {
          x: margin,
          y: topY - 28,
          size: 8.8,
          font: fonts.regular,
          color: muted,
        });
        page.drawText(ruleText, { x: margin, y: topY - 41, size: 8, font: fonts.regular, color: ink });

        const availH = topY - 50 - botY;
        const gridPt = Math.min(contentW * 0.62, availH);
        const gx = margin + (contentW - gridPt) / 2;
        const gy = botY + (availH - gridPt) / 2;
        drawSudokuGrid(page, {
          x: gx,
          y: gy,
          gridSizePt: gridPt,
          dimension: opts.gridSize,
          puzzle: p.puzzle,
          fonts,
          useShapesFor4x4: opts.useShapesFor4x4 && opts.gridSize === 4,
        });
      }
    }
  } else {
    for (let s = 0; s < studentCount; s++) {
      if (s > 0 && s % 10 === 0) await yieldToMain();
      const page = pdfDoc.addPage([pageW, pageH]);
      const sheetCode = isIdentical ? 'Class Race Copy' : `Sheet #${String(s + 1).padStart(2, '0')}`;

      page.drawText(classTitle, { x: margin, y: pageH - margin - 14, size: 15, font: fonts.serifBold, color: ink });
      const cw = fonts.bold.widthOfTextAtSize(sheetCode, 11);
      page.drawText(sheetCode, { x: pageW - margin - cw, y: pageH - margin - 12, size: 11, font: fonts.bold, color: ink });

      page.drawText('Name: ____________________________   Class / Period: ____________   Date: ___________', {
        x: margin,
        y: pageH - margin - 36,
        size: 9.5,
        font: fonts.regular,
        color: muted,
      });

      page.drawText(ruleText, { x: margin, y: pageH - margin - 52, size: 8.8, font: fonts.regular, color: ink });

      const areaTop = pageH - margin - 68;
      const areaBottom = margin + 16;
      const areaH = areaTop - areaBottom;
      const cols = per === 4 ? 2 : 1;
      const rows = per === 1 ? 1 : 2;
      const gap = 14 * MM_TO_PT;
      const slotW = (contentW - gap * (cols - 1)) / cols;
      const slotH = (areaH - gap * (rows - 1)) / rows;
      const gridPt = Math.min(slotW, slotH - 18);

      for (let k = 0; k < per; k++) {
        const p = allPuzzles[s * per + k];
        const col = k % cols;
        const row = Math.floor(k / cols);
        const gx = margin + col * (slotW + gap) + (slotW - gridPt) / 2;
        const gy = areaTop - (row + 1) * slotH - row * gap + (slotH - 16 - gridPt) / 2;

        page.drawText(`Puzzle ${String.fromCharCode(65 + k)} (${sheetCode})`, {
          x: gx,
          y: gy + gridPt + 5,
          size: 9.5,
          font: fonts.bold,
          color: ink,
        });

        drawSudokuGrid(page, {
          x: gx,
          y: gy,
          gridSizePt: gridPt,
          dimension: opts.gridSize,
          puzzle: p.puzzle,
          fonts,
          useShapesFor4x4: opts.useShapesFor4x4 && opts.gridSize === 4,
        });
      }

      page.drawText(
        `${isIdentical ? 'Class Race Pack' : 'Unique Anti-Cheat Class Pack'} · Free at ${SITE.domain}`,
        { x: margin, y: margin - 2, size: 7.5, font: fonts.regular, color: muted }
      );
    }
  }

  // Master Teacher Answer Key Pages (for identical race mode, only need 1 copy of the answers!)
  const answerSet = isIdentical ? rawPool : allPuzzles;
  const perKeyPage = 9;
  const keyPages = Math.ceil(answerSet.length / perKeyPage);
  for (let kp = 0; kp < keyPages; kp++) {
    const page = pdfDoc.addPage([pageW, pageH]);
    const start = kp * perKeyPage;
    const end = Math.min(answerSet.length, start + perKeyPage);
    page.drawText(`TEACHER MASTER ANSWER KEY - ${classTitle}`, {
      x: margin,
      y: pageH - margin - 14,
      size: 13,
      font: fonts.serifBold,
      color: ink,
    });

    const areaTop = pageH - margin - 32;
    const areaBottom = margin + 12;
    const areaH = areaTop - areaBottom;
    const gap = 10 * MM_TO_PT;
    const slotW = (contentW - gap * 2) / 3;
    const slotH = (areaH - gap * 2) / 3;
    const gridPt = Math.min(slotW, slotH - 14);

    for (let i = start; i < end; i++) {
      const local = i - start;
      const col = local % 3;
      const row = Math.floor(local / 3);
      const label = isIdentical
        ? `Race Puzzle ${String.fromCharCode(65 + i)}`
        : useHalfCut
          ? `Half-Sheet #${String(i + 1).padStart(2, '0')}`
          : `Sheet #${String(Math.floor(i / per) + 1).padStart(2, '0')} · ${String.fromCharCode(65 + (i % per))}`;
      const gx = margin + col * (slotW + gap) + (slotW - gridPt) / 2;
      const gy = areaTop - (row + 1) * slotH - row * gap + (slotH - 12 - gridPt) / 2;
      const p = answerSet[i];

      page.drawText(label, { x: gx, y: gy + gridPt + 4, size: 8, font: fonts.bold, color: ink });
      drawSudokuGrid(page, {
        x: gx,
        y: gy,
        gridSizePt: gridPt,
        dimension: opts.gridSize,
        puzzle: p.puzzle,
        solution: p.solution,
        fonts,
        fontSizeScale: 0.56,
        useShapesFor4x4: opts.useShapesFor4x4 && opts.gridSize === 4,
      });
    }
  }

  const bytes = await pdfDoc.save({ useObjectStreams: true });
  const modeTag = useHalfCut ? 'half-sheet-cut' : isIdentical ? 'class-race' : 'unique-sheets';
  return {
    bytes,
    pageCount: pdfDoc.getPageCount(),
    filename: `mmgrid-teacher-sudoku-${opts.gridSize}x${opts.gridSize}-${studentCount}-${modeTag}.pdf`,
  };
}

/**
 * Exact-Scale Blank Sudoku Grid PDF Generator:
 * Supports 4x4, 6x6, 9x9, 16x16, and 5-grid Samurai layout, with optional
 * faint 1–9 corner pencil-mark micro-guides, Name/Date header, 3-hole punch, and 50 mm scale bar.
 */
export interface BlankGridOptions {
  paper: PaperFormat;
  variant: '9x9' | '6x6' | '4x4' | '16x16' | 'samurai';
  perPage: 1 | 2 | 4;
  pencilMarkGuides?: boolean;
  nameDateHeader?: boolean;
  threeHolePunch?: boolean;
  scaleCheckBar?: boolean;
}

export async function generateBlankSudokuGridPdf(opts: BlankGridOptions): Promise<{
  bytes: Uint8Array;
  filename: string;
}> {
  const { width: pageW, height: pageH } = PAPER_SIZES[opts.paper];
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(winAnsiSafe(`Blank ${opts.variant.toUpperCase()} Sudoku Grid - Exact Scale PDF`));
  pdfDoc.setAuthor(SITE.name);
  setActualSizeViewerPrefs(pdfDoc);
  const fonts = await loadStandardFonts(pdfDoc);
  const page = pdfDoc.addPage([pageW, pageH]);

  const ink = rgb(0.08, 0.08, 0.08);
  const muted = rgb(0.42, 0.42, 0.42);
  const leftM = (opts.threeHolePunch ? 24 : 15) * MM_TO_PT;
  const rightM = 15 * MM_TO_PT;
  const topM = 15 * MM_TO_PT;
  const bottomM = 15 * MM_TO_PT;
  const contentW = pageW - leftM - rightM;

  const heading = winAnsiSafe(
    opts.variant === 'samurai'
      ? 'Blank Samurai Sudoku Grid (5 Overlapping 9x9 Boards)'
      : `Blank ${opts.variant} Sudoku Grid Template`
  );
  page.drawText(heading, { x: leftM, y: pageH - topM - 14, size: 14, font: fonts.serifBold, color: ink });

  if (opts.nameDateHeader) {
    page.drawText('Title / Source: ______________________________   Date: ______________', {
      x: leftM,
      y: pageH - topM - 34,
      size: 9,
      font: fonts.regular,
      color: muted,
    });
  }

  if (opts.threeHolePunch) {
    const hx = 10 * MM_TO_PT;
    for (const ratio of [0.15, 0.5, 0.85]) {
      page.drawCircle({ x: hx, y: pageH * ratio, size: 3.5, borderColor: rgb(0.75, 0.75, 0.75), borderWidth: 0.6 });
    }
  }

  const areaTop = pageH - topM - (opts.nameDateHeader ? 48 : 30);
  const areaBottom = bottomM + 16;
  const areaH = areaTop - areaBottom;

  if (opts.variant === 'samurai') {
    // 21x21 cell bounding box for 5 overlapping 9x9 grids
    const cell = Math.min(contentW, areaH) / 21;
    const totalW = cell * 21;
    const ox = leftM + (contentW - totalW) / 2;
    const oy = areaBottom + (areaH - totalW) / 2;
    const subPt = cell * 9;
    // Four outer boards then center board
    const offsets: Array<[number, number]> = [
      [0, 12],
      [12, 12],
      [0, 0],
      [12, 0],
      [6, 6],
    ];
    for (const [cx, cy] of offsets) {
      drawSudokuGrid(page, {
        x: ox + cx * cell,
        y: oy + cy * cell,
        gridSizePt: subPt,
        dimension: 9,
        fonts,
        pencilMarkGuides: opts.pencilMarkGuides,
      });
    }
  } else {
    const dim = opts.variant === '4x4' ? 4 : opts.variant === '6x6' ? 6 : opts.variant === '16x16' ? 16 : 9;
    const per = opts.variant === '16x16' ? 1 : opts.perPage;
    const cols = per === 4 ? 2 : 1;
    const rows = per === 1 ? 1 : 2;
    const gap = 14 * MM_TO_PT;
    const slotW = (contentW - gap * (cols - 1)) / cols;
    const slotH = (areaH - gap * (rows - 1)) / rows;
    const gridPt = Math.min(slotW, slotH);

    for (let i = 0; i < per; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const gx = leftM + col * (slotW + gap) + (slotW - gridPt) / 2;
      const gy = areaTop - (row + 1) * slotH - row * gap + (slotH - gridPt) / 2;
      drawSudokuGrid(page, {
        x: gx,
        y: gy,
        gridSizePt: gridPt,
        dimension: dim,
        fonts,
        pencilMarkGuides: opts.pencilMarkGuides && dim === 9,
      });
    }
  }

  if (opts.scaleCheckBar !== false) {
    drawScaleCheckBar(page, leftM, bottomM - 2, fonts.regular);
  }

  const bytes = await pdfDoc.save({ useObjectStreams: true });
  return {
    bytes,
    filename: `mmgrid-blank-sudoku-${opts.variant}-${opts.paper}.pdf`,
  };
}

/**
 * Generates a crisp 2-page PDF of Today's Curated Daily Trio (Page 1: Easy + Medium + Hard/Weekend Expert;
 * Page 2: Matching Answer Keys with Bold Givens vs. Gray Solution).
 */
export interface DailyTrioItem {
  label: string;
  id: string;
  tier: string;
  clues: number;
  hardest: string;
  flowLabel: string;
  puzzle: string;
  solution: string;
}

export async function generateDailyTrioPdf(opts: {
  dateLabel: string;
  dateIso: string;
  paper?: PaperFormat;
  items: DailyTrioItem[];
}): Promise<{ bytes: Uint8Array; filename: string; pageCount: number }> {
  const paper = opts.paper ?? 'letter';
  const { width: pageW, height: pageH } = PAPER_SIZES[paper];
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(winAnsiSafe(`MMGrid Sudoku Daily Edition - ${opts.dateLabel}`));
  pdfDoc.setAuthor(SITE.name);
  setActualSizeViewerPrefs(pdfDoc);
  const fonts = await loadStandardFonts(pdfDoc);

  const ink = rgb(0.08, 0.08, 0.08);
  const muted = rgb(0.42, 0.42, 0.42);
  const margin = 14 * MM_TO_PT;
  const contentW = pageW - margin * 2;

  // Page 1: Curated Daily Trio (2 top + 1 wide featured bottom)
  const p1 = pdfDoc.addPage([pageW, pageH]);
  p1.drawText(winAnsiSafe(`MMGrid Curated Daily Sudoku - ${opts.dateLabel}`), {
    x: margin,
    y: pageH - margin - 14,
    size: 14,
    font: fonts.serifBold,
    color: ink,
  });
  p1.drawText(winAnsiSafe('180-deg symmetric · Unique-solution verified · Pure human logic'), {
    x: margin,
    y: pageH - margin - 29,
    size: 8.2,
    font: fonts.regular,
    color: muted,
  });

  const areaTop = pageH - margin - 44;
  const areaBot = margin + 18;
  const areaH = areaTop - areaBot;
  const gap = 12 * MM_TO_PT;
  const halfW = (contentW - gap) / 2;
  const topRowH = (areaH - gap) * 0.46;
  const botRowH = (areaH - gap) * 0.54;

  const layouts = [
    { x: margin, y: areaTop - topRowH, w: halfW, h: topRowH },
    { x: margin + halfW + gap, y: areaTop - topRowH, w: halfW, h: topRowH },
    { x: margin, y: areaBot, w: contentW, h: botRowH },
  ];

  for (let i = 0; i < Math.min(3, opts.items.length); i++) {
    const item = opts.items[i];
    const box = layouts[i];
    const gridPt = Math.min(box.w - 4, box.h - 26);
    const gx = box.x + (box.w - gridPt) / 2;
    const gy = box.y + (box.h - 22 - gridPt) / 2;

    p1.drawText(winAnsiSafe(`${item.label} (${item.id} · ${item.clues} givens · ${item.flowLabel})`), {
      x: gx,
      y: gy + gridPt + 6,
      size: i === 2 ? 9.5 : 8.2,
      font: fonts.bold,
      color: ink,
    });
    drawSudokuGrid(p1, {
      x: gx,
      y: gy,
      gridSizePt: gridPt,
      dimension: 9,
      puzzle: item.puzzle,
      fonts,
      fontSizeScale: 0.6,
    });

    // Small spoiler-free QR hint on the featured 3rd puzzle
    if (i === 2 && box.w - gridPt > 80) {
      const qrSize = 44;
      const qr = buildQrMatrix(`${SITE.domain}/solver?p=${item.puzzle}`);
      const qx = gx + gridPt + 14;
      const qy = gy;
      drawVectorQr(p1, qr, qx, qy, qrSize, ink);
      p1.drawText('3-Level Hint', { x: qx, y: qy + qrSize + 4, size: 7, font: fonts.bold, color: muted });
    }
  }
  drawScaleCheckBar(p1, margin, margin - 2, fonts.regular);

  // Page 2: Matching Answer Keys
  const p2 = pdfDoc.addPage([pageW, pageH]);
  p2.drawText(winAnsiSafe(`Daily Edition Answer Keys - ${opts.dateLabel}`), {
    x: margin,
    y: pageH - margin - 14,
    size: 13.5,
    font: fonts.serifBold,
    color: ink,
  });
  p2.drawText('Bold = starting givens · Gray = logical solution · Zero guessing required', {
    x: margin,
    y: pageH - margin - 29,
    size: 8.2,
    font: fonts.regular,
    color: muted,
  });

  const aCols = 2;
  const aRows = 2;
  const slotW = (contentW - gap) / aCols;
  const slotH = (areaH - gap) / aRows;
  const aGrid = Math.min(slotW, slotH - 18);

  for (let i = 0; i < Math.min(3, opts.items.length); i++) {
    const item = opts.items[i];
    const col = i % 2;
    const row = Math.floor(i / 2);
    const gx = margin + col * (slotW + gap) + (slotW - aGrid) / 2;
    const gy = areaTop - (row + 1) * slotH - row * gap + (slotH - 16 - aGrid) / 2;

    p2.drawText(winAnsiSafe(`${item.label} Answer (${item.id} · Hardest: ${item.hardest})`), {
      x: gx,
      y: gy + aGrid + 5,
      size: 8.5,
      font: fonts.bold,
      color: ink,
    });
    drawSudokuGrid(p2, {
      x: gx,
      y: gy,
      gridSizePt: aGrid,
      dimension: 9,
      puzzle: item.puzzle,
      solution: item.solution,
      fonts,
      fontSizeScale: 0.58,
    });
  }

  const bytes = await pdfDoc.save({ useObjectStreams: true });
  return {
    bytes,
    pageCount: pdfDoc.getPageCount(),
    filename: `mmgrid-daily-sudoku-${opts.dateIso}.pdf`,
  };
}
