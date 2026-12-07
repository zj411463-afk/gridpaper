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
  renderSceneToSvgDocument,
  generateVectorPdfBytes,
  MM_TO_PT,
} = require('../.tmp-test/index.js');

test('all 31 styles have unique ids and valid slugs', () => {
  assert.equal(STYLES.length, 31);
  const ids = new Set(STYLES.map((s) => s.id));
  assert.equal(ids.size, 31);
  const nonEmptySlugs = STYLES.map((s) => s.slug).filter(Boolean);
  // semilog and loglog intentionally share /logarithmic-graph-paper
  assert.equal(new Set(nonEmptySlugs).size, nonEmptySlugs.length - 1);
});

test('P0 convergence includes exactly 7 preset pages and valid relatedSlugs', () => {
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

test('major grid interval matches physical inch and cm units', () => {
  assert.equal(getMajorInterval(6.35), 4);
  assert.equal(getMajorInterval(12.7), 2);
  assert.equal(getMajorInterval(3.175), 8);
  assert.equal(getMajorInterval(5.08), 5);
  assert.equal(getMajorInterval(5), 2);
  assert.equal(getMajorInterval(25.4), 0);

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

test('all 31 styles render valid SVG and true-to-scale vector PDF', async () => {
  for (const st of STYLES) {
    const scene = buildGridScene({
      styleId: st.id,
      sizeMm: st.defaultSizeMm ?? 6.35,
      paper: 'a4',
      orient: 'p',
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
    assert.ok(Math.abs(width - 210 * MM_TO_PT) < 0.05, `A4 width mismatch for ${st.id}: ${width}`);
    assert.ok(Math.abs(height - 297 * MM_TO_PT) < 0.05, `A4 height mismatch for ${st.id}: ${height}`);
  }
});

test('all prebuilt static P0 PDFs and preview PNGs exist with exact page sizes', async () => {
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
  assert.ok(existsSync(path.join(root, 'public/pdfs/print-calibration-50mm-letter.pdf')));
  assert.ok(existsSync(path.join(root, 'public/pdfs/print-calibration-50mm-a4.pdf')));
  assert.ok(existsSync(path.join(root, 'public/pdfs/coordinate-plane-blank-letter.pdf')));
  assert.ok(existsSync(path.join(root, 'public/pdfs/coordinate-plane-1st-quadrant-letter.pdf')));
  assert.ok(existsSync(path.join(root, 'public/pdfs/coordinate-plane-6-per-page-letter.pdf')));
  assert.ok(existsSync(path.join(root, 'public/pdfs/dot-grid-paper-quarter-inch-letter.pdf')));
});
