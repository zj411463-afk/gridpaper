import {
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFName,
  PDFNumber,
  PDFPage,
  PDFRef,
  StandardFonts,
  rgb,
} from 'pdf-lib';
import {
  EINK_DEVICES,
  type EinkDeviceId,
  type EinkDeviceSpec,
  type HyperlinkedNotebookConfig,
  type NotebookTemplateId,
  type TabSide,
} from './einkPresets';

export { EINK_DEVICES, type EinkDeviceId, type EinkDeviceSpec, type HyperlinkedNotebookConfig, type NotebookTemplateId, type TabSide };

const MM_TO_PT = 72 / 25.4;

function hexToRgb(hex: string) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

function safeWinAnsi(text: string): string {
  return text
    .replace(/π/g, 'pi')
    .replace(/[−–—]/g, '-')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[^\x20-\x7E]/g, '');
}

/**
 * Adds a real internal PDF GoTo Link annotation jumping to `targetPageRef`.
 * Coordinates are in PDF points (bottom-left origin).
 */
function addInternalLinkAnnotation(
  doc: PDFDocument,
  page: PDFPage,
  rect: [number, number, number, number],
  targetPageRef: PDFRef,
) {
  const dest = PDFArray.withContext(doc.context);
  dest.push(targetPageRef);
  dest.push(PDFName.of('Fit'));

  const border = PDFArray.withContext(doc.context);
  border.push(PDFNumber.of(0));
  border.push(PDFNumber.of(0));
  border.push(PDFNumber.of(0));

  const rectArr = PDFArray.withContext(doc.context);
  rectArr.push(PDFNumber.of(rect[0]));
  rectArr.push(PDFNumber.of(rect[1]));
  rectArr.push(PDFNumber.of(rect[2]));
  rectArr.push(PDFNumber.of(rect[3]));

  const annot = doc.context.obj({
    Type: PDFName.of('Annot'),
    Subtype: PDFName.of('Link'),
    Rect: rectArr,
    Border: border,
    Dest: dest,
  });

  const annotRef = doc.context.register(annot);
  const existing = page.node.lookup(PDFName.of('Annots'));
  if (existing instanceof PDFArray) {
    existing.push(annotRef);
  } else {
    const annots = PDFArray.withContext(doc.context);
    annots.push(annotRef);
    page.node.set(PDFName.of('Annots'), annots);
  }
}

function drawTemplateGrid(
  page: PDFPage,
  template: NotebookTemplateId,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  lineColorHex: string,
  labelFont?: Awaited<ReturnType<PDFDocument['embedFont']>>,
) {
  const col = hexToRgb(lineColorHex);
  const w = x1 - x0;
  const h = y1 - y0;

  if (template === 'dot5' || template === 'dot3') {
    const step = (template === 'dot5' ? 5 : 3) * MM_TO_PT;
    const r = template === 'dot5' ? 0.65 : 0.48;
    const cols = Math.floor(w / step);
    const rows = Math.floor(h / step);
    const ox = x0 + (w - cols * step) / 2;
    const oy = y0 + (h - rows * step) / 2;
    for (let i = 0; i <= cols; i++) {
      const cx = ox + i * step;
      for (let j = 0; j <= rows; j++) {
        page.drawCircle({ x: cx, y: oy + j * step, size: r, color: col });
      }
    }
    return;
  }

  if (template === 'grid5') {
    const step = 5 * MM_TO_PT;
    const cols = Math.floor(w / step);
    const rows = Math.floor(h / step);
    const ox = x0 + (w - cols * step) / 2;
    const oy = y0 + (h - rows * step) / 2;
    const gx1 = ox + cols * step;
    const gy1 = oy + rows * step;
    for (let i = 0; i <= cols; i++) {
      const x = ox + i * step;
      page.drawLine({
        start: { x, y: oy },
        end: { x, y: gy1 },
        thickness: i % 5 === 0 ? 0.55 : 0.28,
        color: col,
        opacity: i % 5 === 0 ? 0.9 : 0.55,
      });
    }
    for (let j = 0; j <= rows; j++) {
      const y = oy + j * step;
      page.drawLine({
        start: { x: ox, y },
        end: { x: gx1, y },
        thickness: j % 5 === 0 ? 0.55 : 0.28,
        color: col,
        opacity: j % 5 === 0 ? 0.9 : 0.55,
      });
    }
    return;
  }

  if (template === 'cornell') {
    const cueX = x0 + w * 0.28;
    const sumY = y0 + h * 0.17;
    const topY = y1 - 8 * MM_TO_PT;
    const step = 5 * MM_TO_PT;
    // Light 5mm grid inside main Notes area (right of cueX, between sumY and topY)
    for (let x = cueX + step; x <= x1; x += step) {
      page.drawLine({ start: { x, y: sumY }, end: { x, y: topY }, thickness: 0.25, color: col, opacity: 0.45 });
    }
    for (let y = sumY + step; y <= topY; y += step) {
      page.drawLine({ start: { x: cueX, y }, end: { x: x1, y }, thickness: 0.25, color: col, opacity: 0.45 });
    }
    // Horizontal summary lines
    for (let y = sumY - 6 * MM_TO_PT; y >= y0 + 2; y -= 6 * MM_TO_PT) {
      page.drawLine({ start: { x: x0, y }, end: { x: x1, y }, thickness: 0.25, color: col, opacity: 0.45 });
    }
    // Structural Cornell dividers (Top Topic bar, Cue column, Bottom Summary)
    page.drawLine({ start: { x: x0, y: topY }, end: { x: x1, y: topY }, thickness: 0.85, color: col });
    page.drawLine({ start: { x: x0, y: sumY }, end: { x: x1, y: sumY }, thickness: 0.85, color: col });
    page.drawLine({ start: { x: cueX, y: sumY }, end: { x: cueX, y: topY }, thickness: 0.85, color: col });
    if (labelFont) {
      page.drawText('TOPIC / DATE', { x: x0 + 2, y: topY + 3.5, size: 6.5, font: labelFont, color: col, opacity: 0.8 });
      page.drawText('CUES', { x: x0 + 2, y: topY - 9, size: 6.5, font: labelFont, color: col, opacity: 0.8 });
      page.drawText('NOTES', { x: cueX + 4, y: topY - 9, size: 6.5, font: labelFont, color: col, opacity: 0.8 });
      page.drawText('SUMMARY', { x: x0 + 2, y: sumY - 9, size: 6.5, font: labelFont, color: col, opacity: 0.8 });
    }
    return;
  }

  if (template === 'iso') {
    const s = 6 * MM_TO_PT;
    const dx = (s * Math.sqrt(3)) / 2;
    const dy = s / 2;
    const slope = dy / dx; // tan(30 deg)
    // Vertical lines
    for (let x = x0; x <= x1 + 0.01; x += dx) {
      page.drawLine({ start: { x, y: y0 }, end: { x, y: y1 }, thickness: 0.28, color: col, opacity: 0.6 });
    }
    // Diagonals (+30 and -30 deg) clipped analytically to [x0, x1] x [y0, y1]
    const drawClippedDiag = (xStart: number, yStart: number, m: number) => {
      const pts: [number, number][] = [];
      const yAtX0 = yStart + m * (x0 - xStart);
      if (yAtX0 >= y0 - 0.01 && yAtX0 <= y1 + 0.01) pts.push([x0, yAtX0]);
      const yAtX1 = yStart + m * (x1 - xStart);
      if (yAtX1 >= y0 - 0.01 && yAtX1 <= y1 + 0.01) pts.push([x1, yAtX1]);
      const xAtY0 = xStart + (y0 - yStart) / m;
      if (xAtY0 > x0 + 0.01 && xAtY0 < x1 - 0.01) pts.push([xAtY0, y0]);
      const xAtY1 = xStart + (y1 - yStart) / m;
      if (xAtY1 > x0 + 0.01 && xAtY1 < x1 - 0.01) pts.push([xAtY1, y1]);
      if (pts.length >= 2) {
        page.drawLine({
          start: { x: pts[0][0], y: pts[0][1] },
          end: { x: pts[1][0], y: pts[1][1] },
          thickness: 0.28,
          color: col,
          opacity: 0.6,
        });
      }
    };
    const spanY = h + w * slope;
    for (let b = y0 - w * slope; b <= y0 + spanY; b += s) {
      drawClippedDiag(x0, b, slope);
      drawClippedDiag(x0, b + w * slope, -slope);
    }
    return;
  }

  // 'lined': clean 7mm ruled lines with subtle vertical margin guide
  const step = 7 * MM_TO_PT;
  for (let y = y1 - step; y >= y0; y -= step) {
    page.drawLine({ start: { x: x0, y }, end: { x: x1, y }, thickness: 0.35, color: col, opacity: 0.7 });
  }
}

export async function generateHyperlinkedNotebookPdfBytes(config: HyperlinkedNotebookConfig): Promise<Uint8Array> {
  const dev = EINK_DEVICES[config.device];
  const W = dev.widthMm * MM_TO_PT;
  const H = dev.heightMm * MM_TO_PT;

  const doc = await PDFDocument.create();
  doc.setTitle(safeWinAnsi(`${config.title || 'MMGrid Hyperlinked Notebook'} (${dev.name})`));
  doc.setCreator('MMGrid.com — Free Hyperlinked E-Ink & iPad Notebook Builder');
  doc.setProducer('MMGrid.com');

  // Lock 100% actual size PrintScaling /None
  const vp = doc.context.obj({ PrintScaling: PDFName.of('None') }) as PDFDict;
  doc.catalog.set(PDFName.of('ViewerPreferences'), vp);

  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const accentRgb = hexToRgb(config.accentColor);
  const inkDark = rgb(0.06, 0.09, 0.16);
  const inkMuted = rgb(0.39, 0.45, 0.55);
  const borderLight = rgb(0.82, 0.85, 0.9);
  const tabBgIdle = rgb(0.95, 0.96, 0.98);
  const white = rgb(1, 1, 1);

  const totalSectionPages = config.sectionCount * config.pagesPerSection;
  const totalPages = 2 + totalSectionPages; // Page 0: Cover, Page 1: Master Index, Pages 2..: Sections

  const pages: PDFPage[] = [];
  for (let i = 0; i < totalPages; i++) {
    const p = doc.addPage([W, H]);
    p.setMediaBox(0, 0, W, H);
    p.setCropBox(0, 0, W, H);
    p.setTrimBox(0, 0, W, H);
    pages.push(p);
  }

  const indexPageRef = pages[1].ref;
  const sectionStartPageRefs: PDFRef[] = [];
  for (let s = 0; s < config.sectionCount; s++) {
    sectionStartPageRefs.push(pages[2 + s * config.pagesPerSection].ref);
  }

  const tabW = 9.5 * MM_TO_PT;
  // Reserve 14 mm toolbar-safe margin on reMarkable devices so the floating UI toolbar never covers content
  const isRemarkable = config.device === 'remarkable2' || config.device === 'rmpp';
  const marginOuter = (isRemarkable ? 14 : 9) * MM_TO_PT;
  const marginTop = 14 * MM_TO_PT;
  const marginBottom = 9 * MM_TO_PT;
  const contentX0 = config.tabSide === 'left' ? tabW + 5 * MM_TO_PT : marginOuter;
  const contentX1 = config.tabSide === 'right' ? W - tabW - 5 * MM_TO_PT : W - marginOuter;
  const tabX0 = config.tabSide === 'right' ? W - tabW : 0;

  // Build the vector grid template ONCE as a shared Form XObject so even 122-page 3mm dot notebooks stay tiny & lag-free on E-Ink
  const gridTemplateDoc = await PDFDocument.create();
  const gridTemplateFont = await gridTemplateDoc.embedFont(StandardFonts.HelveticaBold);
  const gridTemplatePage = gridTemplateDoc.addPage([W, H]);
  drawTemplateGrid(gridTemplatePage, config.template, contentX0, marginBottom + 3 * MM_TO_PT, contentX1, H - marginTop, config.lineColor, gridTemplateFont);
  const [sharedGridForm] = await doc.embedPdf(await gridTemplateDoc.save(), [0]);

  const drawSidebarTabs = (page: PDFPage, activeSectionIdx: number | 'index') => {
    const slotCount = config.sectionCount + 1; // IDX + sections
    const topY = H - 8 * MM_TO_PT;
    const usableH = H - 16 * MM_TO_PT;
    const gap = 1.6 * MM_TO_PT;
    const slotH = (usableH - gap * (slotCount - 1)) / slotCount;

    for (let idx = 0; idx < slotCount; idx++) {
      const yTop = topY - idx * (slotH + gap);
      const yBottom = yTop - slotH;
      const isIdx = idx === 0;
      const isActive = (isIdx && activeSectionIdx === 'index') || (!isIdx && activeSectionIdx === idx - 1);
      const label = isIdx ? 'IDX' : String(idx).padStart(2, '0');

      page.drawRectangle({
        x: tabX0,
        y: yBottom,
        width: tabW,
        height: slotH,
        color: isActive ? accentRgb : tabBgIdle,
        borderColor: isActive ? accentRgb : borderLight,
        borderWidth: 0.6,
      });

      const fs = isIdx ? 7.2 : 8.2;
      const tw = fontBold.widthOfTextAtSize(label, fs);
      page.drawText(label, {
        x: tabX0 + (tabW - tw) / 2,
        y: yBottom + (slotH - fs) / 2 + 1,
        size: fs,
        font: fontBold,
        color: isActive ? white : inkDark,
      });

      const targetRef = isIdx ? indexPageRef : sectionStartPageRefs[idx - 1];
      addInternalLinkAnnotation(doc, page, [tabX0, yBottom, tabX0 + tabW, yTop], targetRef);
    }
  };

  // ==================== PAGE 0: MINIMALIST COVER ====================
  {
    const p = pages[0];
    // Clean geometric frame
    const pad = 14 * MM_TO_PT;
    p.drawRectangle({
      x: pad,
      y: pad,
      width: W - pad * 2,
      height: H - pad * 2,
      borderColor: accentRgb,
      borderWidth: 1.2,
    });
    // Accent bar
    p.drawRectangle({
      x: pad + 10 * MM_TO_PT,
      y: H - 56 * MM_TO_PT,
      width: 22 * MM_TO_PT,
      height: 2.2 * MM_TO_PT,
      color: accentRgb,
    });

    const coverTitle = safeWinAnsi(config.title.trim() || 'Digital Field Notebook');
    const coverSub = safeWinAnsi(config.subtitle.trim() || `${dev.name} · ${config.sectionCount} Hyperlinked Sections`);
    const maxCoverTextW = W - (pad + 10 * MM_TO_PT) * 2;
    let titleSize = 24;
    while (titleSize > 13 && fontBold.widthOfTextAtSize(coverTitle, titleSize) > maxCoverTextW) {
      titleSize -= 1;
    }
    let subSize = 11;
    while (subSize > 8 && fontRegular.widthOfTextAtSize(coverSub, subSize) > maxCoverTextW) {
      subSize -= 0.5;
    }

    p.drawText(coverTitle, {
      x: pad + 10 * MM_TO_PT,
      y: H - 72 * MM_TO_PT,
      size: titleSize,
      font: fontBold,
      color: inkDark,
    });
    p.drawText(coverSub, {
      x: pad + 10 * MM_TO_PT,
      y: H - 84 * MM_TO_PT,
      size: subSize,
      font: fontRegular,
      color: inkMuted,
    });

    // Clickable "Open Master Index ->" button
    const btnX = pad + 10 * MM_TO_PT;
    const btnY = H - 110 * MM_TO_PT;
    const btnW = 54 * MM_TO_PT;
    const btnH = 11 * MM_TO_PT;
    p.drawRectangle({
      x: btnX,
      y: btnY,
      width: btnW,
      height: btnH,
      color: accentRgb,
    });
    p.drawText('Open Master Index  ->', {
      x: btnX + 6 * MM_TO_PT,
      y: btnY + 3.6 * MM_TO_PT,
      size: 10,
      font: fontBold,
      color: white,
    });
    addInternalLinkAnnotation(doc, p, [btnX, btnY, btnX + btnW, btnY + btnH], indexPageRef);

    // Subtle footer spec
    p.drawText(safeWinAnsi(`MMGrid.com  |  ${dev.name} (${dev.widthMm}x${dev.heightMm} mm)  |  ${totalPages} pages`), {
      x: pad + 10 * MM_TO_PT,
      y: pad + 8 * MM_TO_PT,
      size: 8,
      font: fontRegular,
      color: inkMuted,
    });
  }

  // ==================== PAGE 1: MASTER INDEX ====================
  {
    const p = pages[1];
    drawSidebarTabs(p, 'index');

    const titleY = H - 18 * MM_TO_PT;
    p.drawText('MASTER INDEX', {
      x: contentX0,
      y: titleY,
      size: 15,
      font: fontBold,
      color: inkDark,
    });
    p.drawText(safeWinAnsi(`${config.sectionCount} Sections  ·  ${config.pagesPerSection} pages each  ·  Tap any row or side tab to jump`), {
      x: contentX0,
      y: titleY - 14,
      size: 8.5,
      font: fontRegular,
      color: inkMuted,
    });
    p.drawLine({
      start: { x: contentX0, y: titleY - 22 },
      end: { x: contentX1, y: titleY - 22 },
      thickness: 0.9,
      color: accentRgb,
    });

    const listTop = titleY - 32;
    const listBottom = marginBottom + 10 * MM_TO_PT;
    const rowH = Math.min(13.5 * MM_TO_PT, (listTop - listBottom) / config.sectionCount);

    for (let s = 0; s < config.sectionCount; s++) {
      const yTop = listTop - s * rowH;
      const yBottom = yTop - rowH + 2.5;
      const numStr = String(s + 1).padStart(2, '0');
      const secName = config.blankIndexTitles ? '' : safeWinAnsi((config.sectionTitles[s] ?? '').trim() || `Section ${numStr}`);
      const startPageNum = 3 + s * config.pagesPerSection;

      // Section number badge
      const badgeW = 9 * MM_TO_PT;
      const badgeH = Math.min(8 * MM_TO_PT, rowH - 5);
      const badgeY = yBottom + (rowH - 2.5 - badgeH) / 2;
      p.drawRectangle({
        x: contentX0,
        y: badgeY,
        width: badgeW,
        height: badgeH,
        color: accentRgb,
      });
      const nw = fontBold.widthOfTextAtSize(numStr, 8.5);
      p.drawText(numStr, {
        x: contentX0 + (badgeW - nw) / 2,
        y: badgeY + (badgeH - 8.5) / 2 + 1,
        size: 8.5,
        font: fontBold,
        color: white,
      });

      // Title (or clean blank handwriting space when blankIndexTitles is enabled)
      if (secName) {
        p.drawText(secName, {
          x: contentX0 + badgeW + 4 * MM_TO_PT,
          y: badgeY + (badgeH - 10) / 2 + 1.5,
          size: 10.5,
          font: fontBold,
          color: inkDark,
        });
      }

      const pgLabel = `p. ${startPageNum}`;
      const pgW = fontRegular.widthOfTextAtSize(pgLabel, 8.5);
      p.drawText(pgLabel, {
        x: contentX1 - pgW,
        y: badgeY + (badgeH - 8.5) / 2 + 1.5,
        size: 8.5,
        font: fontRegular,
        color: inkMuted,
      });

      // Row divider
      p.drawLine({
        start: { x: contentX0, y: yBottom },
        end: { x: contentX1, y: yBottom },
        thickness: 0.45,
        color: borderLight,
      });

      // Whole row is clickable to jump to section start
      addInternalLinkAnnotation(doc, p, [contentX0, yBottom, contentX1, yTop], sectionStartPageRefs[s]);
    }

    // Back to Cover link at bottom
    p.drawText('<- Cover', {
      x: contentX0,
      y: marginBottom,
      size: 8,
      font: fontRegular,
      color: inkMuted,
    });
    addInternalLinkAnnotation(doc, p, [contentX0, marginBottom - 2, contentX0 + 48, marginBottom + 12], pages[0].ref);
  }

  // ==================== PAGES 2..N: SECTION GRID PAGES ====================
  for (let s = 0; s < config.sectionCount; s++) {
    const numStr = String(s + 1).padStart(2, '0');
    const secName = config.blankIndexTitles ? '' : safeWinAnsi((config.sectionTitles[s] ?? '').trim() || `Section ${numStr}`);

    for (let k = 0; k < config.pagesPerSection; k++) {
      const pageIdx = 2 + s * config.pagesPerSection + k;
      const p = pages[pageIdx];
      drawSidebarTabs(p, s);

      // Clean minimal header bar
      const headerY = H - 10 * MM_TO_PT;
      p.drawText(`${numStr}  ${secName}`, {
        x: contentX0,
        y: headerY,
        size: 9.5,
        font: fontBold,
        color: inkDark,
      });

      const rightInfo = `Page ${k + 1} / ${config.pagesPerSection}`;
      const rw = fontRegular.widthOfTextAtSize(rightInfo, 8);
      p.drawText(rightInfo, {
        x: contentX1 - rw,
        y: headerY + 0.5,
        size: 8,
        font: fontRegular,
        color: inkMuted,
      });

      // Header underline
      p.drawLine({
        start: { x: contentX0, y: headerY - 4 },
        end: { x: contentX1, y: headerY - 4 },
        thickness: 0.65,
        color: borderLight,
      });

      // Stamp shared vector grid Form XObject (zero bloat, instant e-ink page turns)
      p.drawPage(sharedGridForm, { x: 0, y: 0, width: W, height: H });

      // Subtle bottom navigation links: Index | < Prev | Next >
      const navY = marginBottom - 3.5 * MM_TO_PT;
      p.drawText('Index', { x: contentX0, y: navY, size: 7.5, font: fontRegular, color: inkMuted });
      addInternalLinkAnnotation(doc, p, [contentX0 - 2, navY - 3, contentX0 + 30, navY + 10], indexPageRef);

      if (pageIdx > 2) {
        const prevTxt = '< Prev';
        const px = contentX1 - 62;
        p.drawText(prevTxt, { x: px, y: navY, size: 7.5, font: fontRegular, color: inkMuted });
        addInternalLinkAnnotation(doc, p, [px - 2, navY - 3, px + 28, navY + 10], pages[pageIdx - 1].ref);
      }
      if (pageIdx < totalPages - 1) {
        const nextTxt = 'Next >';
        const nx = contentX1 - 26;
        p.drawText(nextTxt, { x: nx, y: navY, size: 7.5, font: fontRegular, color: inkMuted });
        addInternalLinkAnnotation(doc, p, [nx - 2, navY - 3, contentX1 + 2, navY + 10], pages[pageIdx + 1].ref);
      }
    }
  }

  return doc.save();
}
