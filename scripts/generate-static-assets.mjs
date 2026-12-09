import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const {
  getAllPresetPages,
  buildGridScene,
  renderSceneToSvgDocument,
} = require('../.tmp-test/index.js');
const {
  generateVectorPdfBytes,
  generateMultiPagePdfBytes,
} = require('../.tmp-test/pdf.js');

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

// Generate 50 mm & 1 in Print Calibration Sheets + Coordinate/Dot variant static PDFs
const extraPdfs = [
  { name: 'print-calibration-50mm-letter.pdf', styleId: 'square', paper: 'letter', sizeMm: 6.35, calibration: true, title: 'GridPaper Print Calibration Sheet (US Letter 1/4 in)' },
  { name: 'print-calibration-50mm-a4.pdf', styleId: 'square', paper: 'a4', sizeMm: 10, calibration: true, title: 'GridPaper Print Calibration Sheet (A4 1 cm)' },
  { name: 'quarter-inch-full-page-letter.pdf', styleId: 'square', paper: 'letter', sizeMm: 6.35, marginMm: 3, calibration: false, title: 'Full-Page 1/4 Inch Graph Paper (US Letter 33x43)' },
  { name: 'coordinate-plane-blank-letter.pdf', styleId: 'coord4blank', paper: 'letter', sizeMm: 6.35, calibration: false, title: 'Coordinate Plane Blank X & Y Axis (US Letter)' },
  { name: 'coordinate-plane-1st-quadrant-letter.pdf', styleId: 'coord1', paper: 'letter', sizeMm: 6.35, calibration: false, title: '1st Quadrant Coordinate Plane (US Letter)' },
  { name: 'coordinate-plane-6-per-page-letter.pdf', styleId: 'coordmulti', paper: 'letter', sizeMm: 6.35, calibration: false, title: '6 Coordinate Planes Per Page (US Letter)' },
  { name: 'numbered-grid-letter.pdf', styleId: 'numbered', paper: 'letter', sizeMm: 6.35, calibration: false, title: 'Numbered Graph Paper Rows & Columns (US Letter)' },
  { name: 'dot-grid-paper-quarter-inch-letter.pdf', styleId: 'dot', paper: 'letter', sizeMm: 6.35, color: '#B6C2D2', major: false, calibration: false, title: '1/4 Inch Dot Grid Paper (US Letter)' },
];

for (const item of extraPdfs) {
  const scene = buildGridScene({
    styleId: item.styleId,
    sizeMm: item.sizeMm,
    paper: item.paper,
    orient: 'p',
    color: item.color ?? '#93C5FD',
    weight: 0.85,
    major: item.major ?? true,
    header: false,
    calibration: item.calibration,
    marginMm: item.marginMm,
  });
  const bytes = await generateVectorPdfBytes(scene, item.title);
  writeFileSync(path.join(pdfDir, item.name), bytes);
}

// Generate 10-Page Free Coordinate Plane Teacher Pack PDF (US Letter)
const teacherPackScenes = [
  buildGridScene({ styleId: 'coord4', sizeMm: 6.35, paper: 'letter', orient: 'p', color: '#93C5FD', weight: 0.85, major: true, header: false }),
  buildGridScene({ styleId: 'coord10', sizeMm: 6.35, paper: 'letter', orient: 'p', color: '#93C5FD', weight: 0.85, major: true, header: false, quadrantLabels: true }),
  buildGridScene({ styleId: 'coord10', sizeMm: 6.35, paper: 'letter', orient: 'p', color: '#93C5FD', weight: 0.85, major: true, header: false, quadrantLabels: false }),
  buildGridScene({ styleId: 'coord4blank', sizeMm: 6.35, paper: 'letter', orient: 'p', color: '#93C5FD', weight: 0.85, major: true, header: false }),
  buildGridScene({ styleId: 'coord1', sizeMm: 6.35, paper: 'letter', orient: 'p', color: '#93C5FD', weight: 0.85, major: true, header: false }),
  buildGridScene({ styleId: 'coord4up', sizeMm: 6.35, paper: 'letter', orient: 'p', color: '#93C5FD', weight: 0.85, major: true, header: false }),
  buildGridScene({ styleId: 'coordmulti', sizeMm: 6.35, paper: 'letter', orient: 'p', color: '#93C5FD', weight: 0.85, major: true, header: false }),
  buildGridScene({ styleId: 'numbered', sizeMm: 6.35, paper: 'letter', orient: 'p', color: '#93C5FD', weight: 0.85, major: true, header: false }),
  buildGridScene({ styleId: 'coord4', sizeMm: 5, paper: 'letter', orient: 'p', color: '#93C5FD', weight: 0.85, major: true, header: false }),
  buildGridScene({ styleId: 'coord4', sizeMm: 6.35, paper: 'letter', orient: 'p', color: '#93C5FD', weight: 0.85, major: true, header: true, calibration: true }),
];
const teacherPackBytes = await generateMultiPagePdfBytes(
  teacherPackScenes,
  'GridPaper 10-Page Coordinate Plane Teacher Pack (US Letter)',
);
writeFileSync(path.join(pdfDir, 'coordinate-plane-teacher-pack-letter.pdf'), teacherPackBytes);

console.log(`Generated ${p0Pages.length * 2 + extraPdfs.length + 1} static PDFs (including 10-page Teacher Pack) and ${p0Pages.length} preview HTML sheets.`);
