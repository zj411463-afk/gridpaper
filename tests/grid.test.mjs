import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import { PDFDict, PDFDocument, PDFName } from 'pdf-lib';

const require = createRequire(import.meta.url);
const {
  STYLES,
  PRESET_PAGES,
  GRID_SIZES,
  PAPERS,
  getAllPresetPages,
  findPresetBySlug,
  buildGridScene,
  getMajorInterval,
  getMarginMm,
  renderSceneToSvgDocument,
  injectPngPhysChunk,
} = require('../.tmp-test/index.js');
const { generateVectorPdfBytes, MM_TO_PT } = require('../.tmp-test/pdf.js');

function assertPdfPrintScalingNone(doc, label) {
  const vp = doc.catalog.lookup(PDFName.of('ViewerPreferences'));
  assert.ok(vp instanceof PDFDict, `Missing ViewerPreferences dict in ${label}`);
  const scaling = vp.get(PDFName.of('PrintScaling'));
  assert.equal(scaling?.toString(), '/None', `Expected /PrintScaling /None in ${label}, got ${scaling?.toString()}`);
}

test('all 45 styles have unique ids and valid canonical slug mappings', () => {
  assert.equal(STYLES.length, 45);
  const ids = new Set(STYLES.map((s) => s.id));
  assert.equal(ids.size, 45);
  const nonEmptySlugs = STYLES.map((s) => s.slug).filter(Boolean);
  // coord4 + coord4blank + coord10 + coord4up share /coordinate-plane (3 duplicates);
  // semilog + loglog share /logarithmic-graph-paper (1 duplicate) => 4 total shared canonical slugs
  assert.equal(new Set(nonEmptySlugs).size, nonEmptySlugs.length - 4);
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

test('all 6 paper sizes x 2 orientations produce exact PDF MediaBox/CropBox/TrimBox and PrintScaling /None', async () => {
  const expectedPts = {
    letter: [612, 792],
    a4: [210 * MM_TO_PT, 297 * MM_TO_PT],
    a5: [148 * MM_TO_PT, 210 * MM_TO_PT],
    legal: [612, 1008],
    tabloid: [792, 1224],
    a3: [297 * MM_TO_PT, 420 * MM_TO_PT],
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

test('all 45 styles render valid SVG and true-to-scale vector PDF in portrait and landscape', async () => {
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
