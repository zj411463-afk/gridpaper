import {
  PDFDocument,
  PDFFont,
  PDFName,
  PDFPage,
  StandardFonts,
  clip,
  closePath,
  endPath,
  fill,
  lineTo,
  moveTo,
  popGraphicsState,
  pushGraphicsState,
  rgb,
  setFillingColor,
} from 'pdf-lib';
import type { DrawCommand, GridScene } from './types';

// Exact conversion from millimetres to PDF points (1 inch = 72 pt = 25.4 mm)
export const MM_TO_PT = 72 / 25.4;

function hexToRgb(hex: string) {
  const clean = hex.startsWith('#') ? hex.slice(1) : hex;
  const n = parseInt(clean, 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  return rgb(r, g, b);
}

function drawSceneOnPage(page: PDFPage, scene: GridScene, fontRegular: PDFFont, fontItalic: PDFFont): void {
  const pageH = scene.heightMm * MM_TO_PT;
  const toPt = (mm: number) => mm * MM_TO_PT;
  const toY = (mm: number) => pageH - mm * MM_TO_PT;

  const drawCmd = (cmd: DrawCommand) => {
    switch (cmd.kind) {
      case 'line': {
        page.drawLine({
          start: { x: toPt(cmd.x1), y: toY(cmd.y1) },
          end: { x: toPt(cmd.x2), y: toY(cmd.y2) },
          thickness: toPt(cmd.width),
          color: hexToRgb(cmd.color),
          opacity: cmd.opacity,
          dashArray: cmd.dashMm ? [toPt(cmd.dashMm), toPt(cmd.dashMm)] : undefined,
        });
        break;
      }
      case 'rect': {
        const opts: Parameters<typeof page.drawRectangle>[0] = {
          x: toPt(cmd.x),
          y: toY(cmd.y + cmd.h),
          width: toPt(cmd.w),
          height: toPt(cmd.h),
        };
        if (cmd.fill) {
          opts.color = hexToRgb(cmd.fill);
          if (cmd.opacity !== undefined) opts.opacity = cmd.opacity;
        }
        if (cmd.stroke) {
          opts.borderColor = hexToRgb(cmd.stroke);
          opts.borderWidth = toPt(cmd.strokeWidth ?? 0.2);
          if (cmd.opacity !== undefined) opts.borderOpacity = cmd.opacity;
        }
        page.drawRectangle(opts);
        break;
      }
      case 'circle': {
        const opts: Parameters<typeof page.drawCircle>[0] = {
          x: toPt(cmd.cx),
          y: toY(cmd.cy),
          size: toPt(cmd.r),
        };
        if (cmd.fill) opts.color = hexToRgb(cmd.fill);
        if (cmd.stroke) {
          opts.borderColor = hexToRgb(cmd.stroke);
          opts.borderWidth = toPt(cmd.strokeWidth ?? 0.2);
        }
        page.drawCircle(opts);
        break;
      }
      case 'polygon': {
        const pts = cmd.points;
        for (let i = 0; i < pts.length; i++) {
          const [x1, y1] = pts[i];
          const [x2, y2] = pts[(i + 1) % pts.length];
          page.drawLine({
            start: { x: toPt(x1), y: toY(y1) },
            end: { x: toPt(x2), y: toY(y2) },
            thickness: toPt(cmd.strokeWidth),
            color: hexToRgb(cmd.stroke),
          });
        }
        break;
      }
      case 'triangle': {
        const [[x1, y1], [x2, y2], [x3, y3]] = cmd.points;
        page.pushOperators(
          pushGraphicsState(),
          setFillingColor(hexToRgb(cmd.fill)),
          moveTo(toPt(x1), toY(y1)),
          lineTo(toPt(x2), toY(y2)),
          lineTo(toPt(x3), toY(y3)),
          closePath(),
          fill(),
          popGraphicsState(),
        );
        break;
      }
      case 'text': {
        const safeText = cmd.text
          .replace(/π/g, 'pi')
          .replace(/[−–—]/g, '-')
          .replace(/[“”]/g, '"')
          .replace(/[‘’]/g, "'")
          .replace(/[^\x20-\x7E\xB0\xB7\xD7]/g, '');
        if (!safeText) break;
        const font = cmd.italic ? fontItalic : fontRegular;
        const sizePt = toPt(cmd.size);
        let xPt = toPt(cmd.x);
        if (cmd.anchor === 'middle') {
          xPt -= font.widthOfTextAtSize(safeText, sizePt) / 2;
        } else if (cmd.anchor === 'end') {
          xPt -= font.widthOfTextAtSize(safeText, sizePt);
        }
        page.drawText(safeText, {
          x: xPt,
          y: toY(cmd.y),
          size: sizePt,
          font,
          color: hexToRgb(cmd.color),
        });
        break;
      }
    }
  };

  const unclipped: DrawCommand[] = [];
  const clipped: DrawCommand[] = [];

  for (const cmd of scene.commands) {
    if ('clip' in cmd && cmd.clip) clipped.push(cmd);
    else unclipped.push(cmd);
  }

  for (const cmd of unclipped) drawCmd(cmd);

  if (clipped.length > 0) {
    const cx = toPt(scene.clipBox.x);
    const cy = toY(scene.clipBox.y + scene.clipBox.h);
    const cw = toPt(scene.clipBox.w);
    const ch = toPt(scene.clipBox.h);

    page.pushOperators(
      pushGraphicsState(),
      moveTo(cx, cy),
      lineTo(cx, cy + ch),
      lineTo(cx + cw, cy + ch),
      lineTo(cx + cw, cy),
      closePath(),
      clip(),
      endPath(),
    );

    for (const cmd of clipped) drawCmd(cmd);

    page.pushOperators(popGraphicsState());
  }
}

async function createBasePdfDocument(title: string) {
  const doc = await PDFDocument.create();
  doc.setTitle(title);
  doc.setCreator('MMGrid (Vector PDF Generator)');
  doc.setProducer('pdf-lib');
  // ISO 32000-1 ViewerPreferences: prevent PDF viewers from auto-shrinking to printable area
  doc.catalog.set(
    PDFName.of('ViewerPreferences'),
    doc.context.obj({
      PrintScaling: PDFName.of('None'),
    }),
  );
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontItalic = await doc.embedFont(StandardFonts.HelveticaOblique);
  return { doc, fontRegular, fontItalic };
}

export async function generateMultiPagePdfBytes(scenes: GridScene[], title = 'MMGrid Pack'): Promise<Uint8Array> {
  const { doc, fontRegular, fontItalic } = await createBasePdfDocument(title);
  for (const scene of scenes) {
    const pageW = scene.widthMm * MM_TO_PT;
    const pageH = scene.heightMm * MM_TO_PT;
    const page = doc.addPage([pageW, pageH]);
    page.setCropBox(0, 0, pageW, pageH);
    page.setTrimBox(0, 0, pageW, pageH);
    drawSceneOnPage(page, scene, fontRegular, fontItalic);
  }
  return doc.save();
}

export async function generateVectorPdfBytes(
  scene: GridScene,
  title = 'MMGrid',
  pageCount = 1,
  evenScene?: GridScene,
): Promise<Uint8Array> {
  const copies = Math.max(1, Math.min(50, Math.round(pageCount)));
  const { doc, fontRegular, fontItalic } = await createBasePdfDocument(title);

  const pageW = scene.widthMm * MM_TO_PT;
  const pageH = scene.heightMm * MM_TO_PT;
  const firstPage = doc.addPage([pageW, pageH]);
  firstPage.setCropBox(0, 0, pageW, pageH);
  firstPage.setTrimBox(0, 0, pageW, pageH);
  drawSceneOnPage(firstPage, scene, fontRegular, fontItalic);

  if (copies > 1) {
    if (evenScene) {
      // Duplex mirror mode: embed odd page 1 & even page 2 as 2 shared Form XObjects
      const secondPage = doc.addPage([pageW, pageH]);
      secondPage.setCropBox(0, 0, pageW, pageH);
      secondPage.setTrimBox(0, 0, pageW, pageH);
      drawSceneOnPage(secondPage, evenScene, fontRegular, fontItalic);

      if (copies > 2) {
        const oddEmbedded = await doc.embedPage(firstPage);
        const evenEmbedded = await doc.embedPage(secondPage);
        for (let i = 2; i < copies; i++) {
          const p = doc.addPage([pageW, pageH]);
          p.setCropBox(0, 0, pageW, pageH);
          p.setTrimBox(0, 0, pageW, pageH);
          p.drawPage(i % 2 === 0 ? oddEmbedded : evenEmbedded, { x: 0, y: 0, width: pageW, height: pageH });
        }
      }
    } else {
      // Reuse page 1 as a single shared Form XObject so 50-page class sets stay tiny and fast
      const embedded = await doc.embedPage(firstPage);
      for (let i = 1; i < copies; i++) {
        const p = doc.addPage([pageW, pageH]);
        p.setCropBox(0, 0, pageW, pageH);
        p.setTrimBox(0, 0, pageW, pageH);
        p.drawPage(embedded, { x: 0, y: 0, width: pageW, height: pageH });
      }
    }
  }

  return doc.save();
}

export { triggerBlobDownload } from './download';
