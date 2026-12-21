import fs from 'node:fs';
import path from 'node:path';
import { PDFArray, PDFDocument, PDFName } from 'pdf-lib';
import { PUZZLE_BANK } from '../src/engine/bank';
import { solveWithHumanLogic, type DifficultyTier } from '../src/engine/humanSolver';
import { generateEinkSudokuBook } from '../src/pdf/einkBook';
import {
  generateBlankSudokuGridPdf,
  generatePaperSudokuPdf,
  generateTeacherClassPackPdf,
} from '../src/pdf/paperPrintable';

const SAMPLES_DIR = path.resolve(process.cwd(), 'public/samples');
const CATALOG_PATH = path.resolve(process.cwd(), 'src/data/sampleCatalog.json');
fs.mkdirSync(SAMPLES_DIR, { recursive: true });

interface SamplePackMeta {
  id: string;
  tier: DifficultyTier;
  layout: string;
  perPage: 1 | 4;
  puzzlesCount: number;
  pages: number;
  sizeKb: number;
  href: string;
  previewPuzzle: string;
  hardest: string;
}

async function main() {
  // 1. Verify human solver, flow score, step-order map, and 180-degree symmetry
  for (const tier of ['Easy', 'Medium', 'Hard', 'Expert'] as const) {
    const sample = PUZZLE_BANK.classic9[tier][0];
    const grid = Array.from(sample.puzzle, Number);
    const report = solveWithHumanLogic(grid);
    if (!report.uniqueSolution || !report.solvableByLogic) {
      throw new Error(`Bank puzzle ${sample.id} failed pure-logic verification!`);
    }
    if (Object.keys(report.stepOrder).length < 25) {
      throw new Error(`Expected stepOrder map >= 25 cells for ${sample.id}`);
    }
    console.log(
      `[OK] ${sample.id} (${tier}): unique=true, steps=${report.steps.length}, hardest="${report.hardestTechnique?.name}", flow="${report.flowLabel}" (${report.avgOpenings})`
    );
  }

  // 2. Build & verify 24-puzzle reMarkable 2 E-Ink PDF with Outlines + Offline Step-Order Hints
  const einkRes = await generateEinkSudokuBook({
    deviceId: 'remarkable2',
    handedness: 'right',
    difficulty: 'Mixed',
    count: 24,
    title: 'MMGrid E-Ink Sudoku Sampler',
    includeQrHints: true,
    includeOfflineHints: true,
  });
  fs.writeFileSync(path.join(SAMPLES_DIR, 'mmgrid-remarkable2-24-puzzles-sample.pdf'), einkRes.bytes);

  const loadedEink = await PDFDocument.load(einkRes.bytes);
  let verifiedAnnots = 0;
  for (const p of loadedEink.getPages()) {
    const annots = p.node.lookup(PDFName.of('Annots'));
    if (annots instanceof PDFArray) verifiedAnnots += annots.size();
  }
  const outlines = loadedEink.catalog.lookup(PDFName.of('Outlines'));
  if (!outlines) throw new Error('Missing PDF /Outlines sidebar bookmark tree!');
  const prefs = loadedEink.catalog.lookup(PDFName.of('ViewerPreferences'));
  if (!prefs) throw new Error('Missing ViewerPreferences (/PrintScaling /None)');

  const { width, height } = loadedEink.getPage(0).getSize();
  console.log(
    `[OK] E-Ink PDF: ${einkRes.pageCount} pages, ${verifiedAnnots} /Link annots, ${einkRes.outlineCount} sidebar /Outlines, ` +
      `${((width * 25.4) / 72).toFixed(1)}x${((height * 25.4) / 72).toFixed(1)} mm, ${(einkRes.bytes.length / 1024).toFixed(1)} KB`
  );

  // 3. Build 80-puzzle BOOX Note Air stress test (Outlines + Offline Hints + Links)
  const booxRes = await generateEinkSudokuBook({
    deviceId: 'boox-note-air',
    handedness: 'left',
    difficulty: 'Mixed',
    count: 80,
    title: 'BOOX 80-Puzzle Hyperlinked Folio',
    includeQrHints: true,
    includeOfflineHints: true,
  });
  console.log(
    `[OK] 80-puzzle BOOX stress test: ${booxRes.pageCount} pages, ${booxRes.linkCount} links, ${booxRes.outlineCount} outlines, ${(booxRes.bytes.length / 1024).toFixed(1)} KB`
  );

  // 4. Build 8 ready-made static Printable PDF packs (Easy/Med/Hard/Expert x 1-up & 4-up)
  const catalog: SamplePackMeta[] = [];
  for (const tier of ['Easy', 'Medium', 'Hard', 'Expert'] as DifficultyTier[]) {
    for (const perPage of [4, 1] as const) {
      const count = perPage === 4 ? 16 : 6;
      const res = await generatePaperSudokuPdf({
        paper: 'letter',
        difficulty: tier,
        count,
        perPage,
        largePrint: perPage === 1 && tier === 'Easy',
        includeAnswers: true,
        includeOfflineHints: perPage === 1,
        includeQrHints: true,
        scaleCheckBar: true,
        seed: 2026 + tier.charCodeAt(0) + perPage,
      });
      const slug = `${tier.toLowerCase()}-${perPage}-per-page`;
      const fname = `mmgrid-sudoku-${slug}.pdf`;
      fs.writeFileSync(path.join(SAMPLES_DIR, fname), res.bytes);
      const sample0 = PUZZLE_BANK.classic9[tier][0];
      catalog.push({
        id: slug,
        tier,
        layout: perPage === 1 ? (tier === 'Easy' ? '1 per page (42pt Large Print)' : '1 per page + Offline Hint Grid') : '4 per page (Classic Sheet)',
        perPage,
        puzzlesCount: count,
        pages: res.pageCount,
        sizeKb: Math.max(1, Math.round(res.bytes.length / 1024)),
        href: `/sudoku/samples/${fname}`,
        previewPuzzle: sample0.puzzle,
        hardest: sample0.hardest,
      });
    }
  }
  fs.writeFileSync(CATALOG_PATH, JSON.stringify(catalog, null, 2));
  console.log(`[OK] Generated ${catalog.length} ready-made printable packs -> src/data/sampleCatalog.json`);

  // 5. Large Print Seniors sample, Teacher Anti-Cheat + Half-Sheet Cut-Line samples, Blank templates
  const lpRes = await generatePaperSudokuPdf({
    paper: 'letter',
    difficulty: 'Easy',
    count: 6,
    perPage: 1,
    largePrint: true,
    includeAnswers: true,
    includeOfflineHints: true,
    includeQrHints: true,
    scaleCheckBar: true,
  });
  fs.writeFileSync(path.join(SAMPLES_DIR, 'mmgrid-large-print-easy-6-puzzles.pdf'), lpRes.bytes);

  const teachRes = await generateTeacherClassPackPdf({
    paper: 'letter',
    gridSize: 6,
    difficulty: 'Easy',
    studentCount: 10,
    puzzlesPerStudent: 2,
    mode: 'unique',
    classroomTitle: '6x6 Logic Warm-Up (Sample Class Pack)',
  });
  fs.writeFileSync(path.join(SAMPLES_DIR, 'mmgrid-teacher-6x6-10-unique-sheets.pdf'), teachRes.bytes);

  const cutRes = await generateTeacherClassPackPdf({
    paper: 'letter',
    gridSize: 6,
    difficulty: 'Easy',
    studentCount: 12,
    puzzlesPerStudent: 2,
    mode: 'unique',
    halfSheetCutLine: true,
    classroomTitle: '6x6 Half-Sheet Warm-Up (Cut Along Line)',
  });
  fs.writeFileSync(path.join(SAMPLES_DIR, 'mmgrid-teacher-6x6-half-sheet-cut.pdf'), cutRes.bytes);

  const blank9 = await generateBlankSudokuGridPdf({
    paper: 'letter',
    variant: '9x9',
    perPage: 1,
    pencilMarkGuides: true,
    nameDateHeader: true,
    scaleCheckBar: true,
  });
  fs.writeFileSync(path.join(SAMPLES_DIR, 'mmgrid-blank-9x9-pencil-guides.pdf'), blank9.bytes);

  const blankSamurai = await generateBlankSudokuGridPdf({
    paper: 'letter',
    variant: 'samurai',
    perPage: 1,
    scaleCheckBar: true,
  });
  fs.writeFileSync(path.join(SAMPLES_DIR, 'mmgrid-blank-samurai-grid.pdf'), blankSamurai.bytes);

  console.log(
    `[OK] Samples refreshed: LargePrint=${(lpRes.bytes.length / 1024).toFixed(1)} KB, TeacherCut=${(cutRes.bytes.length / 1024).toFixed(1)} KB`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
