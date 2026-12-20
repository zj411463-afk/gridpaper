#!/usr/bin/env node
/**
 * Generates 11 high-resolution, true-vector PNG previews in public/previews/
 * for Google Images search, Open Graph social cards, and sitemap <image:image>.
 *
 * Run via:
 *   npx tsc --outDir .tmp-test --module commonjs --moduleResolution node --target es2022 --esModuleInterop --skipLibCheck src/lib/grid/index.ts src/lib/grid/pdf.ts src/lib/grid/hyperlinkedPdf.ts && node scripts/generate-tool-previews.mjs && rm -rf .tmp-test
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const {
  buildGridScene,
  buildMultiplicationChartScene,
  buildPrintableRulerScene,
  buildHundredsChartScene,
  buildNumberLineScene,
  buildFractionStripsScene,
  DEFAULT_MULT_CONFIG,
  DEFAULT_RULER_CONFIG,
  DEFAULT_HUNDREDS_CONFIG,
  DEFAULT_NUMBER_LINE_CONFIG,
  DEFAULT_FRACTION_STRIPS_CONFIG,
  renderSceneToSvgDocument,
} = require('../.tmp-test/index.js');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const root = process.cwd();
const outDir = path.join(root, 'public', 'previews');
const tmpDir = '/tmp/mmgrid-tool-previews';

mkdirSync(outDir, { recursive: true });
mkdirSync(tmpDir, { recursive: true });

function renderHtmlToPng(html, outFile, width, height) {
  const htmlPath = path.join(tmpDir, `${path.basename(outFile, '.png')}.html`);
  const pngPath = path.join(outDir, outFile);
  writeFileSync(htmlPath, html, 'utf8');
  execFileSync(
    CHROME,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      `--window-size=${width},${height}`,
      `--screenshot=${pngPath}`,
      `file://${htmlPath}`,
    ],
    { stdio: 'pipe' },
  );
  const sz = statSync(pngPath).size;
  console.log(`  ✓ ${outFile} (${width}x${height}, ${(sz / 1024).toFixed(1)} KB)`);
}

function wrapSceneHtml(scene, width, height) {
  const svg = renderSceneToSvgDocument(scene, width, height);
  return `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;width:${width}px;height:${height}px;overflow:hidden;background:#ffffff;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Helvetica,Arial,sans-serif;}</style></head><body>${svg}</body></html>`;
}

function buildEinkPreviewHtml({ title, subtitle, paperId, styleId, tabColors, accent, width, height }) {
  const scene = buildGridScene({
    styleId,
    sizeMm: 5,
    paper: paperId,
    orient: 'p',
    color: styleId === 'dot' ? '#94A3B8' : '#CBD5E1',
    weight: 0.9,
    major: styleId !== 'dot',
    header: false,
    calibration: false,
  });
  const sheetW = width - 96;
  const sheetH = height - 64;
  const svg = renderSceneToSvgDocument(scene, sheetW, sheetH);
  const tabs = ['INDEX', 'NOTES', 'PROJECTS', 'MATH', 'PLANNER', 'IDEAS', 'TASKS', 'REVIEW'];
  const tabsHtml = tabs
    .map(
      (label, i) => `
      <div style="
        flex:1;
        display:flex;
        align-items:center;
        justify-content:center;
        background:${tabColors[i % tabColors.length]};
        color:${i === 0 ? '#FFFFFF' : '#1E293B'};
        border:1.5px solid ${i === 0 ? accent : '#CBD5E1'};
        border-left:none;
        border-radius:0 10px 10px 0;
        font-size:13px;
        font-weight:800;
        letter-spacing:0.06em;
        writing-mode:vertical-rl;
        text-orientation:mixed;
        padding:6px 0;
      ">${label}</div>`,
    )
    .join('');

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; }
  html, body {
    margin: 0; padding: 0;
    width: ${width}px; height: ${height}px;
    overflow: hidden;
    background: #F1F5F9;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Helvetica, Arial, sans-serif;
    display: flex; align-items: center; justify-content: center;
  }
</style>
</head>
<body>
  <div style="display:flex;width:${width - 36}px;height:${height - 36}px;filter:drop-shadow(0 12px 24px rgba(15,23,42,0.14));">
    <div style="flex:1;background:#FFFFFF;border:1.5px solid #CBD5E1;border-radius:12px 0 0 12px;overflow:hidden;display:flex;flex-direction:column;">
      <div style="padding:18px 24px 12px;border-bottom:1.5px solid #E2E8F0;display:flex;align-items:baseline;justify-content:space-between;background:#FFFFFF;">
        <div>
          <div style="font-size:21px;font-weight:800;color:#0F172A;letter-spacing:-0.02em;">${title}</div>
          <div style="font-size:13px;font-weight:600;color:#64748B;margin-top:3px;">${subtitle}</div>
        </div>
        <span style="font-size:12px;font-weight:800;color:${accent};background:#EFF6FF;border:1px solid #BFDBFE;border-radius:999px;padding:4px 10px;">HYPERLINKED PDF</span>
      </div>
      <div style="flex:1;overflow:hidden;display:flex;align-items:center;justify-content:center;padding:8px;">
        ${svg}
      </div>
      <div style="padding:8px 20px;border-top:1px solid #F1F5F9;display:flex;justify-content:space-between;font-size:11.5px;font-weight:600;color:#94A3B8;">
        <span>MMGrid.com · Native 3:4 Vector Template</span>
        <span>Zero Lag · Free CC0</span>
      </div>
    </div>
    <div style="width:42px;display:flex;flex-direction:column;gap:4px;padding:14px 0;">
      ${tabsHtml}
    </div>
  </div>
</body>
</html>`;
}

console.log('Generating 11 keyword-named PNG previews in public/previews/ ...');

// 1-3: E-Ink & iPad GoodNotes Hyperlinked Templates (exact 3:4 ratio)
renderHtmlToPng(
  buildEinkPreviewHtml({
    title: 'reMarkable 2 & Paper Pro Notebook',
    subtitle: '5 mm Dot Grid · Clickable Side Tabs · 157×209 / 179×238 mm',
    paperId: 'remarkable',
    styleId: 'dot',
    accent: '#0F172A',
    tabColors: ['#0F172A', '#F1F5F9', '#E2E8F0', '#F1F5F9', '#E2E8F0', '#F1F5F9', '#E2E8F0', '#F1F5F9'],
    width: 800,
    height: 1066,
  }),
  'remarkable-2-paper-pro-templates-pdf.png',
  800,
  1066,
);

renderHtmlToPng(
  buildEinkPreviewHtml({
    title: 'Kindle Scribe Hyperlinked Notebook',
    subtitle: '5 mm Cornell Grid · 155×207 mm (300 PPI) · Send to Kindle Ready',
    paperId: 'scribe',
    styleId: 'cornell',
    accent: '#1D4ED8',
    tabColors: ['#1D4ED8', '#F8FAFC', '#E2E8F0', '#F8FAFC', '#E2E8F0', '#F8FAFC', '#E2E8F0', '#F8FAFC'],
    width: 800,
    height: 1066,
  }),
  'kindle-scribe-hyperlinked-templates-pdf.png',
  800,
  1066,
);

renderHtmlToPng(
  buildEinkPreviewHtml({
    title: 'GoodNotes & Notability iPad Notebook',
    subtitle: '5 mm Dot Grid · 3:4 Portrait · Clickable Index & Pastel Tabs',
    paperId: 'ipad',
    styleId: 'dot',
    accent: '#2563EB',
    tabColors: ['#2563EB', '#FEE2E2', '#FFEDD5', '#FEF3C7', '#DCFCE7', '#CCFBF1', '#DBEAFE', '#EDE9FE'],
    width: 800,
    height: 1066,
  }),
  'goodnotes-hyperlinked-notebook-templates-pdf.png',
  800,
  1066,
);

// 4-6: European A4 Metric Pages (DE / ES / FR)
renderHtmlToPng(
  wrapSceneHtml(
    buildGridScene({
      styleId: 'square',
      sizeMm: 5,
      paper: 'a4',
      orient: 'p',
      color: '#93C5FD',
      weight: 1.0,
      major: true,
      header: false,
      calibration: true,
    }),
    800,
    1131,
  ),
  'kariertes-papier-5mm-a4-pdf.png',
  800,
  1131,
);

renderHtmlToPng(
  wrapSceneHtml(
    buildGridScene({
      styleId: 'square',
      sizeMm: 5,
      paper: 'a4',
      orient: 'p',
      color: '#60A5FA',
      weight: 1.0,
      major: true,
      header: false,
      calibration: true,
    }),
    800,
    1131,
  ),
  'papel-cuadriculado-5mm-a4-pdf.png',
  800,
  1131,
);

renderHtmlToPng(
  wrapSceneHtml(
    buildGridScene({
      styleId: 'square',
      sizeMm: 1,
      paper: 'a4',
      orient: 'p',
      color: '#EA580C',
      weight: 0.95,
      major: true,
      header: false,
      calibration: true,
    }),
    800,
    1131,
  ),
  'papier-millimetre-1mm-a4-pdf.png',
  800,
  1131,
);

// 7-11: New Math & Measurement Studio Tools
renderHtmlToPng(
  wrapSceneHtml(
    buildMultiplicationChartScene({
      ...DEFAULT_MULT_CONFIG,
      size: 12,
      theme: 'rainbow',
      highlightSquares: true,
      showHeader: true,
    }),
    800,
    1035,
  ),
  'printable-multiplication-chart-12x12-pdf.png',
  800,
  1035,
);

renderHtmlToPng(
  wrapSceneHtml(
    buildPrintableRulerScene({
      ...DEFAULT_RULER_CONFIG,
      mode: '4up-dual',
      paper: 'letter',
      showVerificationBar: true,
    }),
    1040,
    804,
  ),
  'printable-ruler-actual-size-pdf.png',
  1040,
  804,
);

renderHtmlToPng(
  wrapSceneHtml(
    buildHundredsChartScene({
      ...DEFAULT_HUNDREDS_CONFIG,
      maxNum: 100,
      theme: 'rainbow',
      showHeader: true,
    }),
    800,
    1035,
  ),
  'printable-hundreds-chart-1-100-pdf.png',
  800,
  1035,
);

renderHtmlToPng(
  wrapSceneHtml(
    buildNumberLineScene({
      ...DEFAULT_NUMBER_LINE_CONFIG,
      preset: '0-20',
      linesPerPage: 6,
      showHeader: true,
      cutLines: true,
    }),
    800,
    1035,
  ),
  'printable-number-line-0-20-pdf.png',
  800,
  1035,
);

renderHtmlToPng(
  wrapSceneHtml(
    buildFractionStripsScene({
      ...DEFAULT_FRACTION_STRIPS_CONFIG,
      mode: 'color',
      paper: 'letter',
      showCutLines: true,
      showHeader: true,
      includeTwelfths: true,
    }),
    1040,
    804,
  ),
  'printable-fraction-strips-wall-pdf.png',
  1040,
  804,
);

rmSync(tmpDir, { recursive: true, force: true });
console.log('Done! All 11 PNG previews generated.');
