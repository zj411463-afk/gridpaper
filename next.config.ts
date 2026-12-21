import { execFileSync } from 'node:child_process';
import path from 'node:path';
import type { NextConfig } from 'next';
import { PHASE_PRODUCTION_BUILD } from 'next/constants';

export default function createNextConfig(phase: string): NextConfig {
  if (phase === PHASE_PRODUCTION_BUILD && !process.env.__MMGRID_SUDOKU_BUILT) {
    process.env.__MMGRID_SUDOKU_BUILT = '1';
    execFileSync(process.execPath, [path.join(process.cwd(), 'scripts', 'merge-sudoku.mjs')], {
      stdio: 'inherit',
      env: process.env,
    });
  }

  return {
    output: 'export',
    images: {
      unoptimized: true,
    },
  };
}
