import { PDFDocument, rgb } from 'pdf-lib';
import { EINK_DEVICES, SITE, type EinkDeviceSpec } from '../config/site';
import { pickPuzzles, type BankPuzzle } from '../engine/bank';
import { computeStepOrderMap, type DifficultyTier } from '../engine/humanSolver';
import { buildQrMatrix } from '../engine/qr';
import {
  addInternalLink,
  addPdfOutlines,
  drawStepOrderHintGrid,
  drawSudokuGrid,
  drawVectorQr,
  loadStandardFonts,
  MM_TO_PT,
  type PdfOutlineEntry,
  setActualSizeViewerPrefs,
  winAnsiSafe,
  yieldToMain,
} from './primitives';

export interface EinkBookOptions {
  deviceId: string;
  handedness: 'right' | 'left';
  difficulty: DifficultyTier | 'Mixed';
  count: number; // 4..200
  title?: string;
  ownerName?: string;
  includeQrHints?: boolean;
  includeOfflineHints?: boolean; // KrazyDad-inspired offline step-order hint grids
  softLines?: boolean;
  seed?: number;
}

export interface EinkBuildResult {
  bytes: Uint8Array;
  pageCount: number;
  linkCount: number;
  outlineCount: number;
  filename: string;
  puzzles: BankPuzzle[];
}

export async function generateEinkSudokuBook(opts: EinkBookOptions): Promise<EinkBuildResult> {
  const device: EinkDeviceSpec =
    EINK_DEVICES.find((d) => d.id === opts.deviceId) ?? EINK_DEVICES[0];

  const count = Math.max(4, Math.min(200, Math.floor(opts.count)));
  const puzzles = pickPuzzles(opts.difficulty, count, opts.seed ?? 2026);
  const withOfflineHints = opts.includeOfflineHints !== false;

  const pageW = device.widthMm * MM_TO_PT;
  const pageH = device.heightMm * MM_TO_PT;
  const toolbarMargin = device.toolbarSafeMm * MM_TO_PT;
  const sideMargin = 8.5 * MM_TO_PT;

  const leftX = opts.handedness === 'right' ? toolbarMargin : sideMargin;
  const rightX = opts.handedness === 'right' ? pageW - sideMargin : pageW - toolbarMargin;
  const contentW = rightX - leftX;

  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(winAnsiSafe(`${opts.title || 'Hyperlinked Sudoku Notebook'} - ${device.name}`));
  pdfDoc.setAuthor(SITE.name);
  pdfDoc.setSubject(winAnsiSafe(`Free hyperlinked E-Ink Sudoku PDF for ${device.name}`));
  pdfDoc.setCreator(`${SITE.name} Vector E-Ink Engine`);
  setActualSizeViewerPrefs(pdfDoc);

  const fonts = await loadStandardFonts(pdfDoc);

  const ink = rgb(0.08, 0.08, 0.08);
  const muted = rgb(0.42, 0.42, 0.42);
  const faintBorder = rgb(0.75, 0.75, 0.75);
  const tabFill = rgb(0.95, 0.95, 0.94);
  const accent = device.colorCapable ? rgb(0.11, 0.31, 0.72) : rgb(0.12, 0.12, 0.12);

  let linkCount = 0;
  const addLink = (
    src: ReturnType<PDFDocument['addPage']>,
    dst: ReturnType<PDFDocument['addPage']>,
    r: [number, number, number, number]
  ) => {
    addInternalLink(pdfDoc, src, dst, r);
    linkCount++;
  };

  const perListPage = 20;
  const listPageCount = Math.ceil(count / perListPage);
  const perHintPage = 4;
  const hintPageCount = withOfflineHints ? Math.ceil(count / perHintPage) : 0;
  const perAnswerPage = 4;
  const answerPageCount = Math.ceil(count / perAnswerPage);

  const coverPage = pdfDoc.addPage([pageW, pageH]);
  const indexPage = pdfDoc.addPage([pageW, pageH]);
  const listPages = Array.from({ length: listPageCount }, () => pdfDoc.addPage([pageW, pageH]));
  const puzzlePages = Array.from({ length: count }, () => pdfDoc.addPage([pageW, pageH]));
  const hintPages = Array.from({ length: hintPageCount }, () => pdfDoc.addPage([pageW, pageH]));
  const answerPages = Array.from({ length: answerPageCount }, () => pdfDoc.addPage([pageW, pageH]));
  const guidePage = pdfDoc.addPage([pageW, pageH]);

  const drawNavButton = (
    page: ReturnType<PDFDocument['addPage']>,
    target: ReturnType<PDFDocument['addPage']>,
    label: string,
    x: number,
    y: number,
    w: number,
    h: number,
    primary = false
  ) => {
    const safeLabel = winAnsiSafe(label);
    page.drawRectangle({
      x,
      y,
      width: w,
      height: h,
      color: primary ? accent : tabFill,
      borderColor: primary ? accent : faintBorder,
      borderWidth: 0.8,
    });
    const sz = Math.min(9.2, h * 0.34, (w - 6) / Math.max(4, safeLabel.length * 0.56));
    const tw = fonts.bold.widthOfTextAtSize(safeLabel, sz);
    page.drawText(safeLabel, {
      x: x + (w - tw) / 2,
      y: y + (h - sz) / 2 + 1.5,
      size: sz,
      font: fonts.bold,
      color: primary ? rgb(1, 1, 1) : ink,
    });
    addLink(page, target, [x, y, x + w, y + h]);
  };

  // ---------------------------------------------------------------------------
  // PAGE 1: COVER
  // ---------------------------------------------------------------------------
  const bookTitle = winAnsiSafe((opts.title?.trim() || 'Sudoku Logic Folio').slice(0, 42));
  coverPage.drawRectangle({
    x: leftX,
    y: 14 * MM_TO_PT,
    width: contentW,
    height: pageH - 28 * MM_TO_PT,
    borderColor: ink,
    borderWidth: 1.4,
  });
  coverPage.drawRectangle({
    x: leftX + 4,
    y: 14 * MM_TO_PT + 4,
    width: contentW - 8,
    height: pageH - 28 * MM_TO_PT - 8,
    borderColor: faintBorder,
    borderWidth: 0.6,
  });

  coverPage.drawText(winAnsiSafe(`${SITE.name.toUpperCase()}  ·  HYPERLINKED E-INK EDITION`), {
    x: leftX + 18,
    y: pageH - 28 * MM_TO_PT,
    size: 8.2,
    font: fonts.bold,
    color: muted,
  });

  const titleSz = Math.min(26, contentW / 12.5);
  coverPage.drawText(bookTitle, {
    x: leftX + 18,
    y: pageH - 43 * MM_TO_PT,
    size: titleSz,
    font: fonts.serifBold,
    color: ink,
  });

  coverPage.drawText(winAnsiSafe(`${count} Pure-Logic Puzzles · ${opts.difficulty} · 180° Symmetric`), {
    x: leftX + 18,
    y: pageH - 52 * MM_TO_PT,
    size: 10.2,
    font: fonts.regular,
    color: muted,
  });

  const decoSize = Math.min(contentW * 0.46, 56 * MM_TO_PT);
  drawSudokuGrid(coverPage, {
    x: leftX + (contentW - decoSize) / 2,
    y: pageH * 0.37,
    gridSizePt: decoSize,
    dimension: 9,
    puzzle: puzzles[0].puzzle,
    fonts,
    softLines: true,
    fontSizeScale: 0.56,
  });

  const btnH = 11.2 * MM_TO_PT;
  const btnW = contentW - 36;
  drawNavButton(coverPage, puzzlePages[0], 'Open Puzzle #1  >', leftX + 18, pageH * 0.22, btnW, btnH, true);
  drawNavButton(coverPage, indexPage, 'Contents & Checklist Index', leftX + 18, pageH * 0.22 - btnH - 9, btnW, btnH, false);

  const ownerLine = winAnsiSafe(
    opts.ownerName?.trim()
      ? `Prepared for ${opts.ownerName.trim()} · ${device.name} (${opts.handedness}-hand)`
      : `Sized for ${device.name} (${device.widthMm}x${device.heightMm} mm · ${opts.handedness}-hand)`
  );
  coverPage.drawText(ownerLine, {
    x: leftX + 18,
    y: 20 * MM_TO_PT,
    size: 7.8,
    font: fonts.regular,
    color: muted,
  });

  // ---------------------------------------------------------------------------
  // PAGE 2: MASTER INDEX
  // ---------------------------------------------------------------------------
  const topNavH = 10 * MM_TO_PT;
  const topNavY = pageH - 18 * MM_TO_PT;

  indexPage.drawText('Contents & Quick Jump', {
    x: leftX,
    y: pageH - 21 * MM_TO_PT,
    size: 19,
    font: fonts.serifBold,
    color: ink,
  });
  indexPage.drawText(
    winAnsiSafe(`${count} unique-solution puzzles · Links + PDF sidebar bookmarks included.`),
    { x: leftX, y: pageH - 28 * MM_TO_PT, size: 8.6, font: fonts.regular, color: muted }
  );

  let curY = pageH - 40 * MM_TO_PT;
  const rowH = 10.8 * MM_TO_PT;
  for (let lp = 0; lp < listPageCount; lp++) {
    const startNum = lp * perListPage + 1;
    const endNum = Math.min(count, (lp + 1) * perListPage);
    drawNavButton(
      indexPage,
      listPages[lp],
      `Checklist: Puzzles #${String(startNum).padStart(3, '0')} - #${String(endNum).padStart(3, '0')}`,
      leftX,
      curY - rowH,
      contentW,
      rowH,
      false
    );
    curY -= rowH + 6;
    if (curY < 68 * MM_TO_PT) break;
  }

  const bottomBlockY = withOfflineHints ? 47 * MM_TO_PT : 36 * MM_TO_PT;
  if (withOfflineHints && hintPages.length > 0) {
    drawNavButton(
      indexPage,
      hintPages[0],
      `Offline Step-Order Hints (${hintPageCount} pages, No Spoilers)`,
      leftX,
      bottomBlockY,
      contentW,
      rowH,
      false
    );
  }
  drawNavButton(
    indexPage,
    answerPages[0],
    `Answer Keys (${answerPageCount} pages)  >`,
    leftX,
    bottomBlockY - (withOfflineHints ? rowH + 7 : 0),
    contentW,
    rowH,
    true
  );
  const rowBottomY = bottomBlockY - (withOfflineHints ? (rowH + 7) * 2 : rowH + 7);
  drawNavButton(indexPage, guidePage, 'Rules & Tablet Tips', leftX, rowBottomY, (contentW - 7) / 2, rowH, false);
  drawNavButton(indexPage, coverPage, '< Cover', leftX + (contentW + 7) / 2, rowBottomY, (contentW - 7) / 2, rowH, false);

  // ---------------------------------------------------------------------------
  // CHECKLIST PAGES
  // ---------------------------------------------------------------------------
  for (let lp = 0; lp < listPageCount; lp++) {
    const page = listPages[lp];
    const startIdx = lp * perListPage;
    const endIdx = Math.min(count, startIdx + perListPage);

    const gap = 5;
    const nw = (contentW - gap * 2) / 3;
    drawNavButton(page, indexPage, 'Index', leftX, topNavY, nw, topNavH);
    drawNavButton(page, lp > 0 ? listPages[lp - 1] : indexPage, '< Prev List', leftX + nw + gap, topNavY, nw, topNavH);
    drawNavButton(
      page,
      lp < listPageCount - 1 ? listPages[lp + 1] : answerPages[0],
      lp < listPageCount - 1 ? 'Next List >' : 'Answers >',
      leftX + (nw + gap) * 2,
      topNavY,
      nw,
      topNavH
    );

    page.drawText(`Puzzle Checklist (#${startIdx + 1} - #${endIdx})`, {
      x: leftX,
      y: topNavY - 20,
      size: 13.5,
      font: fonts.serifBold,
      color: ink,
    });
    page.drawText('Tick left box when finished · Tap right side of row to jump straight to puzzle.', {
      x: leftX,
      y: topNavY - 31,
      size: 7.6,
      font: fonts.regular,
      color: muted,
    });

    const colGap = 10;
    const colW = (contentW - colGap) / 2;
    const listTop = topNavY - 42;
    const itemH = Math.min(11 * MM_TO_PT, (listTop - 16 * MM_TO_PT) / 10);

    for (let i = startIdx; i < endIdx; i++) {
      const local = i - startIdx;
      const col = local < 10 ? 0 : 1;
      const row = local % 10;
      const rx = leftX + col * (colW + colGap);
      const ry = listTop - (row + 1) * itemH;
      const p = puzzles[i];

      page.drawRectangle({
        x: rx,
        y: ry + 2,
        width: colW,
        height: itemH - 4,
        borderColor: faintBorder,
        borderWidth: 0.6,
        color: rgb(1, 1, 1),
      });

      const boxS = 9.5;
      page.drawRectangle({
        x: rx + 6,
        y: ry + (itemH - boxS) / 2,
        width: boxS,
        height: boxS,
        borderColor: ink,
        borderWidth: 0.85,
      });

      page.drawText(`#${String(i + 1).padStart(3, '0')}`, {
        x: rx + 20,
        y: ry + itemH * 0.37,
        size: 9,
        font: fonts.bold,
        color: ink,
      });
      page.drawText(winAnsiSafe(`${p.tier} · ${p.clues}c`), {
        x: rx + 48,
        y: ry + itemH * 0.38,
        size: 7.5,
        font: fonts.regular,
        color: muted,
      });

      addLink(page, puzzlePages[i], [rx + 18, ry + 2, rx + colW, ry + itemH - 2]);
    }
  }

  // ---------------------------------------------------------------------------
  // PUZZLE PAGES (1 full-page puzzle per page)
  // ---------------------------------------------------------------------------
  for (let i = 0; i < count; i++) {
    if (i > 0 && i % 15 === 0) await yieldToMain();

    const page = puzzlePages[i];
    const p = puzzles[i];
    const myListPage = listPages[Math.floor(i / perListPage)];
    const myHintPage = withOfflineHints ? hintPages[Math.floor(i / perHintPage)] : null;
    const myAnswerPage = answerPages[Math.floor(i / perAnswerPage)];

    const gap = 5;
    const bw = (contentW - gap * 3) / 4;
    drawNavButton(page, indexPage, 'Index', leftX, topNavY, bw, topNavH);
    drawNavButton(page, myListPage, 'Checklist', leftX + bw + gap, topNavY, bw, topNavH);
    drawNavButton(page, i > 0 ? puzzlePages[i - 1] : indexPage, '< Prev', leftX + (bw + gap) * 2, topNavY, bw, topNavH);
    drawNavButton(
      page,
      i < count - 1 ? puzzlePages[i + 1] : answerPages[0],
      i < count - 1 ? 'Next >' : 'Answers >',
      leftX + (bw + gap) * 3,
      topNavY,
      bw,
      topNavH
    );

    const headerY = topNavY - 18;
    page.drawText(winAnsiSafe(`Puzzle #${String(i + 1).padStart(3, '0')}  ·  ${p.tier}`), {
      x: leftX,
      y: headerY,
      size: 12.5,
      font: fonts.serifBold,
      color: ink,
    });
    const techLabel = winAnsiSafe(`Hardest: ${p.hardest} · ${p.clues} givens`);
    const techW = fonts.regular.widthOfTextAtSize(techLabel, 7.8);
    page.drawText(techLabel, {
      x: rightX - techW,
      y: headerY + 2,
      size: 7.8,
      font: fonts.regular,
      color: muted,
    });

    const bottomBarH = 11 * MM_TO_PT;
    const bottomBarY = 10 * MM_TO_PT;
    const availH = headerY - 10 - (bottomBarY + bottomBarH + 12);
    const gridPt = Math.min(contentW, availH);
    const gridX = leftX + (contentW - gridPt) / 2;
    const gridY = bottomBarY + bottomBarH + 8 + (availH - gridPt) / 2;

    drawSudokuGrid(page, {
      x: gridX,
      y: gridY,
      gridSizePt: gridPt,
      dimension: 9,
      puzzle: p.puzzle,
      fonts,
      softLines: opts.softLines,
      fontSizeScale: 0.56,
    });

    const qrEnabled = opts.includeQrHints !== false;
    if (qrEnabled) {
      const qrSize = 11 * MM_TO_PT;
      const matrix = buildQrMatrix(`${SITE.domain}/solver?p=${p.puzzle}`);
      drawVectorQr(page, matrix, leftX, bottomBarY, qrSize);
      page.drawText('QR Logic', { x: leftX + qrSize + 4, y: bottomBarY + qrSize - 10, size: 7.2, font: fonts.bold, color: ink });
      page.drawText('3-lvl hint', { x: leftX + qrSize + 4, y: bottomBarY + qrSize - 19, size: 6.8, font: fonts.regular, color: muted });
    } else {
      page.drawText(winAnsiSafe(`ID: ${p.id}`), { x: leftX, y: bottomBarY + 10, size: 7.4, font: fonts.regular, color: muted });
    }

    if (myHintPage) {
      const ansBtnW = Math.min(contentW * 0.31, 38 * MM_TO_PT);
      const hintBtnW = Math.min(contentW * 0.30, 36 * MM_TO_PT);
      drawNavButton(page, myHintPage, 'Hint Order', rightX - ansBtnW - hintBtnW - 5, bottomBarY, hintBtnW, bottomBarH, false);
      drawNavButton(page, myAnswerPage, 'Answer >', rightX - ansBtnW, bottomBarY, ansBtnW, bottomBarH, true);
    } else {
      const ansBtnW = Math.min(contentW * 0.44, 50 * MM_TO_PT);
      drawNavButton(page, myAnswerPage, 'Check Answer >', rightX - ansBtnW, bottomBarY, ansBtnW, bottomBarH, true);
    }
  }

  // ---------------------------------------------------------------------------
  // OFFLINE STEP-ORDER HINT PAGES (KrazyDad-inspired, 4 per page, zero digit spoilers!)
  // ---------------------------------------------------------------------------
  for (let hp = 0; hp < hintPageCount; hp++) {
    if (hp > 0 && hp % 5 === 0) await yieldToMain();
    const page = hintPages[hp];
    const startIdx = hp * perHintPage;
    const endIdx = Math.min(count, startIdx + perHintPage);

    const gap = 5;
    const nw = (contentW - gap * 2) / 3;
    drawNavButton(page, indexPage, 'Index', leftX, topNavY, nw, topNavH);
    drawNavButton(page, hp > 0 ? hintPages[hp - 1] : indexPage, '< Prev Hints', leftX + nw + gap, topNavY, nw, topNavH);
    drawNavButton(
      page,
      hp < hintPageCount - 1 ? hintPages[hp + 1] : answerPages[0],
      hp < hintPageCount - 1 ? 'Next Hints >' : 'Answers >',
      leftX + (nw + gap) * 2,
      topNavY,
      nw,
      topNavH
    );

    page.drawText(`Offline Step-Order Hints (#${startIdx + 1} - #${endIdx})`, {
      x: leftX,
      y: topNavY - 20,
      size: 12.5,
      font: fonts.serifBold,
      color: ink,
    });
    page.drawText('Numbers 1-25 show the logical order to solve empty squares (zero answer digits spoiled!).', {
      x: leftX,
      y: topNavY - 31,
      size: 7.4,
      font: fonts.regular,
      color: muted,
    });

    const gridAreaTop = topNavY - 40;
    const gridAreaBottom = 11 * MM_TO_PT;
    const slotW = (contentW - 12) / 2;
    const slotH = (gridAreaTop - gridAreaBottom - 14) / 2;
    const labelH = 17;
    const hintGridPt = Math.min(slotW, slotH - labelH - 4);

    for (let i = startIdx; i < endIdx; i++) {
      const local = i - startIdx;
      const col = local % 2;
      const row = Math.floor(local / 2);
      const sx = leftX + col * (slotW + 12) + (slotW - hintGridPt) / 2;
      const sy = gridAreaTop - (row + 1) * slotH - row * 10;
      const p = puzzles[i];
      const stepOrder = computeStepOrderMap(p.puzzle);

      drawNavButton(
        page,
        puzzlePages[i],
        `< Back to #${String(i + 1).padStart(3, '0')} (${p.tier})`,
        sx,
        sy + hintGridPt + 3,
        hintGridPt,
        labelH,
        false
      );

      drawStepOrderHintGrid(page, {
        x: sx,
        y: sy,
        gridSizePt: hintGridPt,
        puzzle: p.puzzle,
        stepOrder,
        fonts,
        maxShown: 25,
      });
    }
  }

  // ---------------------------------------------------------------------------
  // ANSWER PAGES (4 per page, tappable return links to puzzles)
  // ---------------------------------------------------------------------------
  for (let ap = 0; ap < answerPageCount; ap++) {
    const page = answerPages[ap];
    const startIdx = ap * perAnswerPage;
    const endIdx = Math.min(count, startIdx + perAnswerPage);

    const gap = 5;
    const nw = (contentW - gap * 2) / 3;
    drawNavButton(page, indexPage, 'Index', leftX, topNavY, nw, topNavH);
    drawNavButton(page, ap > 0 ? answerPages[ap - 1] : indexPage, '< Prev Ans', leftX + nw + gap, topNavY, nw, topNavH);
    drawNavButton(
      page,
      ap < answerPageCount - 1 ? answerPages[ap + 1] : guidePage,
      ap < answerPageCount - 1 ? 'Next Ans >' : 'Guide >',
      leftX + (nw + gap) * 2,
      topNavY,
      nw,
      topNavH
    );

    page.drawText(`Answer Keys (#${startIdx + 1} - #${endIdx})`, {
      x: leftX,
      y: topNavY - 20,
      size: 12.5,
      font: fonts.serifBold,
      color: ink,
    });
    page.drawText('Bold = original clues · Tap any puzzle header below to return to its board.', {
      x: leftX,
      y: topNavY - 31,
      size: 7.5,
      font: fonts.regular,
      color: muted,
    });

    const gridAreaTop = topNavY - 40;
    const gridAreaBottom = 11 * MM_TO_PT;
    const slotW = (contentW - 12) / 2;
    const slotH = (gridAreaTop - gridAreaBottom - 14) / 2;
    const labelH = 17;
    const ansGridPt = Math.min(slotW, slotH - labelH - 4);

    for (let i = startIdx; i < endIdx; i++) {
      const local = i - startIdx;
      const col = local % 2;
      const row = Math.floor(local / 2);
      const sx = leftX + col * (slotW + 12) + (slotW - ansGridPt) / 2;
      const sy = gridAreaTop - (row + 1) * slotH - row * 10;
      const p = puzzles[i];

      drawNavButton(
        page,
        puzzlePages[i],
        `< Back to #${String(i + 1).padStart(3, '0')} (${p.tier})`,
        sx,
        sy + ansGridPt + 3,
        ansGridPt,
        labelH,
        false
      );

      drawSudokuGrid(page, {
        x: sx,
        y: sy,
        gridSizePt: ansGridPt,
        dimension: 9,
        puzzle: p.puzzle,
        solution: p.solution,
        fonts,
        fontSizeScale: 0.56,
        accentAnswerColor: device.colorCapable,
      });
    }
  }

  // ---------------------------------------------------------------------------
  // FINAL PAGE: RULES & DEVICE IMPORT GUIDE
  // ---------------------------------------------------------------------------
  drawNavButton(guidePage, indexPage, '< Back to Contents', leftX, topNavY, contentW * 0.45, topNavH);
  guidePage.drawText('Rules & Tablet Tips', {
    x: leftX,
    y: topNavY - 25,
    size: 17,
    font: fonts.serifBold,
    color: ink,
  });

  const tips = [
    ['1. Pure-Logic Guarantee', 'Every puzzle in this folio is 180-degree rotationally symmetric, mathematically checked for a single unique solution, and solvable strictly by human logic without guessing.'],
    ['2. Offline Step-Order Hints', 'Tap "Hint Order" on any puzzle to see numbers 1-25 marking the exact order in which empty cells become logically solvable — without spoiling a single answer digit!'],
    ['3. QR 3-Level Logic Explainer', 'Want a plain-English explanation of WHY a square works? Scan the tiny corner QR code to open MMGrid Sudoku 3-level progressive hints (Technique -> Region -> Full Logic).'],
    [`4. ${device.name} Import Tip`, device.importSummary],
  ];

  let ty = topNavY - 48;
  for (const [rawHeading, rawBody] of tips) {
    const heading = winAnsiSafe(rawHeading);
    const body = winAnsiSafe(rawBody);
    guidePage.drawText(heading, { x: leftX, y: ty, size: 10.5, font: fonts.bold, color: ink });
    ty -= 13;
    const words = body.split(' ');
    let line = '';
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (fonts.regular.widthOfTextAtSize(test, 8.8) > contentW) {
        guidePage.drawText(line, { x: leftX, y: ty, size: 8.8, font: fonts.regular, color: muted });
        ty -= 12;
        line = w;
      } else {
        line = test;
      }
    }
    if (line) {
      guidePage.drawText(line, { x: leftX, y: ty, size: 8.8, font: fonts.regular, color: muted });
      ty -= 18;
    }
  }

  guidePage.drawText(`Generated free at ${SITE.domain} · Zero watermarks · Share freely.`, {
    x: leftX,
    y: 13 * MM_TO_PT,
    size: 7.8,
    font: fonts.regular,
    color: muted,
  });

  // Add native PDF sidebar Outlines / Bookmarks tree
  const outlineEntries: PdfOutlineEntry[] = [
    { title: `Cover - ${bookTitle}`, page: coverPage },
    { title: 'Contents & Quick Jump', page: indexPage },
    { title: `Puzzle Checklists (#1-#${count})`, page: listPages[0] },
    { title: 'Puzzle #001 (Start Solving)', page: puzzlePages[0] },
  ];
  if (withOfflineHints && hintPages.length > 0) {
    outlineEntries.push({ title: 'Offline Step-Order Hints (No Spoilers)', page: hintPages[0] });
  }
  outlineEntries.push(
    { title: `Answer Keys (#1-#${count})`, page: answerPages[0] },
    { title: 'Rules & Tablet Tips', page: guidePage }
  );
  const outlineCount = addPdfOutlines(pdfDoc, outlineEntries);

  const bytes = await pdfDoc.save({ useObjectStreams: true });
  const slugDiff = opts.difficulty.toLowerCase();
  const filename = `mmgrid-sudoku-${device.id}-${slugDiff}-${count}-puzzles.pdf`;
  return {
    bytes,
    pageCount: pdfDoc.getPageCount(),
    linkCount,
    outlineCount,
    filename,
    puzzles,
  };
}
