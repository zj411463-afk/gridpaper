import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const srcDist = path.join(root, 'sudoku-app', 'dist');
const outDir = path.join(root, 'out');
const targetDir = path.join(outDir, 'sudoku');
const targetRootHtml = path.join(outDir, 'sudoku.html');

if (!fs.existsSync(srcDist)) {
  throw new Error(`Missing Astro build output at ${srcDist}`);
}
if (!fs.existsSync(outDir)) {
  throw new Error(`Missing Next.js static export output at ${outDir}`);
}

fs.rmSync(targetDir, { recursive: true, force: true });
fs.rmSync(targetRootHtml, { force: true });

fs.cpSync(srcDist, targetDir, { recursive: true });

const nestedIndex = path.join(targetDir, 'index.html');
if (!fs.existsSync(nestedIndex)) {
  throw new Error(`Expected ${nestedIndex} from Astro build`);
}
fs.renameSync(nestedIndex, targetRootHtml);

console.log('[merge-sudoku] Merged sudoku-app/dist -> out/sudoku.html + out/sudoku/*');
