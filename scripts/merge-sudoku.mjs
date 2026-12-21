import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const sudokuDir = path.join(root, 'sudoku-app');
const srcDist = path.join(sudokuDir, 'dist');
const publicDir = path.join(root, 'public');
const targetDir = path.join(publicDir, 'sudoku');
const targetRootHtml = path.join(publicDir, 'sudoku.html');

const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';

function runNpm(args) {
  execFileSync(npmCmd, args, {
    cwd: root,
    stdio: 'inherit',
    env: process.env,
  });
}

if (!fs.existsSync(path.join(sudokuDir, 'node_modules', 'astro'))) {
  console.log('[merge-sudoku] Installing sudoku-app dependencies...');
  runNpm(['--prefix', 'sudoku-app', 'ci', '--no-audit', '--no-fund']);
}

console.log('[merge-sudoku] Building Astro /sudoku studio...');
runNpm(['--prefix', 'sudoku-app', 'run', 'build']);

console.log('[merge-sudoku] Verifying /sudoku SEO integrity...');
runNpm(['--prefix', 'sudoku-app', 'run', 'verify:seo']);

if (!fs.existsSync(srcDist)) {
  throw new Error(`Missing Astro build output at ${srcDist}`);
}

fs.rmSync(targetDir, { recursive: true, force: true });
fs.rmSync(targetRootHtml, { force: true });
fs.cpSync(srcDist, targetDir, { recursive: true });

const nestedIndex = path.join(targetDir, 'index.html');
if (!fs.existsSync(nestedIndex)) {
  throw new Error(`Expected ${nestedIndex} from Astro build`);
}
fs.renameSync(nestedIndex, targetRootHtml);

console.log('[merge-sudoku] Synced sudoku-app/dist -> public/sudoku.html + public/sudoku/* (copied into out/ by Next.js export)');
