import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import { PDFArray, PDFDict, PDFDocument, PDFName } from 'pdf-lib';

const require = createRequire(import.meta.url);
const {
  STYLES,
  PRESET_PAGES,
  GRID_SIZES,
  PAPERS,
  getAllPresetPages,
  findPresetBySlug,
  buildGridScene,
  buildPosterTileScenes,
  blendWithWhite,
  getMajorInterval,
  getMarginMm,
  renderSceneToSvgDocument,
  injectPngPhysChunk,
} = require('../.tmp-test/index.js');
const { generateVectorPdfBytes, generateMultiPagePdfBytes, MM_TO_PT } = require('../.tmp-test/pdf.js');
const { generateHyperlinkedNotebookPdfBytes, EINK_DEVICES } = require('../.tmp-test/hyperlinkedPdf.js');

function assertPdfPrintScalingNone(doc, label) {
  const vp = doc.catalog.lookup(PDFName.of('ViewerPreferences'));
  assert.ok(vp instanceof PDFDict, `Missing ViewerPreferences dict in ${label}`);
  const scaling = vp.get(PDFName.of('PrintScaling'));
  assert.equal(scaling?.toString(), '/None', `Expected /PrintScaling /None in ${label}, got ${scaling?.toString()}`);
}

test('all 48 styles have unique ids and valid canonical slug mappings', () => {
  assert.equal(STYLES.length, 48);
  const ids = new Set(STYLES.map((s) => s.id));
  assert.equal(ids.size, 48);
  const nonEmptySlugs = STYLES.map((s) => s.slug).filter(Boolean);
  // coord4 + coord4blank + coord10 + coord20 + coordtrig + unitcircle + coord4up share /coordinate-plane (6 duplicates);
  // semilog + loglog share /logarithmic-graph-paper (1 duplicate) => 7 total shared canonical slugs
  assert.equal(new Set(nonEmptySlugs).size, nonEmptySlugs.length - 7);
});

test('P0 convergence includes strictly 7 preset pages and valid relatedSlugs across all pages', () => {
  const all = getAllPresetPages();
  const p0 = all.filter((p) => p.tier === 'P0');
  assert.deepEqual(
    p0.map((p) => p.slug).sort(),
    [
      'quarter-inch-graph-paper',
      'half-inch-graph-paper',
      'one-inch-graph-paper',
      'centimeter-graph-paper',
      'coordinate-plane',
      'isometric-graph-paper',
      'dot-grid-paper',
    ].sort(),
  );
  assert.ok(PRESET_PAGES.some((p) => p.slug === 'half-inch-graph-paper'));
  const allSlugs = new Set(all.map((p) => p.slug));
  assert.equal(allSlugs.size, all.length);
  for (const page of all) {
    for (const rel of page.relatedSlugs) {
      assert.ok(findPresetBySlug(rel), `Missing related slug ${rel} on ${page.slug}`);
    }
  }
});

test('every grid size maintains exact physical pitch (< 0.0003 mm error) and symmetric centering', () => {
  for (const gs of GRID_SIZES) {
    for (const paper of ['letter', 'a4']) {
      const scene = buildGridScene({
        styleId: 'square',
        sizeMm: gs.mm,
        paper,
        orient: 'p',
        color: '#93C5FD',
        weight: 0.8,
        major: true,
        header: false,
      });

      const vLines = scene.commands
        .filter((c) => c.kind === 'line' && Math.abs(c.x1 - c.x2) < 1e-6)
        .map((c) => c.x1)
        .sort((a, b) => a - b);
      const hLines = scene.commands
        .filter((c) => c.kind === 'line' && Math.abs(c.y1 - c.y2) < 1e-6)
        .map((c) => c.y1)
        .sort((a, b) => a - b);

      assert.ok(vLines.length >= 2 && hLines.length >= 2, `Missing lines for ${gs.label} on ${paper}`);

      for (let i = 1; i < vLines.length; i++) {
        const diff = vLines[i] - vLines[i - 1];
        assert.ok(
          Math.abs(diff - gs.mm) < 0.0003,
          `Vertical pitch drift on ${gs.label} (${paper}) col ${i}: got ${diff}, expected ${gs.mm}`,
        );
      }
      for (let j = 1; j < hLines.length; j++) {
        const diff = hLines[j] - hLines[j - 1];
        assert.ok(
          Math.abs(diff - gs.mm) < 0.0003,
          `Horizontal pitch drift on ${gs.label} (${paper}) row ${j}: got ${diff}, expected ${gs.mm}`,
        );
      }

      // Verify symmetric left/right and top/bottom centering
      const leftMargin = vLines[0];
      const rightMargin = scene.widthMm - vLines[vLines.length - 1];
      assert.ok(Math.abs(leftMargin - rightMargin) < 0.0005, `Asymmetric X margin on ${gs.label} (${paper})`);

      const topMargin = hLines[0];
      const bottomMargin = scene.heightMm - hLines[hLines.length - 1];
      assert.ok(Math.abs(topMargin - bottomMargin) < 0.0005, `Asymmetric Y margin on ${gs.label} (${paper})`);
    }
  }
});

test('isometric and triangle grids have exact 30/60 degree geometry with zero cumulative drift', () => {
  const s = 6.35;
  const expectedH = (s * Math.sqrt(3)) / 2;
  const iso = buildGridScene({
    styleId: 'iso',
    sizeMm: s,
    paper: 'letter',
    orient: 'p',
    color: '#93C5FD',
    weight: 0.8,
    major: true,
    header: false,
  });
  const isoVerts = iso.commands
    .filter((c) => c.kind === 'line' && Math.abs(c.x1 - c.x2) < 1e-6)
    .map((c) => c.x1)
    .sort((a, b) => a - b);
  assert.ok(isoVerts.length > 20);
  for (let i = 1; i < isoVerts.length; i++) {
    assert.ok(
      Math.abs(isoVerts[i] - isoVerts[i - 1] - expectedH) < 0.0003,
      `Isometric vertical pitch error at col ${i}`,
    );
  }
  const isoDiags = iso.commands.filter((c) => c.kind === 'line' && Math.abs(c.x1 - c.x2) > 1);
  const expectedSlope = Math.tan(Math.PI / 6);
  for (const d of isoDiags) {
    const slope = Math.abs((d.y2 - d.y1) / (d.x2 - d.x1));
    assert.ok(Math.abs(slope - expectedSlope) < 0.0001, `Isometric diagonal slope drift: ${slope}`);
  }

  const tri = buildGridScene({
    styleId: 'triangle',
    sizeMm: 10,
    paper: 'a4',
    orient: 'p',
    color: '#93C5FD',
    weight: 0.8,
    major: true,
    header: false,
  });
  const triHoriz = tri.commands
    .filter((c) => c.kind === 'line' && Math.abs(c.y1 - c.y2) < 1e-6)
    .map((c) => c.y1)
    .sort((a, b) => a - b);
  const triH = (10 * Math.sqrt(3)) / 2;
  for (let i = 1; i < triHoriz.length; i++) {
    assert.ok(Math.abs(triHoriz[i] - triHoriz[i - 1] - triH) < 0.0003, `Triangle horizontal pitch error at row ${i}`);
  }
});

test('all 12 paper sizes (8 print incl. Arch C/D + 4 digital) x 2 orientations produce exact PDF MediaBox/CropBox/TrimBox and PrintScaling /None', async () => {
  const expectedPts = {
    letter: [612, 792],
    a4: [210 * MM_TO_PT, 297 * MM_TO_PT],
    a5: [148 * MM_TO_PT, 210 * MM_TO_PT],
    legal: [612, 1008],
    tabloid: [792, 1224],
    a3: [297 * MM_TO_PT, 420 * MM_TO_PT],
    archc: [1296, 1728],
    archd: [1728, 2592],
    remarkable: [157 * MM_TO_PT, 209 * MM_TO_PT],
    supernote: [157 * MM_TO_PT, 210 * MM_TO_PT],
    scribe: [155 * MM_TO_PT, 207 * MM_TO_PT],
    ipad: [165 * MM_TO_PT, 220 * MM_TO_PT],
  };

  for (const paper of Object.keys(PAPERS)) {
    for (const orient of ['p', 'l']) {
      const scene = buildGridScene({
        styleId: 'square',
        sizeMm: 6.35,
        paper,
        orient,
        color: '#93C5FD',
        weight: 0.8,
        major: true,
        header: false,
      });

      // Verify SVG exact physical mm attributes
      const svg = renderSceneToSvgDocument(scene);
      assert.ok(
        svg.includes(`width="${scene.widthMm}mm" height="${scene.heightMm}mm"`),
        `SVG missing exact mm size for ${paper}-${orient}`,
      );

      // Verify PDF exact MediaBox, CropBox, TrimBox, and ViewerPreferences PrintScaling=/None
      const pdfBytes = await generateVectorPdfBytes(scene, `${paper}-${orient}`);
      const doc = await PDFDocument.load(pdfBytes);
      assertPdfPrintScalingNone(doc, `${paper}-${orient}`);

      const page = doc.getPage(0);
      const [baseW, baseH] = expectedPts[paper];
      const expW = orient === 'l' ? baseH : baseW;
      const expH = orient === 'l' ? baseW : baseH;

      for (const [boxName, box] of [
        ['MediaBox', page.getMediaBox()],
        ['CropBox', page.getCropBox()],
        ['TrimBox', page.getTrimBox()],
      ]) {
        assert.ok(Math.abs(box.width - expW) < 0.005, `${paper}-${orient} ${boxName} width ${box.width} != ${expW}`);
        assert.ok(Math.abs(box.height - expH) < 0.005, `${paper}-${orient} ${boxName} height ${box.height} != ${expH}`);
      }
    }
  }
});

test('major grid interval, full-page margins, 1 mm hierarchy, and dense dot clamping work accurately', () => {
  assert.equal(getMajorInterval(1), 10);
  assert.equal(getMajorInterval(6.35), 4);
  assert.equal(getMajorInterval(12.7), 2);
  assert.equal(getMajorInterval(3.175), 8);
  assert.equal(getMajorInterval(5.08), 5);
  assert.equal(getMajorInterval(5), 2);
  assert.equal(getMajorInterval(25.4), 0);

  assert.equal(getMarginMm('letter', 'standard'), 12.7);
  assert.equal(getMarginMm('letter', 'narrow'), 6.35);
  assert.equal(getMarginMm('letter', 'full'), 3);
  assert.equal(getMarginMm('a4', 'standard'), 10);

  const quarterLetter = buildGridScene({
    styleId: 'square',
    sizeMm: 6.35,
    paper: 'letter',
    orient: 'p',
    color: '#93C5FD',
    weight: 0.8,
    major: true,
    header: false,
  });
  assert.equal(quarterLetter.info, '30 × 40 squares');

  const quarterFullPage = buildGridScene({
    styleId: 'square',
    sizeMm: 6.35,
    paper: 'letter',
    orient: 'p',
    color: '#93C5FD',
    weight: 0.8,
    major: true,
    header: false,
    marginMm: 3,
  });
  assert.equal(quarterFullPage.info, '33 × 43 squares');

  const mmA4 = buildGridScene({
    styleId: 'millimeter',
    sizeMm: 1,
    paper: 'a4',
    orient: 'p',
    color: '#86C9A0',
    weight: 0.8,
    major: true,
    header: false,
  });
  assert.equal(mmA4.info, '190 × 270 mm · 5mm/1cm guides');

  const clampedDots = buildGridScene({
    styleId: 'dot',
    sizeMm: 1,
    paper: 'a4',
    orient: 'p',
    color: '#B6C2D2',
    weight: 0.8,
    major: false,
    header: false,
  });
  assert.ok(clampedDots.commands.length < 7000, `Too many dot commands at 1mm: ${clampedDots.commands.length}`);
});

test('calibration rulers measure exact 50.0000 mm and 25.4000 mm and stay >= 6.5 mm from bottom even in Full Page mode', () => {
  for (const marginMm of [12.7, 3]) {
    const cal = buildGridScene({
      styleId: 'square',
      sizeMm: 6.35,
      paper: 'letter',
      orient: 'p',
      color: '#93C5FD',
      weight: 0.8,
      major: true,
      header: false,
      calibration: true,
      marginMm,
    });
    const rulerLines = cal.commands.filter((c) => c.kind === 'line' && c.color === '#475569' && Math.abs(c.y1 - c.y2) < 1e-6);
    assert.equal(rulerLines.length, 2, 'Expected exact 2 horizontal calibration ruler baselines');

    const metricBar = rulerLines.find((l) => Math.abs(l.x2 - l.x1 - 50) < 0.0002);
    const inchBar = rulerLines.find((l) => Math.abs(l.x2 - l.x1 - 25.4) < 0.0002);
    assert.ok(metricBar, '50.0000 mm calibration bar length inaccurate');
    assert.ok(inchBar, '25.4000 mm (1 in) calibration bar length inaccurate');
    assert.ok(cal.heightMm - metricBar.y1 >= 6.49, `Calibration bar too close to bottom edge at margin=${marginMm}: ${cal.heightMm - metricBar.y1} mm`);
  }
});

test('injectPngPhysChunk embeds exact 300 DPI (11811 px/m) pHYs metadata after IHDR', () => {
  const samplePngPath = path.join(process.cwd(), 'public/previews/quarter-inch-graph-paper.png');
  const raw = new Uint8Array(readFileSync(samplePngPath));
  const patched = injectPngPhysChunk(raw, 300);

  const view = new DataView(patched.buffer, patched.byteOffset, patched.byteLength);
  const ihdrLen = view.getUint32(8, false);
  const physOffset = 8 + 12 + ihdrLen;

  assert.equal(view.getUint32(physOffset, false), 9);
  const tag = String.fromCharCode(
    patched[physOffset + 4],
    patched[physOffset + 5],
    patched[physOffset + 6],
    patched[physOffset + 7],
  );
  assert.equal(tag, 'pHYs');
  assert.equal(view.getUint32(physOffset + 8, false), 11811);
  assert.equal(view.getUint32(physOffset + 12, false), 11811);
  assert.equal(patched[physOffset + 16], 1); // meters
});

test('multi-page batch PDF and 3-hole binding margin preserve exact scale and compact file size', async () => {
  const bound = buildGridScene({
    styleId: 'square',
    sizeMm: 6.35,
    paper: 'letter',
    orient: 'p',
    color: '#93C5FD',
    weight: 0.8,
    major: true,
    header: false,
    bindingMargin: true,
  });
  const vLines = bound.commands
    .filter((c) => c.kind === 'line' && Math.abs(c.x1 - c.x2) < 1e-6)
    .map((c) => c.x1)
    .sort((a, b) => a - b);
  assert.ok(vLines[0] >= 27.69, `3-hole binding left margin too small: ${vLines[0]} mm`);
  assert.ok(Math.abs(vLines[1] - vLines[0] - 6.35) < 0.0003, 'Binding margin altered 1/4 in grid pitch');

  const batchBytes = await generateVectorPdfBytes(bound, 'Class Set 25p', 25);
  assert.ok(batchBytes.byteLength < 30000, `25-page Form XObject PDF unexpectedly large: ${batchBytes.byteLength} B`);
  const batchDoc = await PDFDocument.load(batchBytes);
  assert.equal(batchDoc.getPageCount(), 25);
  assertPdfPrintScalingNone(batchDoc, 'Class Set 25p');
  for (let i = 0; i < 25; i++) {
    const p = batchDoc.getPage(i);
    const mb = p.getMediaBox();
    assert.ok(Math.abs(mb.width - 612) < 0.005 && Math.abs(mb.height - 792) < 0.005);
  }
});

test('all 48 styles render valid SVG and true-to-scale vector PDF in portrait and landscape', async () => {
  for (const st of STYLES) {
    const orient = st.defaultOrient ?? 'p';
    const scene = buildGridScene({
      styleId: st.id,
      sizeMm: st.defaultSizeMm ?? 6.35,
      paper: 'a4',
      orient,
      color: st.defaultColor ?? '#93C5FD',
      weight: 0.8,
      major: true,
      header: true,
    });

    assert.ok(scene.commands.length > 0, `No draw commands for ${st.id}`);
    const svg = renderSceneToSvgDocument(scene);
    assert.ok(svg.startsWith('<svg') && svg.endsWith('</svg>'), `Invalid SVG for ${st.id}`);

    const pdfBytes = await generateVectorPdfBytes(scene, st.name);
    const header = Buffer.from(pdfBytes.slice(0, 5)).toString('ascii');
    assert.equal(header, '%PDF-', `Invalid PDF header for ${st.id}`);

    const loaded = await PDFDocument.load(pdfBytes);
    assertPdfPrintScalingNone(loaded, st.id);
    const page = loaded.getPage(0);
    const { width, height } = page.getSize();
    const expW = orient === 'l' ? 297 : 210;
    const expH = orient === 'l' ? 210 : 297;
    assert.ok(Math.abs(width - expW * MM_TO_PT) < 0.01, `A4 width mismatch for ${st.id}: ${width}`);
    assert.ok(Math.abs(height - expH * MM_TO_PT) < 0.01, `A4 height mismatch for ${st.id}: ${height}`);
  }
});

test('all 23 prebuilt static PDFs (including 10-page Teacher Pack) and 7 preview PNGs exist with exact sizes', async () => {
  const root = process.cwd();
  const p0 = getAllPresetPages().filter((p) => p.tier === 'P0');
  const checkedPdfs = [];

  for (const preset of p0) {
    assert.ok(existsSync(path.join(root, 'public', preset.previewImage)), `Missing preview ${preset.previewImage}`);
    checkedPdfs.push(
      [preset.staticPdfLetter, 612, 792, 1],
      [preset.staticPdfA4, 210 * MM_TO_PT, 297 * MM_TO_PT, 1],
    );
  }

  checkedPdfs.push(
    ['/pdfs/print-calibration-50mm-letter.pdf', 612, 792, 1],
    ['/pdfs/print-calibration-50mm-a4.pdf', 210 * MM_TO_PT, 297 * MM_TO_PT, 1],
    ['/pdfs/quarter-inch-full-page-letter.pdf', 612, 792, 1],
    ['/pdfs/coordinate-plane-blank-letter.pdf', 612, 792, 1],
    ['/pdfs/coordinate-plane-1st-quadrant-letter.pdf', 612, 792, 1],
    ['/pdfs/coordinate-plane-6-per-page-letter.pdf', 612, 792, 1],
    ['/pdfs/numbered-grid-letter.pdf', 612, 792, 1],
    ['/pdfs/dot-grid-paper-quarter-inch-letter.pdf', 612, 792, 1],
    ['/pdfs/coordinate-plane-teacher-pack-letter.pdf', 612, 792, 10],
  );

  assert.equal(checkedPdfs.length, 23);

  for (const [relPath, expW, expH, expPages] of checkedPdfs) {
    const fullPath = path.join(root, 'public', relPath);
    assert.ok(existsSync(fullPath), `Missing static PDF ${relPath}`);
    const doc = await PDFDocument.load(readFileSync(fullPath));
    assert.equal(doc.getPageCount(), expPages, `${relPath} page count ${doc.getPageCount()} != ${expPages}`);
    assertPdfPrintScalingNone(doc, relPath);
    for (let pi = 0; pi < expPages; pi++) {
      const page = doc.getPage(pi);
      const media = page.getMediaBox();
      const crop = page.getCropBox();
      const trim = page.getTrimBox();
      assert.ok(Math.abs(media.width - expW) < 0.005, `${relPath} p${pi + 1} MediaBox width ${media.width} != ${expW}`);
      assert.ok(Math.abs(media.height - expH) < 0.005, `${relPath} p${pi + 1} MediaBox height ${media.height} != ${expH}`);
      assert.ok(Math.abs(crop.width - expW) < 0.005 && Math.abs(crop.height - expH) < 0.005, `${relPath} p${pi + 1} CropBox mismatch`);
      assert.ok(Math.abs(trim.width - expW) < 0.005 && Math.abs(trim.height - expH) < 0.005, `${relPath} p${pi + 1} TrimBox mismatch`);
    }
  }
});

test('digital tablet & E-Ink presets, 3mm/4mm spacing, and opacity blending generate valid vector PDFs', async () => {
  assert.equal(blendWithWhite('#1E293B', 1), '#1E293B');
  const faded = blendWithWhite('#000000', 0.5);
  assert.equal(faded, '#808080', `Expected #808080 at 50% opacity, got ${faded}`);

  for (const paper of ['remarkable', 'supernote', 'scribe', 'ipad']) {
    for (const sizeMm of [3, 4]) {
      const scene = buildGridScene({
        styleId: 'dot',
        sizeMm,
        paper,
        orient: 'p',
        color: '#1E293B',
        opacity: 0.75,
        weight: 0.85,
        major: false,
        header: false,
      });
      assert.ok(scene.commands.length > 200, `${paper} ${sizeMm}mm should draw dense dot matrix`);
      const pdfBytes = await generateVectorPdfBytes(scene, `${paper}-${sizeMm}mm`);
      const doc = await PDFDocument.load(pdfBytes);
      assertPdfPrintScalingNone(doc, `${paper}-${sizeMm}mm`);
      const media = doc.getPage(0).getMediaBox();
      assert.ok(Math.abs(media.width - PAPERS[paper].widthMm * MM_TO_PT) < 0.01);
      assert.ok(Math.abs(media.height - PAPERS[paper].heightMm * MM_TO_PT) < 0.01);
    }
  }
});

test('2-Up A5 and Half-Letter cut-sheets produce landscape PDFs with exact center cut line and clipped halves', async () => {
  for (const [paper, expW, expH] of [
    ['a4', 297, 210],
    ['letter', 279.4, 215.9],
  ]) {
    for (const styleId of ['dot', 'square', 'iso']) {
      const scene = buildGridScene({
        styleId,
        sizeMm: 5,
        paper,
        orient: 'p',
        color: '#93C5FD',
        opacity: 0.6,
        weight: 0.85,
        major: true,
        header: false,
        twoUpA5: true,
      });
      assert.equal(scene.widthMm, expW);
      assert.equal(scene.heightMm, expH);
      const midX = Math.round((expW / 2) * 10000) / 10000;
      const cutLine = scene.commands.find(
        (c) => c.kind === 'line' && Math.abs(c.x1 - midX) < 0.001 && Math.abs(c.x2 - midX) < 0.001 && c.dashMm,
      );
      assert.ok(cutLine, `Missing dashed center cut line for 2-Up ${paper} ${styleId}`);
      // Ensure no diagonal line crosses the center cut line
      const crossing = scene.commands.filter(
        (c) => c.kind === 'line' && ((c.x1 < midX - 0.1 && c.x2 > midX + 0.1) || (c.x2 < midX - 0.1 && c.x1 > midX + 0.1)),
      );
      assert.equal(crossing.length, 0, `Lines crossed center cut line on 2-Up ${paper} ${styleId}`);
    }
  }
});

test('duplex mirror binding margins alternate left/right across odd and even pages in compact PDF', async () => {
  const base = {
    styleId: 'square',
    sizeMm: 6.35,
    paper: 'letter',
    orient: 'p',
    color: '#93C5FD',
    weight: 0.85,
    major: true,
    header: false,
    bindingMargin: true,
    duplexMirror: true,
    marginMm: 12.7,
  };
  const oddScene = buildGridScene({ ...base, bindingSide: 'left' });
  const evenScene = buildGridScene({ ...base, bindingSide: 'right' });

  assert.ok(Math.abs(oddScene.clipBox.x - 27.7) < 0.001, `Odd page left margin should be 27.7 mm, got ${oddScene.clipBox.x}`);
  assert.ok(Math.abs(evenScene.clipBox.x - 12.7) < 0.001, `Even page left margin should be 12.7 mm, got ${evenScene.clipBox.x}`);
  const evenRightMargin = evenScene.widthMm - (evenScene.clipBox.x + evenScene.clipBox.w);
  assert.ok(Math.abs(evenRightMargin - 27.7) < 0.001, `Even page right margin should be 27.7 mm, got ${evenRightMargin}`);

  const pdfBytes = await generateVectorPdfBytes(oddScene, 'Duplex Mirror 6p', 6, evenScene);
  const doc = await PDFDocument.load(pdfBytes);
  assert.equal(doc.getPageCount(), 6);
  assertPdfPrintScalingNone(doc, 'Duplex Mirror 6p');
  assert.ok(pdfBytes.length < 25000, `Expected compact 6-page duplex PDF < 25 KB, got ${pdfBytes.length}`);
});

test('coord20 (-20 to 20) and coordtrig (-2pi to 2pi) render valid SVG and WinAnsi-safe PDFs', async () => {
  const c20 = buildGridScene({
    styleId: 'coord20',
    sizeMm: 5,
    paper: 'letter',
    orient: 'p',
    color: '#93C5FD',
    weight: 0.85,
    major: true,
    header: true,
    quadrantLabels: true,
  });
  assert.equal(c20.info, '-20 to 20 · 40 × 40 plane');
  assert.ok(c20.commands.some((c) => c.kind === 'text' && c.text === '15'));
  assert.ok(c20.commands.some((c) => c.kind === 'text' && c.text === '-15'));
  assert.ok(c20.commands.some((c) => c.kind === 'text' && c.text === 'I'));
  assert.ok(c20.commands.some((c) => c.kind === 'text' && c.text === 'IV'));
  const c20Pdf = await generateVectorPdfBytes(c20, 'Coord20');
  const c20Doc = await PDFDocument.load(c20Pdf);
  assertPdfPrintScalingNone(c20Doc, 'Coord20');

  const trig = buildGridScene({
    styleId: 'coordtrig',
    sizeMm: 6.35,
    paper: 'letter',
    orient: 'p',
    color: '#93C5FD',
    weight: 0.85,
    major: true,
    header: true,
  });
  assert.ok(trig.commands.some((c) => c.kind === 'text' && c.text === '3π/2'));
  const trigSvg = renderSceneToSvgDocument(trig);
  assert.ok(trigSvg.includes('3π/2'), 'SVG should retain Unicode π label');
  // PDF must not throw WinAnsi encoding error on Unicode π or minus
  const trigPdf = await generateVectorPdfBytes(trig, 'CoordTrig');
  const trigDoc = await PDFDocument.load(trigPdf);
  assertPdfPrintScalingNone(trigDoc, 'CoordTrig');
});

test('multi-page poster tiling (2x2 and 3x2) produces exact tiled scenes with trim marks and valid multi-page PDF', async () => {
  for (const [cols, rows] of [
    [2, 2],
    [3, 2],
  ]) {
    const scenes = buildPosterTileScenes(
      {
        styleId: 'square',
        sizeMm: 25.4,
        paper: 'letter',
        orient: 'p',
        color: '#93C5FD',
        weight: 0.85,
        major: true,
        header: false,
      },
      cols,
      rows,
    );
    assert.equal(scenes.length, cols * rows);
    for (let i = 0; i < scenes.length; i++) {
      assert.equal(scenes[i].widthMm, 215.9);
      assert.equal(scenes[i].heightMm, 279.4);
      assert.ok(
        scenes[i].commands.some((c) => c.kind === 'text' && c.text.includes('Row ')),
        `Tile ${i + 1} missing Row/Col alignment footer`,
      );
    }
    const pdfBytes = await generateMultiPagePdfBytes(scenes, `Poster ${cols}x${rows}`);
    const doc = await PDFDocument.load(pdfBytes);
    assert.equal(doc.getPageCount(), cols * rows);
    assertPdfPrintScalingNone(doc, `Poster ${cols}x${rows}`);
    const mb = doc.getPage(0).getMediaBox();
    assert.ok(Math.abs(mb.width - 612) < 0.01 && Math.abs(mb.height - 792) < 0.01);
  }
});

test('hyperlinked E-Ink & GoodNotes notebook PDF embeds exact device ratio, PrintScaling /None, and real /Link annotations', async () => {
  for (const [device, template, tabSide] of [
    ['remarkable2', 'dot5', 'right'],
    ['rmpp', 'cornell', 'left'],
    ['ipad', 'iso', 'right'],
  ]) {
    const bytes = await generateHyperlinkedNotebookPdfBytes({
      device,
      template,
      title: '2027 Field Notebook',
      subtitle: 'Minimalist E-Ink Grid',
      sectionCount: 8,
      pagesPerSection: 4,
      sectionTitles: ['Inbox', 'Projects', 'Meetings', 'Daily', 'Ideas', 'Reading', 'Goals', 'Archive'],
      tabSide,
      lineColor: '#475569',
      accentColor: '#0F172A',
    });

    const doc = await PDFDocument.load(bytes);
    assert.equal(doc.getPageCount(), 34, `Expected 2 + 8*4 = 34 pages for ${device}`);
    assertPdfPrintScalingNone(doc, `hyperlinked-${device}`);

    const dev = EINK_DEVICES[device];
    const mb = doc.getPage(0).getMediaBox();
    assert.ok(Math.abs(mb.width - dev.widthMm * MM_TO_PT) < 0.02, `${device} width mismatch: ${mb.width}`);
    assert.ok(Math.abs(mb.height - dev.heightMm * MM_TO_PT) < 0.02, `${device} height mismatch: ${mb.height}`);

    // Verify Cover has 1 clickable Link annotation (Open Master Index)
    const coverAnnots = doc.getPage(0).node.lookup(PDFName.of('Annots'));
    assert.ok(coverAnnots instanceof PDFArray && coverAnnots.size() === 1, `${device} Cover should have 1 Link annotation`);

    // Verify Master Index has 9 sidebar tabs + 8 section rows + 1 back-to-cover link = 18 Links
    const indexAnnots = doc.getPage(1).node.lookup(PDFName.of('Annots'));
    assert.ok(indexAnnots instanceof PDFArray && indexAnnots.size() === 18, `${device} Index should have 18 Links, got ${indexAnnots?.size?.()}`);

    // Verify a middle section page has 9 sidebar tabs + Index + Prev + Next = 12 Links
    const midAnnots = doc.getPage(5).node.lookup(PDFName.of('Annots'));
    assert.ok(midAnnots instanceof PDFArray && midAnnots.size() === 12, `${device} Section page should have 12 Links, got ${midAnnots?.size?.()}`);
  }

  // Stress test: 122-page 3mm fine dot grid hyperlinked PDF must stay compact (< 700 KB) via shared Form XObject
  const heavyBytes = await generateHyperlinkedNotebookPdfBytes({
    device: 'remarkable2',
    template: 'dot3',
    title: '122p E-Ink Test',
    subtitle: 'Zero Lag Check',
    sectionCount: 12,
    pagesPerSection: 10,
    sectionTitles: Array.from({ length: 12 }, (_, i) => `Section ${i + 1}`),
    tabSide: 'right',
    lineColor: '#475569',
    accentColor: '#0F172A',
  });
  const heavyDoc = await PDFDocument.load(heavyBytes);
  assert.equal(heavyDoc.getPageCount(), 122);
  assert.ok(heavyBytes.byteLength < 700_000, `122-page dot3 hyperlinked PDF too large: ${heavyBytes.byteLength} B`);
});

test('unitcircle worksheet with custom headerTitle and numbered hex crawl (0101) render valid vector PDFs', async () => {
  const uc = buildGridScene({
    styleId: 'unitcircle',
    sizeMm: 6.35,
    paper: 'letter',
    orient: 'p',
    color: '#1E293B',
    weight: 1.05,
    major: true,
    header: true,
    headerTitle: 'Pre-Calculus Unit 3 Quiz',
  });
  assert.ok(uc.commands.some((c) => c.kind === 'text' && c.text === 'Pre-Calculus Unit 3 Quiz'));
  assert.ok(uc.commands.some((c) => c.kind === 'text' && c.text === 'Name'));
  assert.ok(uc.commands.some((c) => c.kind === 'text' && c.text === 'Date'));
  assert.ok(uc.commands.some((c) => c.kind === 'text' && c.text === '( ___ , ___ )'));
  const ucPdf = await generateVectorPdfBytes(uc, 'Unit Circle Quiz');
  const ucDoc = await PDFDocument.load(ucPdf);
  assertPdfPrintScalingNone(ucDoc, 'Unit Circle Quiz');

  const hex = buildGridScene({
    styleId: 'hex',
    sizeMm: 25.4,
    paper: 'letter',
    orient: 'p',
    color: '#64748B',
    weight: 0.9,
    major: true,
    header: false,
    hexCoords: true,
  });
  assert.ok(hex.commands.some((c) => c.kind === 'text' && c.text === '0101'), 'Missing 0101 hex crawl coordinate');
  const hexPdf = await generateVectorPdfBytes(hex, 'Hex Crawl 0101');
  const hexDoc = await PDFDocument.load(hexPdf);
  assertPdfPrintScalingNone(hexDoc, 'Hex Crawl 0101');
});

test('regression guards: unitcircle margin bounds, hex poster polygon culling, and coordmulti 6-up planes', () => {
  // 1. Unit Circle outer labels stay comfortably inside printable margins on US Letter
  const uc = buildGridScene({
    styleId: 'unitcircle',
    sizeMm: 6.35,
    paper: 'letter',
    orient: 'p',
    color: '#1E293B',
    weight: 1.05,
    major: true,
    header: true,
  });
  const outerLabels = uc.commands.filter((c) => c.kind === 'text' && c.text === '( ___ , ___ )');
  assert.equal(outerLabels.length, 16, 'Unit circle should have exactly 16 coordinate blanks');
  for (const lbl of outerLabels) {
    assert.ok(lbl.x >= uc.clipBox.x + 14, `Unit circle label too close to left edge: ${lbl.x} vs ${uc.clipBox.x}`);
    assert.ok(lbl.x <= uc.clipBox.x + uc.clipBox.w - 14, `Unit circle label too close to right edge: ${lbl.x} vs ${uc.clipBox.x + uc.clipBox.w}`);
  }

  // 2. Hex poster tiling culls off-tile polygons and preserves clip: true on tile polygons
  const hexTiles = buildPosterTileScenes(
    {
      styleId: 'hex',
      sizeMm: 25.4,
      paper: 'letter',
      orient: 'p',
      color: '#64748B',
      weight: 0.9,
      major: true,
      header: false,
      hexCoords: true,
    },
    2,
    2,
  );
  assert.equal(hexTiles.length, 4);
  for (let i = 0; i < 4; i++) {
    const polys = hexTiles[i].commands.filter((c) => c.kind === 'polygon');
    assert.ok(polys.length > 20 && polys.length < 180, `Tile ${i + 1} polygon count unexpected (culling check): ${polys.length}`);
    assert.ok(polys.every((p) => p.clip === true), `Tile ${i + 1} hex polygons must keep clip: true`);
  }

  // 3. coordmulti renders 6 mini coordinate planes (not fallback square grid)
  const sixUp = buildGridScene({
    styleId: 'coordmulti',
    sizeMm: 5,
    paper: 'letter',
    orient: 'p',
    color: '#1E293B',
    weight: 1,
    major: true,
    header: true,
  });
  assert.ok(sixUp.info.includes('6'), `Expected 6-up coordinate plane info, got: ${sixUp.info}`);
});

test('separate Name and Date placement (top/bottom, left/right) and mutual-exclusion collision guard', () => {
  const base = {
    styleId: 'square',
    sizeMm: 6.35,
    paper: 'letter',
    orient: 'p',
    color: '#93C5FD',
    weight: 0.85,
    major: true,
    header: false,
  };

  // Name only (top-right)
  const nameOnly = buildGridScene({ ...base, showName: true, showDate: false, namePos: 'top-right' });
  const nameCmd = nameOnly.commands.find((c) => c.kind === 'text' && c.text === 'Name');
  assert.ok(nameCmd && nameCmd.x > nameOnly.widthMm / 2 && nameCmd.y < 30, 'Name should render at top-right');
  assert.equal(nameOnly.commands.some((c) => c.kind === 'text' && c.text === 'Date'), false, 'Date should not render');

  // Date only (bottom-left)
  const dateOnly = buildGridScene({ ...base, showName: false, showDate: true, datePos: 'bottom-left' });
  const dateCmd = dateOnly.commands.find((c) => c.kind === 'text' && c.text === 'Date');
  assert.ok(dateCmd && dateCmd.x < dateOnly.widthMm / 2 && dateCmd.y > dateOnly.heightMm - 25, 'Date should render at bottom-left');
  assert.equal(dateOnly.commands.some((c) => c.kind === 'text' && c.text === 'Name'), false, 'Name should not render');

  // Mutual exclusion guard: if both are set to bottom-left, Date auto-resolves to bottom-right
  const conflict = buildGridScene({
    ...base,
    showName: true,
    showDate: true,
    namePos: 'bottom-left',
    datePos: 'bottom-left',
  });
  const cName = conflict.commands.find((c) => c.kind === 'text' && c.text === 'Name');
  const cDate = conflict.commands.find((c) => c.kind === 'text' && c.text === 'Date');
  assert.ok(cName && cDate, 'Both Name and Date should render');
  assert.ok(cName.x < conflict.widthMm / 2 && cDate.x > conflict.widthMm / 2, 'Name and Date must never collide in same corner');
  assert.ok(cName.y > conflict.heightMm - 25 && cDate.y > conflict.heightMm - 25, 'Both should stay on bottom edge');

  // Pre-filled Name & Date values align directly on top of their respective underlines
  const prefilled = buildGridScene({
    ...base,
    showName: true,
    showDate: true,
    namePos: 'top-left',
    datePos: 'top-right',
    nameValue: 'Alex Chen',
    dateValue: 'Dec 9, 2026',
  });
  const nVal = prefilled.commands.find((c) => c.kind === 'text' && c.text === 'Alex Chen');
  const dVal = prefilled.commands.find((c) => c.kind === 'text' && c.text === 'Dec 9, 2026');
  const nLbl = prefilled.commands.find((c) => c.kind === 'text' && c.text === 'Name');
  const dLbl = prefilled.commands.find((c) => c.kind === 'text' && c.text === 'Date');
  assert.ok(nVal && nLbl && nVal.x > nLbl.x + 10 && Math.abs(nVal.y - nLbl.y) < 0.2, 'Name value must sit right on the Name underline');
  assert.ok(dVal && dLbl && dVal.x > dLbl.x + 8 && Math.abs(dVal.y - dLbl.y) < 0.2, 'Date value must sit right on the Date underline');
});

test('static template thumbnails exist for every style and preset page (no inline SVG bloat)', () => {
  const thumbDir = path.join(process.cwd(), 'public', 'thumbs');
  for (const st of STYLES) {
    for (const kind of ['gallery', 'library']) {
      const file = path.join(thumbDir, `style-${st.id}-${kind}.svg`);
      assert.ok(existsSync(file), `missing ${file} — run npm run thumbs`);
      assert.match(readFileSync(file, 'utf8').slice(0, 80), /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
    }
  }
  for (const p of getAllPresetPages()) {
    assert.ok(existsSync(path.join(thumbDir, `related-${p.slug}.svg`)), `missing related-${p.slug}.svg — run npm run thumbs`);
  }
});

test('all Mystery Picture worksheets generate valid 2-page PDFs (Student + Answer Key) with /PrintScaling /None', async () => {
  const { MYSTERY_PICTURES, buildMysteryPictureScenes } = require('../.tmp-test/index.js');
  assert.ok(MYSTERY_PICTURES.length >= 5);
  for (const pic of MYSTERY_PICTURES) {
    const { student, answer } = buildMysteryPictureScenes(pic.id, 'letter');
    assert.ok(student.commands.length > 40);
    assert.ok(answer.commands.length > student.commands.length);
    const bytes = await generateMultiPagePdfBytes([student, answer], `Mystery ${pic.name}`);
    const doc = await PDFDocument.load(bytes);
    assert.equal(doc.getPageCount(), 2);
    assertPdfPrintScalingNone(doc, `mystery-${pic.id}`);
  }
});

test('multiplication chart engine: 100->21 magic filter, 2-Up/4-Up layouts, missed-facts 2p PDF, and 6-page bundle', async () => {
  const {
    DEFAULT_MULT_CONFIG,
    countRemainingFacts,
    buildMultiplicationChartScene,
    buildMultiplicationBundleScenes,
    buildMissedFactsWorksheetScenes,
  } = require('../.tmp-test/index.js');

  const stats10 = countRemainingFacts(10, [1, 2, 5, 10], true);
  assert.equal(stats10.total, 100);
  assert.equal(stats10.remaining, 21);
  assert.equal(stats10.eliminatedPct, 79);

  const stats12 = countRemainingFacts(12, [1, 2, 5, 10], true);
  assert.equal(stats12.total, 144);
  assert.equal(stats12.remaining, 36);
  assert.equal(stats12.eliminatedPct, 75);

  // Verify 2-Up landscape, 4-Up portrait, 20x20, and Equivalent Fractions
  const s2up = buildMultiplicationChartScene({ ...DEFAULT_MULT_CONFIG, layout: '2up', theme: 'zebra' });
  assert.ok(s2up.widthMm > s2up.heightMm, '2-Up half-page must be landscape');
  const s4up = buildMultiplicationChartScene({ ...DEFAULT_MULT_CONFIG, layout: '4up', size: 12 });
  assert.ok(s4up.heightMm > s4up.widthMm, '4-Up desk cards must be portrait');
  const s20 = buildMultiplicationChartScene({ ...DEFAULT_MULT_CONFIG, size: 20, fractionRows: [2, 3] });
  assert.ok(s20.commands.length > 400);

  // 6-Page Classroom Bundle PDF
  const bundleScenes = buildMultiplicationBundleScenes('letter');
  assert.equal(bundleScenes.length, 6);
  const bundleBytes = await generateMultiPagePdfBytes(bundleScenes, 'Multiplication 6-Page Bundle');
  const bundleDoc = await PDFDocument.load(bundleBytes);
  assert.equal(bundleDoc.getPageCount(), 6);
  assertPdfPrintScalingNone(bundleDoc, 'multiplication-6page-bundle');

  // Missed-Facts 2-Page Custom Practice PDF (+ Answer Key)
  const { student, answer } = buildMissedFactsWorksheetScenes(['7x8', '6x7', '8x9'], 12, 'a4');
  const missedBytes = await generateMultiPagePdfBytes([student, answer], 'Missed Facts Practice');
  const missedDoc = await PDFDocument.load(missedBytes);
  assert.equal(missedDoc.getPageCount(), 2);
  assertPdfPrintScalingNone(missedDoc, 'multiplication-missed-facts');

  // Include 0 (0-12 = 169 facts), typographic '×' corner, and 4-Strip Bookmarks layout
  const stats0 = countRemainingFacts(12, [], false, true);
  assert.equal(stats0.total, 169);
  const sZero = buildMultiplicationChartScene({ ...DEFAULT_MULT_CONFIG, size: 12, includeZero: true });
  assert.ok(sZero.commands.some((c) => c.kind === 'text' && c.text === '×'), 'Corner must use typographic ×');
  assert.ok(sZero.commands.some((c) => c.kind === 'text' && c.text === '0'), 'Zero row/col must render 0');
  const sBm = buildMultiplicationChartScene({ ...DEFAULT_MULT_CONFIG, layout: 'bookmarks', theme: 'rainbow' });
  assert.ok(sBm.heightMm > sBm.widthMm, 'Bookmarks 4-strip sheet must be portrait');
  const bmCutLines = sBm.commands.filter((c) => c.kind === 'line' && c.dashMm && Math.abs(c.x1 - c.x2) < 1e-6);
  assert.equal(bmCutLines.length, 3, '4 bookmark strips require exactly 3 vertical cut lines');
  const bmPdf = await generateVectorPdfBytes(sBm, 'Multiplication Bookmarks');
  assertPdfPrintScalingNone(await PDFDocument.load(bmPdf), 'multiplication-bookmarks');
});

test('Wave 1 precision upgrades: vernier 1mm/1-8in calibration ticks, coord origin 0 halo, punch rings, and Q1 mystery pictures', async () => {
  const { MYSTERY_PICTURES, buildMysteryPictureScenes } = require('../.tmp-test/index.js');

  // Vernier calibration ticks: 51 vertical ticks on 50mm bar + 9 vertical ticks on 1-inch bar
  const cal = buildGridScene({
    styleId: 'square',
    sizeMm: 6.35,
    paper: 'letter',
    orient: 'p',
    color: '#93C5FD',
    weight: 0.8,
    major: true,
    header: false,
    calibration: true,
  });
  const calVertTicks = cal.commands.filter(
    (c) =>
      c.kind === 'line' &&
      Math.abs(c.x1 - c.x2) < 1e-6 &&
      (c.color === '#475569' || c.color === '#64748B') &&
      Math.abs(c.y2 - c.y1) <= 2.3,
  );
  assert.equal(calVertTicks.length, 60, `Expected 51 (1mm) + 9 (1/8") = 60 vernier ticks, got ${calVertTicks.length}`);

  // Coordinate plane origin 0 + white halo rectangles
  const c10 = buildGridScene({
    styleId: 'coord10',
    sizeMm: 6.35,
    paper: 'letter',
    orient: 'p',
    color: '#93C5FD',
    weight: 0.8,
    major: true,
    header: false,
  });
  assert.ok(c10.commands.some((c) => c.kind === 'text' && c.text === '0'), 'coord10 must label origin 0');
  assert.ok(c10.commands.some((c) => c.kind === 'rect' && c.fill === '#FFFFFF'), 'coord10 must include white label halos');

  // US Letter 3-hole punch rings vs ISO A4 2-hole punch rings (and right-edge duplex mirror)
  const us3 = buildGridScene({
    styleId: 'square',
    sizeMm: 6.35,
    paper: 'letter',
    orient: 'p',
    color: '#93C5FD',
    weight: 0.8,
    major: true,
    header: false,
    bindingMargin: true,
    bindingSide: 'left',
  });
  const usRings = us3.commands.filter((c) => c.kind === 'circle' && c.r === 3 && c.stroke === '#CBD5E1');
  assert.equal(usRings.length, 3, 'US Letter binding margin must render 3 standard punch rings');
  assert.ok(Math.abs(usRings[1].cy - usRings[0].cy - 107.95) < 0.01, 'US 3-hole spacing must be exact 107.95 mm (4.25 in)');

  const a4Mirror = buildGridScene({
    styleId: 'square',
    sizeMm: 5,
    paper: 'a4',
    orient: 'p',
    color: '#93C5FD',
    weight: 0.8,
    major: true,
    header: false,
    bindingMargin: true,
    bindingSide: 'right',
  });
  const a4Rings = a4Mirror.commands.filter((c) => c.kind === 'circle' && c.r === 3 && c.stroke === '#CBD5E1');
  assert.equal(a4Rings.length, 2, 'ISO A4 binding margin must render 2 ISO 838 punch rings');
  assert.ok(Math.abs(a4Rings[1].cy - a4Rings[0].cy - 80) < 0.01, 'ISO 838 spacing must be exact 80 mm');
  assert.ok(a4Rings[0].cx > 195, 'Right-side duplex binding must mirror punch rings to right edge');

  // Quadrant 1 positive-only Mystery Pictures
  const q1Pics = MYSTERY_PICTURES.filter((p) => p.quadrantMode === 'q1');
  assert.ok(q1Pics.length >= 2, 'Must include at least 2 Quadrant 1 positive-only Mystery Pictures');
  for (const p of q1Pics) {
    for (const sh of p.shapes) {
      for (const [x, y] of sh.points) {
        assert.ok(x >= 0 && y >= 0, `Q1 picture ${p.id} must have strictly non-negative coords, got (${x}, ${y})`);
      }
    }
    const { student, answer } = buildMysteryPictureScenes(p.id, 'letter');
    const doc = await PDFDocument.load(await generateMultiPagePdfBytes([student, answer], p.name));
    assert.equal(doc.getPageCount(), 2);
    assertPdfPrintScalingNone(doc, `q1-mystery-${p.id}`);
  }
});

test('Wave 2 precision tools: 1:1 Printable Ruler & 180° Protractor, Hundreds Chart, Number Line, and 240mm Fraction Wall', async () => {
  const {
    DEFAULT_RULER_CONFIG,
    buildPrintableRulerScene,
    DEFAULT_HUNDREDS_CONFIG,
    buildHundredsChartScene,
    isPrimeNumber,
    DEFAULT_NUMBER_LINE_CONFIG,
    buildNumberLineScene,
    DEFAULT_FRACTION_STRIPS_CONFIG,
    buildFractionStripsScene,
  } = require('../.tmp-test/index.js');

  // 1. Printable Ruler & 180° Protractor (all 3 modes + 85.60 mm credit-card verification box)
  for (const mode of ['4up-dual', 'tape-12in', 'protractor-2up']) {
    const scene = buildPrintableRulerScene({ ...DEFAULT_RULER_CONFIG, mode, paper: 'letter' });
    const cardBox = scene.commands.find((c) => c.kind === 'rect' && Math.abs(c.w - 85.6) < 0.001);
    assert.ok(cardBox, `${mode} must include exact 85.60 mm ISO ID-1 credit-card calibration check box`);
    const svg = renderSceneToSvgDocument(scene);
    assert.ok(svg.startsWith('<svg') && svg.endsWith('</svg>'));
    const bytes = await generateVectorPdfBytes(scene, `Ruler ${mode}`);
    const doc = await PDFDocument.load(bytes);
    assertPdfPrintScalingNone(doc, `ruler-${mode}`);
  }

  // 2. Hundreds Chart (1-100, 1-120, Primes highlighter, and 2-page Fill-in Quiz + Answer Key)
  assert.equal(isPrimeNumber(2), true);
  assert.equal(isPrimeNumber(97), true);
  assert.equal(isPrimeNumber(1), false);
  assert.equal(isPrimeNumber(100), false);
  const h120 = buildHundredsChartScene({ ...DEFAULT_HUNDREDS_CONFIG, maxNum: 120, skipHighlight: 'primes' });
  assert.ok(h120.commands.some((c) => c.kind === 'text' && c.text === '120'), '1-120 chart must include 120');
  const hQuiz = buildHundredsChartScene({ ...DEFAULT_HUNDREDS_CONFIG, mode: 'quiz', quizMissingPct: 50 }, { isAnswerKey: false });
  const hKey = buildHundredsChartScene({ ...DEFAULT_HUNDREDS_CONFIG, mode: 'quiz', quizMissingPct: 50 }, { isAnswerKey: true });
  const hDoc = await PDFDocument.load(await generateMultiPagePdfBytes([hQuiz, hKey], 'Hundreds Quiz'));
  assert.equal(hDoc.getPageCount(), 2);
  assertPdfPrintScalingNone(hDoc, 'hundreds-quiz-2p');

  // 3. Number Line (integers, negatives with blue 0 dot, fractions, blank)
  for (const preset of ['0-20', '-20-20', 'frac-8', 'frac-10', 'blank']) {
    const nl = buildNumberLineScene({ ...DEFAULT_NUMBER_LINE_CONFIG, preset, linesPerPage: 6 });
    assert.ok(nl.commands.length > 30, `Number line ${preset} too sparse`);
    const doc = await PDFDocument.load(await generateVectorPdfBytes(nl, `NumberLine ${preset}`));
    assertPdfPrintScalingNone(doc, `number-line-${preset}`);
  }

  // 4. Fraction Wall / Strips (exact 240.0000 mm alignment across all 9 denominators)
  for (const mode of ['color', 'decimals', 'bw', 'blank']) {
    const fs = buildFractionStripsScene({ ...DEFAULT_FRACTION_STRIPS_CONFIG, mode, paper: 'letter' });
    const wholeRect = fs.commands.find((c) => c.kind === 'rect' && Math.abs(c.w - 240) < 0.0001);
    const twelfthRects = fs.commands.filter((c) => c.kind === 'rect' && Math.abs(c.w - 20) < 0.0001);
    assert.ok(wholeRect, `Fraction wall (${mode}) must have exact 240.0000 mm 1 Whole bar`);
    assert.equal(twelfthRects.length, 12, `Fraction wall (${mode}) must have 12 exact 20.0000 mm twelfth tiles`);
    const doc = await PDFDocument.load(await generateVectorPdfBytes(fs, `Fractions ${mode}`));
    assertPdfPrintScalingNone(doc, `fraction-strips-${mode}`);
  }
});

test('SEO integrity guard: zero 404 /previews/*.png references and zero broken /guides/* internal links across src/', async () => {
  const { readdirSync } = await import('node:fs');
  const root = process.cwd();
  const srcRoot = path.join(root, 'src');
  const files = [];
  const walk = (dir) => {
    for (const ent of readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (/\.(ts|tsx)$/.test(ent.name)) files.push(full);
    }
  };
  walk(srcRoot);

  // Extract valid guide slugs from src/lib/guides.ts
  const guidesSrc = readFileSync(path.join(srcRoot, 'lib', 'guides.ts'), 'utf8');
  const validGuideSlugs = new Set([...guidesSrc.matchAll(/slug:\s*'([^']+)'/g)].map((m) => m[1]));
  assert.ok(validGuideSlugs.size >= 7, 'Expected at least 7 guides');

  let checkedPreviews = 0;
  let checkedGuides = 0;
  for (const f of files) {
    const text = readFileSync(f, 'utf8');
    for (const m of text.matchAll(/\/previews\/([a-zA-Z0-9._-]+\.png)/g)) {
      const rel = path.join('public', 'previews', m[1]);
      const full = path.join(root, rel);
      assert.ok(existsSync(full), `Broken preview PNG reference /previews/${m[1]} in ${path.relative(root, f)}`);
      const magic = readFileSync(full).subarray(0, 8);
      assert.deepEqual([...magic], [137, 80, 78, 71, 13, 10, 26, 10], `Invalid PNG signature in ${rel}`);
      checkedPreviews++;
    }
    for (const m of text.matchAll(/href="\/guides\/([a-z0-9-]+)"/g)) {
      assert.ok(
        validGuideSlugs.has(m[1]),
        `Broken internal guide link /guides/${m[1]} in ${path.relative(root, f)}`,
      );
      checkedGuides++;
    }
  }
  assert.ok(checkedPreviews >= 20, `Expected >=20 verified preview PNG refs, found ${checkedPreviews}`);
  assert.ok(checkedGuides >= 8, `Expected >=8 verified guide links, found ${checkedGuides}`);
});
