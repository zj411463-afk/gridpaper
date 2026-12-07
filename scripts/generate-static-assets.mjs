import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const {
  getAllPresetPages,
  buildGridScene,
  generateVectorPdfBytes,
  renderSceneToSvgDocument,
} = require('../.tmp-test/index.js');

const root = process.cwd();
const pdfDir = path.join(root, 'public', 'pdfs');
const previewHtmlDir = '/tmp/gp-previews';

mkdirSync(pdfDir, { recursive: true });
mkdirSync(previewHtmlDir, { recursive: true });

const p0Pages = getAllPresetPages().filter((p) => p.tier === 'P0');

for (const preset of p0Pages) {
  for (const paper of ['letter', 'a4']) {
    const scene = buildGridScene({
      styleId: preset.config.styleId ?? 'square',
      sizeMm: preset.config.sizeMm ?? 6.35,
      paper,
      orient: preset.config.orient ?? 'p',
      color: preset.config.color ?? '#93C5FD',
      weight: 0.85,
      major: preset.config.major ?? true,
      header: false,
      calibration: false,
    });
    const bytes = await generateVectorPdfBytes(scene, preset.h1);
    writeFileSync(path.join(pdfDir, `${preset.slug}-${paper}.pdf`), bytes);
  }

  const previewScene = buildGridScene({
    styleId: preset.config.styleId ?? 'square',
    sizeMm: preset.config.sizeMm ?? 6.35,
    paper: preset.config.paper ?? 'letter',
    orient: preset.config.orient ?? 'p',
    color: preset.config.color ?? '#93C5FD',
    weight: 1.05,
    major: preset.config.major ?? true,
    header: false,
    calibration: false,
  });

  const svg = renderSceneToSvgDocument(previewScene, 600, 780);
  writeFileSync(
    path.join(previewHtmlDir, `${preset.slug}.html`),
    `<!doctype html><html><body style="margin:0;background:#fff">${svg}</body></html>`,
  );
}

// Generate 50 mm & 1 in Print Calibration Sheets
const calConfigs = [
  { name: 'print-calibration-50mm-letter.pdf', paper: 'letter', sizeMm: 6.35, title: 'GridPaper Print Calibration Sheet (US Letter 1/4 in)' },
  { name: 'print-calibration-50mm-a4.pdf', paper: 'a4', sizeMm: 10, title: 'GridPaper Print Calibration Sheet (A4 1 cm)' },
];

for (const cal of calConfigs) {
  const scene = buildGridScene({
    styleId: 'square',
    sizeMm: cal.sizeMm,
    paper: cal.paper,
    orient: 'p',
    color: '#93C5FD',
    weight: 0.85,
    major: true,
    header: false,
    calibration: true,
  });
  const bytes = await generateVectorPdfBytes(scene, cal.title);
  writeFileSync(path.join(pdfDir, cal.name), bytes);
}

console.log(`Generated ${p0Pages.length * 2 + calConfigs.length} static PDFs and ${p0Pages.length} preview HTML sheets.`);
