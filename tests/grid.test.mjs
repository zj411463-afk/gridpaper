import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
import { PDFDocument } from 'pdf-lib';

const require = createRequire(import.meta.url);
const {
  STYLES,
  PRESET_PAGES,
  getAllPresetPages,
  findPresetBySlug,
  buildGridScene,
  renderSceneToSvgDocument,
  generateVectorPdfBytes,
  MM_TO_PT,
} = require('../.tmp-test/index.js');

test('all 31 styles have unique ids and slugs', () => {
  assert.equal(STYLES.length, 31);
  const ids = new Set(STYLES.map((s) => s.id));
  const slugs = new Set(STYLES.map((s) => s.slug));
  assert.equal(ids.size, 31);
  assert.equal(slugs.size, 31);
});

test('all preset pages have unique slugs and valid relatedSlugs', () => {
  const all = getAllPresetPages();
  assert.equal(all.length, PRESET_PAGES.length + STYLES.length);
  const allSlugs = new Set(all.map((p) => p.slug));
  assert.equal(allSlugs.size, all.length);
  for (const page of all) {
    for (const rel of page.relatedSlugs) {
      assert.ok(findPresetBySlug(rel), `Missing related slug ${rel} on ${page.slug}`);
    }
  }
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
