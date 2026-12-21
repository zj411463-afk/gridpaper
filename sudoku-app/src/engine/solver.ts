/**
 * Exact MRV bitmask Sudoku solver supporting 4x4, 6x6, 9x9, and 16x16 grids.
 * Validates clue conflicts, finds exact solutions, and counts solutions up to a cap
 * (default cap = 2, sufficient to prove uniqueness mathematically).
 */

export interface GridGeometry {
  size: 4 | 6 | 9 | 16;
  boxRows: number;
  boxCols: number;
  cells: number;
}

export const GRID_GEOMETRIES: Record<4 | 6 | 9 | 16, GridGeometry> = {
  4: { size: 4, boxRows: 2, boxCols: 2, cells: 16 },
  6: { size: 6, boxRows: 2, boxCols: 3, cells: 36 },
  9: { size: 9, boxRows: 3, boxCols: 3, cells: 81 },
  16: { size: 16, boxRows: 4, boxCols: 4, cells: 256 },
};

export interface Conflict {
  cellA: number;
  cellB: number;
  value: number;
  unit: 'row' | 'column' | 'box' | 'diagonal';
}

export interface ExactSolveResult {
  valid: boolean;
  conflicts: Conflict[];
  solutionCount: number; // 0, 1, or >= maxSolutions
  capped: boolean;
  solution: number[] | null;
  secondSolution: number[] | null;
  diffCells: number[]; // cells that differ between solution 1 and solution 2
  elapsedMs: number;
  aborted: boolean;
}

export function getBoxIndex(row: number, col: number, geo: GridGeometry): number {
  const boxesPerRow = geo.size / geo.boxCols;
  return Math.floor(row / geo.boxRows) * boxesPerRow + Math.floor(col / geo.boxCols);
}

export function symbolToDigit(ch: string, size: 4 | 6 | 9 | 16): number {
  if (ch === '0' || ch === '.' || ch === '_' || ch === '-') return 0;
  const upper = ch.toUpperCase();
  if (size <= 9) {
    const code = upper.charCodeAt(0) - 48;
    return code >= 1 && code <= size ? code : -1;
  }
  // 16x16: 1-9 then A-G (representing 10..16), or 0-9 A-F handled gracefully
  if (upper >= '1' && upper <= '9') return upper.charCodeAt(0) - 48;
  if (upper >= 'A' && upper <= 'G') return 10 + (upper.charCodeAt(0) - 65);
  return -1;
}

export function digitToSymbol(val: number, size: 4 | 6 | 9 | 16 = 9): string {
  if (val <= 0) return '';
  if (size <= 9) return String(val);
  if (val <= 9) return String(val);
  return String.fromCharCode(65 + (val - 10)); // 10->A .. 16->G
}

export function parsePuzzleString(raw: string, size: 4 | 6 | 9 | 16 = 9): number[] | null {
  const geo = GRID_GEOMETRIES[size];
  const cleaned = raw.trim();
  // Support space/comma-separated numbers for 16x16 (e.g. "10 16 0 4 ...")
  if (size === 16 && /[\s,;]+/.test(cleaned)) {
    const tokens = cleaned.split(/[\s,;|]+/).filter(Boolean);
    if (tokens.length === 256) {
      const grid: number[] = [];
      for (const t of tokens) {
        if (t === '.' || t === '0' || t === '-') {
          grid.push(0);
        } else if (/^\d+$/.test(t)) {
          const n = Number(t);
          if (n < 0 || n > 16) return null;
          grid.push(n);
        } else if (t.length === 1) {
          const d = symbolToDigit(t, 16);
          if (d < 0) return null;
          grid.push(d);
        } else {
          return null;
        }
      }
      return grid;
    }
  }

  const out: number[] = [];
  for (const ch of cleaned) {
    const d = symbolToDigit(ch, size);
    if (d >= 0) out.push(d);
  }
  if (out.length !== geo.cells) return null;
  return out;
}

export function findConflicts(grid: number[], size: 4 | 6 | 9 | 16 = 9, diagonal = false): Conflict[] {
  const geo = GRID_GEOMETRIES[size];
  const conflicts: Conflict[] = [];
  const seenRow: Map<number, number>[] = Array.from({ length: size }, () => new Map());
  const seenCol: Map<number, number>[] = Array.from({ length: size }, () => new Map());
  const seenBox: Map<number, number>[] = Array.from({ length: size }, () => new Map());
  const seenDiag1 = new Map<number, number>();
  const seenDiag2 = new Map<number, number>();

  for (let i = 0; i < geo.cells; i++) {
    const v = grid[i];
    if (!v) continue;
    const r = Math.floor(i / size);
    const c = i % size;
    const b = getBoxIndex(r, c, geo);

    const prevR = seenRow[r].get(v);
    if (prevR !== undefined) conflicts.push({ cellA: prevR, cellB: i, value: v, unit: 'row' });
    else seenRow[r].set(v, i);

    const prevC = seenCol[c].get(v);
    if (prevC !== undefined) conflicts.push({ cellA: prevC, cellB: i, value: v, unit: 'column' });
    else seenCol[c].set(v, i);

    const prevB = seenBox[b].get(v);
    if (prevB !== undefined) conflicts.push({ cellA: prevB, cellB: i, value: v, unit: 'box' });
    else seenBox[b].set(v, i);

    if (diagonal && r === c) {
      const prevD1 = seenDiag1.get(v);
      if (prevD1 !== undefined) conflicts.push({ cellA: prevD1, cellB: i, value: v, unit: 'diagonal' });
      else seenDiag1.set(v, i);
    }
    if (diagonal && r + c === size - 1) {
      const prevD2 = seenDiag2.get(v);
      if (prevD2 !== undefined) conflicts.push({ cellA: prevD2, cellB: i, value: v, unit: 'diagonal' });
      else seenDiag2.set(v, i);
    }
  }
  return conflicts;
}

function popcount(x: number): number {
  let c = 0;
  let v = x;
  while (v) {
    v &= v - 1;
    c++;
  }
  return c;
}

export function solveExact(
  inputGrid: number[],
  size: 4 | 6 | 9 | 16 = 9,
  options: { maxSolutions?: number; maxNodes?: number; timeoutMs?: number; diagonal?: boolean } = {}
): ExactSolveResult {
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const geo = GRID_GEOMETRIES[size];
  const maxSolutions = options.maxSolutions ?? 2;
  const maxNodes = options.maxNodes ?? 250_000;
  const timeoutMs = options.timeoutMs ?? 2500;
  const diagonal = options.diagonal ?? false;

  const conflicts = findConflicts(inputGrid, size, diagonal);
  if (conflicts.length > 0) {
    return {
      valid: false,
      conflicts,
      solutionCount: 0,
      capped: false,
      solution: null,
      secondSolution: null,
      diffCells: [],
      elapsedMs: (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0,
      aborted: false,
    };
  }

  const fullMask = ((1 << size) - 1) << 1; // bits 1..size
  const rowMask = new Int32Array(size);
  const colMask = new Int32Array(size);
  const boxMask = new Int32Array(size);
  let diag1Mask = 0;
  let diag2Mask = 0;
  const board = Int32Array.from(inputGrid);
  const cellRow = new Int32Array(geo.cells);
  const cellCol = new Int32Array(geo.cells);
  const cellBox = new Int32Array(geo.cells);
  const empties: number[] = [];

  for (let i = 0; i < geo.cells; i++) {
    const r = Math.floor(i / size);
    const c = i % size;
    const b = getBoxIndex(r, c, geo);
    cellRow[i] = r;
    cellCol[i] = c;
    cellBox[i] = b;
    const v = board[i];
    if (v > 0) {
      const bit = 1 << v;
      rowMask[r] |= bit;
      colMask[c] |= bit;
      boxMask[b] |= bit;
      if (diagonal && r === c) diag1Mask |= bit;
      if (diagonal && r + c === size - 1) diag2Mask |= bit;
    } else {
      empties.push(i);
    }
  }

  let solutionCount = 0;
  let firstSol: number[] | null = null;
  let secondSol: number[] | null = null;
  let nodes = 0;
  let aborted = false;

  const emptyCount = empties.length;

  function dfs(filledIdx: number): void {
    if (solutionCount >= maxSolutions || aborted) return;
    nodes++;
    if ((nodes & 4095) === 0) {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (nodes > maxNodes || now - t0 > timeoutMs) {
        aborted = true;
        return;
      }
    }

    if (filledIdx === emptyCount) {
      solutionCount++;
      if (solutionCount === 1) firstSol = Array.from(board);
      else if (solutionCount === 2) secondSol = Array.from(board);
      return;
    }

    // MRV: pick remaining empty cell with fewest legal candidates
    let bestPos = -1;
    let bestMask = 0;
    let bestCount = size + 1;

    for (let k = filledIdx; k < emptyCount; k++) {
      const idx = empties[k];
      const rr = cellRow[idx];
      const cc = cellCol[idx];
      let used = rowMask[rr] | colMask[cc] | boxMask[cellBox[idx]];
      if (diagonal) {
        if (rr === cc) used |= diag1Mask;
        if (rr + cc === size - 1) used |= diag2Mask;
      }
      const avail = fullMask & ~used;
      if (avail === 0) return; // dead end
      const cnt = popcount(avail);
      if (cnt < bestCount) {
        bestCount = cnt;
        bestPos = k;
        bestMask = avail;
        if (cnt === 1) break;
      }
    }

    // Swap chosen cell into empties[filledIdx]
    const cell = empties[bestPos];
    empties[bestPos] = empties[filledIdx];
    empties[filledIdx] = cell;

    const r = cellRow[cell];
    const c = cellCol[cell];
    const b = cellBox[cell];
    const onD1 = diagonal && r === c;
    const onD2 = diagonal && r + c === size - 1;

    let mask = bestMask;
    while (mask) {
      const bit = mask & -mask;
      mask ^= bit;
      const digit = 31 - Math.clz32(bit);

      board[cell] = digit;
      rowMask[r] |= bit;
      colMask[c] |= bit;
      boxMask[b] |= bit;
      if (onD1) diag1Mask |= bit;
      if (onD2) diag2Mask |= bit;

      dfs(filledIdx + 1);

      board[cell] = 0;
      rowMask[r] ^= bit;
      colMask[c] ^= bit;
      boxMask[b] ^= bit;
      if (onD1) diag1Mask ^= bit;
      if (onD2) diag2Mask ^= bit;

      if (solutionCount >= maxSolutions || aborted) break;
    }

    // Restore swap
    empties[filledIdx] = empties[bestPos];
    empties[bestPos] = cell;
  }

  dfs(0);

  const diffCells: number[] = [];
  if (firstSol && secondSol) {
    for (let i = 0; i < geo.cells; i++) {
      if (firstSol[i] !== secondSol[i]) diffCells.push(i);
    }
  }

  const elapsedMs = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
  return {
    valid: true,
    conflicts: [],
    solutionCount,
    capped: solutionCount >= maxSolutions,
    solution: firstSol,
    secondSolution: secondSol,
    diffCells,
    elapsedMs,
    aborted,
  };
}
