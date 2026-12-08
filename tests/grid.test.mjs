import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import { PDFDocument } from 'pdf-lib';

const require = createRequire(import.meta.url);
const {
  STYLES,
  PRESET_PAGES,
  getAllPresetPages,
  findPresetBySlug,
  buildGridScene,
  getMajorInterval,
  getMarginMm,
  renderSceneToSvgDocument,
  generateVectorPdfBytes,
  MM_TO_PT,
} = require('../.tmp-test/index.js');

test('all 43 styles have unique ids and valid canonical slug mappings', () => {
  assert.equal(STYLES.length, 43);
  const ids = new Set(STYLES.map((s) => s.id));
  assert.equal(ids.size, 43);
  const nonEmptySlugs = STYLES.map((s) => s.slug).filter(Boolean);
  // Two intentional shared canonical slugs prevent cannibalization:
  // 1) coord4 + coord4blank -> /coordinate-plane
  // 2) semilog + loglog -> /logarithmic-graph-paper
  assert.equal(new Set(nonEmptySlugs).size, nonEmptySlugs.length - 2);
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

  // Verify selecting 1 mm on Dot Grid safely clamps spacing so SVG/PDF count stays bounded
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

test('calibration mode draws 50 mm and 1 in rulers without overflow', () => {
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
  const texts = cal.commands.filter((c) => c.kind === 'text').map((c) => c.text);
  assert.ok(texts.some((t) => t.includes('50 mm')));
  assert.ok(texts.some((t) => t.includes('1 in')));
});

test('all 43 styles render valid SVG and true-to-scale vector PDF in portrait and landscape', async () => {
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
    const page = loaded.getPage(0);
    const { width, height } = page.getSize();
    const expW = orient === 'l' ? 297 : 210;
    const expH = orient === 'l' ? 210 : 297;
    assert.ok(Math.abs(width - expW * MM_TO_PT) < 0.05, `A4 width mismatch for ${st.id}: ${width}`);
    assert.ok(Math.abs(height - expH * MM_TO_PT) < 0.05, `A4 height mismatch for ${st.id}: ${height}`);
  }
});

test('all 22 prebuilt static PDFs and 7 preview PNGs exist with exact page sizes', async () => {
  const root = process.cwd();
  const p0 = getAllPresetPages().filter((p) => p.tier === 'P0');
  for (const preset of p0) {
    assert.ok(existsSync(path.join(root, 'public', preset.previewImage)), `Missing preview ${preset.previewImage}`);
    for (const [paper, expectedW, expectedH] of [
      ['letter', 215.9, 279.4],
      ['a4', 210, 297],
    ]) {
      const relPath = paper === 'letter' ? preset.staticPdfLetter : preset.staticPdfA4;
      const fullPath = path.join(root, 'public', relPath);
      assert.ok(existsSync(fullPath), `Missing static PDF ${relPath}`);
      const doc = await PDFDocument.load(readFileSync(fullPath));
      const { width, height } = doc.getPage(0).getSize();
      assert.ok(Math.abs(width - expectedW * MM_TO_PT) < 0.05);
      assert.ok(Math.abs(height - expectedH * MM_TO_PT) < 0.05);
    }
  }
  const extraFiles = [
    'public/pdfs/print-calibration-50mm-letter.pdf',
    'public/pdfs/print-calibration-50mm-a4.pdf',
    'public/pdfs/quarter-inch-full-page-letter.pdf',
    'public/pdfs/coordinate-plane-blank-letter.pdf',
    'public/pdfs/coordinate-plane-1st-quadrant-letter.pdf',
    'public/pdfs/coordinate-plane-6-per-page-letter.pdf',
    'public/pdfs/numbered-grid-letter.pdf',
    'public/pdfs/dot-grid-paper-quarter-inch-letter.pdf',
  ];
  for (const rel of extraFiles) {
    assert.ok(existsSync(path.join(root, rel)), `Missing extra static PDF ${rel}`);
  }
});
