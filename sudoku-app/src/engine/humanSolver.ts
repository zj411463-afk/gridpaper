/**
 * Human-style logical 9x9 Sudoku solver & transparent difficulty grader.
 * Applies 12 real human techniques in strict ascending difficulty order, never guessing
 * unless all logical steps are exhausted. Emits 3-level spoiler-free progressive hints
 * for every single move.
 */

import { solveExact } from './solver';

export type DifficultyTier = 'Easy' | 'Medium' | 'Hard' | 'Expert';

export type TechniqueId =
  | 'full-house'
  | 'naked-single'
  | 'hidden-single'
  | 'pointing-pair'
  | 'box-line-reduction'
  | 'naked-pair'
  | 'hidden-pair'
  | 'naked-triple'
  | 'x-wing'
  | 'xy-wing'
  | 'swordfish'
  | 'unique-rectangle';

export interface TechniqueMeta {
  id: TechniqueId;
  name: string;
  tier: DifficultyTier;
  rank: number;
  guideSlug: string;
  shortDesc: string;
}

export const TECHNIQUES: Record<TechniqueId, TechniqueMeta> = {
  'full-house': {
    id: 'full-house',
    name: 'Full House (Last Free Cell)',
    tier: 'Easy',
    rank: 1,
    guideSlug: 'naked-and-hidden-singles',
    shortDesc: 'Only one empty cell remains in a row, column, or 3×3 box.',
  },
  'naked-single': {
    id: 'naked-single',
    name: 'Naked Single',
    tier: 'Easy',
    rank: 2,
    guideSlug: 'naked-and-hidden-singles',
    shortDesc: 'Eight digits already see this cell, leaving exactly one legal number.',
  },
  'hidden-single': {
    id: 'hidden-single',
    name: 'Hidden Single',
    tier: 'Easy',
    rank: 3,
    guideSlug: 'naked-and-hidden-singles',
    shortDesc: 'Within a row, column, or box, a digit can legally fit in only one square.',
  },
  'pointing-pair': {
    id: 'pointing-pair',
    name: 'Pointing Pair / Triple',
    tier: 'Medium',
    rank: 4,
    guideSlug: 'pointing-pairs',
    shortDesc: 'All spots for a digit inside a 3×3 box lie on one line, clearing that digit outside the box.',
  },
  'box-line-reduction': {
    id: 'box-line-reduction',
    name: 'Box-Line Reduction',
    tier: 'Medium',
    rank: 5,
    guideSlug: 'pointing-pairs',
    shortDesc: 'All spots for a digit in a row or column sit inside one box, clearing other cells in that box.',
  },
  'naked-pair': {
    id: 'naked-pair',
    name: 'Naked Pair',
    tier: 'Medium',
    rank: 6,
    guideSlug: 'naked-pairs',
    shortDesc: 'Two cells in the same unit hold only the exact same two candidates, locking those digits out of peers.',
  },
  'hidden-pair': {
    id: 'hidden-pair',
    name: 'Hidden Pair',
    tier: 'Hard',
    rank: 7,
    guideSlug: 'hidden-pairs',
    shortDesc: 'Two digits can only appear in the same two cells of a unit, allowing other candidates there to be erased.',
  },
  'naked-triple': {
    id: 'naked-triple',
    name: 'Naked Triple',
    tier: 'Hard',
    rank: 8,
    guideSlug: 'naked-pairs',
    shortDesc: 'Three cells in a unit share only three combined candidates, clearing those digits from the rest of the unit.',
  },
  'x-wing': {
    id: 'x-wing',
    name: 'X-Wing',
    tier: 'Hard',
    rank: 9,
    guideSlug: 'x-wing',
    shortDesc: 'A digit is confined to the same two columns across two rows (or vice-versa), eliminating it from the cover lines.',
  },
  'xy-wing': {
    id: 'xy-wing',
    name: 'XY-Wing (Y-Wing)',
    tier: 'Expert',
    rank: 10,
    guideSlug: 'xy-wing',
    shortDesc: 'A bi-value pivot {X,Y} sees two pincers {X,Z} and {Y,Z}; any cell seeing both pincers cannot be Z.',
  },
  swordfish: {
    id: 'swordfish',
    name: 'Swordfish',
    tier: 'Expert',
    rank: 11,
    guideSlug: 'x-wing',
    shortDesc: 'Three-line generalization of X-Wing locking a digit across three rows and three columns.',
  },
  'unique-rectangle': {
    id: 'unique-rectangle',
    name: 'Unique Rectangle (Type 1)',
    tier: 'Expert',
    rank: 12,
    guideSlug: 'unique-rectangle',
    shortDesc: 'Avoids a four-cell deadly pattern that would break Sudoku’s unique-solution rule.',
  },
};

export interface SolveStep {
  technique: TechniqueId;
  techniqueName: string;
  tier: DifficultyTier;
  rank: number;
  action: 'place' | 'eliminate';
  cell?: number;
  digit?: number;
  eliminations?: Array<{ cell: number; digit: number }>;
  focusCells: number[];
  regionLabel: string;
  regionCells: number[];
  level1Nudge: string;
  level2RegionHint: string;
  level3Explanation: string;
  guideSlug: string;
}

export interface HumanSolveReport {
  solvableByLogic: boolean;
  uniqueSolution: boolean;
  solutionCount: number;
  difficulty: DifficultyTier;
  score: number;
  hardestTechnique: TechniqueMeta | null;
  techniqueCounts: Partial<Record<TechniqueId, number>>;
  steps: SolveStep[];
  finalBoard: number[];
  solution: number[] | null;
  /** Parallel-opening flow metric (inspired by Sudoku.coach tediousness):
   * average count of naked/hidden singles available across early placement states. */
  avgOpenings: number;
  flowLabel: 'High Flow (Relaxing)' | 'Balanced' | 'Narrow Path (Tight)';
  /** Offline KrazyDad-style step order map: cell index -> logical placement order (1, 2, 3...) without revealing digits. */
  stepOrder: Record<number, number>;
}

const ROWS: number[][] = Array.from({ length: 9 }, (_, r) => Array.from({ length: 9 }, (_, c) => r * 9 + c));
const COLS: number[][] = Array.from({ length: 9 }, (_, c) => Array.from({ length: 9 }, (_, r) => r * 9 + c));
const BOXES: number[][] = Array.from({ length: 9 }, (_, b) => {
  const br = Math.floor(b / 3) * 3;
  const bc = (b % 3) * 3;
  const cells: number[] = [];
  for (let dr = 0; dr < 3; dr++) for (let dc = 0; dc < 3; dc++) cells.push((br + dr) * 9 + (bc + dc));
  return cells;
});

interface UnitDef {
  kind: 'row' | 'col' | 'box';
  index: number;
  label: string;
  cells: number[];
}

const ALL_UNITS: UnitDef[] = [
  ...ROWS.map((cells, i) => ({ kind: 'row' as const, index: i, label: `Row ${i + 1}`, cells })),
  ...COLS.map((cells, i) => ({ kind: 'col' as const, index: i, label: `Column ${i + 1}`, cells })),
  ...BOXES.map((cells, i) => ({ kind: 'box' as const, index: i, label: `Box ${i + 1}`, cells })),
];

const PEERS: number[][] = Array.from({ length: 81 }, (_, idx) => {
  const r = Math.floor(idx / 9);
  const c = idx % 9;
  const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
  const set = new Set<number>([...ROWS[r], ...COLS[c], ...BOXES[b]]);
  set.delete(idx);
  return Array.from(set);
});

export function cellCoord(idx: number): string {
  return `R${Math.floor(idx / 9) + 1}C${(idx % 9) + 1}`;
}

function boxOf(idx: number): number {
  return Math.floor(Math.floor(idx / 9) / 3) * 3 + Math.floor((idx % 9) / 3);
}

function sees(a: number, b: number): boolean {
  if (a === b) return false;
  return Math.floor(a / 9) === Math.floor(b / 9) || a % 9 === b % 9 || boxOf(a) === boxOf(b);
}

function maskDigits(mask: number): number[] {
  const out: number[] = [];
  for (let d = 1; d <= 9; d++) if (mask & (1 << d)) out.push(d);
  return out;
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

export function initCandidates(board: number[]): Int32Array {
  const FULL = 0b1111111110; // bits 1..9
  const cand = new Int32Array(81);
  for (let i = 0; i < 81; i++) {
    if (board[i] > 0) {
      cand[i] = 0;
      continue;
    }
    let used = 0;
    for (const p of PEERS[i]) {
      if (board[p] > 0) used |= 1 << board[p];
    }
    cand[i] = FULL & ~used;
  }
  return cand;
}

export function applyStep(board: number[], cand: Int32Array, step: SolveStep): void {
  if (step.action === 'place' && step.cell !== undefined && step.digit !== undefined) {
    board[step.cell] = step.digit;
    cand[step.cell] = 0;
    const bit = 1 << step.digit;
    for (const p of PEERS[step.cell]) {
      cand[p] &= ~bit;
    }
  } else if (step.action === 'eliminate' && step.eliminations) {
    for (const el of step.eliminations) {
      cand[el.cell] &= ~(1 << el.digit);
    }
  }
}

function makePlacementStep(
  id: TechniqueId,
  cell: number,
  digit: number,
  regionLabel: string,
  regionCells: number[],
  level2: string,
  level3: string
): SolveStep {
  const meta = TECHNIQUES[id];
  return {
    technique: id,
    techniqueName: meta.name,
    tier: meta.tier,
    rank: meta.rank,
    action: 'place',
    cell,
    digit,
    focusCells: [cell],
    regionLabel,
    regionCells,
    level1Nudge: `Look for a ${meta.name}.`,
    level2RegionHint: level2,
    level3Explanation: level3,
    guideSlug: meta.guideSlug,
  };
}

function makeElimStep(
  id: TechniqueId,
  focusCells: number[],
  eliminations: Array<{ cell: number; digit: number }>,
  regionLabel: string,
  regionCells: number[],
  level2: string,
  level3: string
): SolveStep {
  const meta = TECHNIQUES[id];
  return {
    technique: id,
    techniqueName: meta.name,
    tier: meta.tier,
    rank: meta.rank,
    action: 'eliminate',
    eliminations,
    focusCells,
    regionLabel,
    regionCells,
    level1Nudge: `Look for a ${meta.name} candidate elimination.`,
    level2RegionHint: level2,
    level3Explanation: level3,
    guideSlug: meta.guideSlug,
  };
}

export function findNextHumanStep(board: number[], cand: Int32Array): SolveStep | null {
  // 1. Full House
  for (const unit of ALL_UNITS) {
    const empties = unit.cells.filter((c) => board[c] === 0);
    if (empties.length === 1) {
      const cell = empties[0];
      const digits = maskDigits(cand[cell]);
      if (digits.length === 1) {
        const d = digits[0];
        return makePlacementStep(
          'full-house',
          cell,
          d,
          unit.label,
          unit.cells,
          `Check ${unit.label} — it has only one blank cell left.`,
          `${unit.label} already contains every digit except ${d}, so ${cellCoord(cell)} must be ${d}.`
        );
      }
    }
  }

  // 2. Naked Single
  for (let i = 0; i < 81; i++) {
    if (board[i] === 0 && popcount(cand[i]) === 1) {
      const d = maskDigits(cand[i])[0];
      const r = Math.floor(i / 9);
      const c = i % 9;
      return makePlacementStep(
        'naked-single',
        i,
        d,
        `Row ${r + 1}, Column ${c + 1}`,
        [...ROWS[r], ...COLS[c], ...BOXES[boxOf(i)]],
        `Inspect the cell at ${cellCoord(i)} — all digits except one are already present in its row, column, and box.`,
        `Every digit from 1–9 except ${d} already appears in Row ${r + 1}, Column ${c + 1}, or Box ${boxOf(i) + 1}, leaving ${d} as the only legal choice for ${cellCoord(i)}.`
      );
    }
  }

  // 3. Hidden Single (boxes first — matches human scanning)
  const orderedUnits = [...ALL_UNITS.filter((u) => u.kind === 'box'), ...ALL_UNITS.filter((u) => u.kind !== 'box')];
  for (const unit of orderedUnits) {
    for (let d = 1; d <= 9; d++) {
      const bit = 1 << d;
      let target = -1;
      let count = 0;
      let alreadyPlaced = false;
      for (const c of unit.cells) {
        if (board[c] === d) {
          alreadyPlaced = true;
          break;
        }
        if (cand[c] & bit) {
          target = c;
          count++;
        }
      }
      if (!alreadyPlaced && count === 1) {
        return makePlacementStep(
          'hidden-single',
          target,
          d,
          unit.label,
          unit.cells,
          `Scan ${unit.label} for where the digit ${d} can legally go.`,
          `In ${unit.label}, every other empty square is blocked from holding ${d} by intersecting rows, columns, or boxes — so ${cellCoord(target)} is the only home for ${d}.`
        );
      }
    }
  }

  // 4. Pointing Pair / Triple (box -> row/col)
  for (let b = 0; b < 9; b++) {
    const bCells = BOXES[b];
    for (let d = 1; d <= 9; d++) {
      const bit = 1 << d;
      const spots = bCells.filter((c) => (cand[c] & bit) !== 0);
      if (spots.length < 2 || spots.length > 3) continue;

      const sameRow = spots.every((c) => Math.floor(c / 9) === Math.floor(spots[0] / 9));
      if (sameRow) {
        const r = Math.floor(spots[0] / 9);
        const elims = ROWS[r]
          .filter((c) => boxOf(c) !== b && (cand[c] & bit) !== 0)
          .map((c) => ({ cell: c, digit: d }));
        if (elims.length > 0) {
          return makeElimStep(
            'pointing-pair',
            spots,
            elims,
            `Box ${b + 1} → Row ${r + 1}`,
            [...bCells, ...ROWS[r]],
            `Look at candidate ${d} inside Box ${b + 1}: all of its possible spots sit on a single row.`,
            `In Box ${b + 1}, digit ${d} can only go in ${spots.map(cellCoord).join(' or ')}, which all lie in Row ${r + 1}. Therefore ${d} cannot appear anywhere else in Row ${r + 1}, eliminating ${d} from ${elims.map((e) => cellCoord(e.cell)).join(', ')}.`
          );
        }
      }

      const sameCol = spots.every((c) => c % 9 === spots[0] % 9);
      if (sameCol) {
        const col = spots[0] % 9;
        const elims = COLS[col]
          .filter((c) => boxOf(c) !== b && (cand[c] & bit) !== 0)
          .map((c) => ({ cell: c, digit: d }));
        if (elims.length > 0) {
          return makeElimStep(
            'pointing-pair',
            spots,
            elims,
            `Box ${b + 1} → Column ${col + 1}`,
            [...bCells, ...COLS[col]],
            `Look at candidate ${d} inside Box ${b + 1}: all of its possible spots sit in one column.`,
            `In Box ${b + 1}, digit ${d} is restricted to ${spots.map(cellCoord).join(' and ')} in Column ${col + 1}. Remove ${d} as a candidate from ${elims.map((e) => cellCoord(e.cell)).join(', ')}.`
          );
        }
      }
    }
  }

  // 5. Box-Line Reduction (row/col -> box)
  for (const unit of ALL_UNITS.filter((u) => u.kind !== 'box')) {
    for (let d = 1; d <= 9; d++) {
      const bit = 1 << d;
      const spots = unit.cells.filter((c) => (cand[c] & bit) !== 0);
      if (spots.length < 2 || spots.length > 3) continue;
      const b = boxOf(spots[0]);
      if (spots.every((c) => boxOf(c) === b)) {
        const elims = BOXES[b]
          .filter((c) => !spots.includes(c) && (cand[c] & bit) !== 0)
          .map((c) => ({ cell: c, digit: d }));
        if (elims.length > 0) {
          return makeElimStep(
            'box-line-reduction',
            spots,
            elims,
            `${unit.label} → Box ${b + 1}`,
            [...unit.cells, ...BOXES[b]],
            `Check where ${d} can fit along ${unit.label} — every spot lies inside one 3×3 box.`,
            `All legal placements for ${d} in ${unit.label} (${spots.map(cellCoord).join(', ')}) fall inside Box ${b + 1}, so ${d} is locked out of the remaining cells in Box ${b + 1}: ${elims.map((e) => cellCoord(e.cell)).join(', ')}.`
          );
        }
      }
    }
  }

  // 6. Naked Pair
  for (const unit of ALL_UNITS) {
    const pairs = unit.cells.filter((c) => popcount(cand[c]) === 2);
    for (let i = 0; i < pairs.length; i++) {
      for (let j = i + 1; j < pairs.length; j++) {
        const c1 = pairs[i];
        const c2 = pairs[j];
        if (cand[c1] !== cand[c2]) continue;
        const pairMask = cand[c1];
        const digits = maskDigits(pairMask);
        const elims: Array<{ cell: number; digit: number }> = [];
        for (const peer of unit.cells) {
          if (peer === c1 || peer === c2) continue;
          const overlap = cand[peer] & pairMask;
          if (overlap) {
            for (const d of maskDigits(overlap)) elims.push({ cell: peer, digit: d });
          }
        }
        if (elims.length > 0) {
          return makeElimStep(
            'naked-pair',
            [c1, c2],
            elims,
            unit.label,
            unit.cells,
            `Look inside ${unit.label} for two cells that share the exact same pair of candidates.`,
            `Cells ${cellCoord(c1)} and ${cellCoord(c2)} in ${unit.label} can only hold {${digits.join(', ')}}. Because those two digits must occupy those two cells, eliminate ${digits.join(' and ')} from ${Array.from(new Set(elims.map((e) => cellCoord(e.cell)))).join(', ')}.`
          );
        }
      }
    }
  }

  // 7. Hidden Pair
  for (const unit of ALL_UNITS) {
    const digitCells: number[][] = Array.from({ length: 10 }, () => []);
    for (let d = 1; d <= 9; d++) {
      const bit = 1 << d;
      for (const c of unit.cells) if (cand[c] & bit) digitCells[d].push(c);
    }
    for (let d1 = 1; d1 <= 9; d1++) {
      if (digitCells[d1].length !== 2) continue;
      for (let d2 = d1 + 1; d2 <= 9; d2++) {
        if (digitCells[d2].length !== 2) continue;
        if (digitCells[d1][0] === digitCells[d2][0] && digitCells[d1][1] === digitCells[d2][1]) {
          const [c1, c2] = digitCells[d1];
          const keepMask = (1 << d1) | (1 << d2);
          const elims: Array<{ cell: number; digit: number }> = [];
          for (const c of [c1, c2]) {
            const extra = cand[c] & ~keepMask;
            for (const d of maskDigits(extra)) elims.push({ cell: c, digit: d });
          }
          if (elims.length > 0) {
            return makeElimStep(
              'hidden-pair',
              [c1, c2],
              elims,
              unit.label,
              unit.cells,
              `Inside ${unit.label}, two digits appear as candidates in only the exact same two squares.`,
              `In ${unit.label}, digits ${d1} and ${d2} can only go in ${cellCoord(c1)} and ${cellCoord(c2)}. That locks those two cells to {${d1}, ${d2}}, removing extra candidates (${elims.map((e) => `${e.digit} from ${cellCoord(e.cell)}`).join(', ')}).`
            );
          }
        }
      }
    }
  }

  // 8. Naked Triple
  for (const unit of ALL_UNITS) {
    const small = unit.cells.filter((c) => {
      const pc = popcount(cand[c]);
      return pc >= 2 && pc <= 3;
    });
    for (let i = 0; i < small.length; i++) {
      for (let j = i + 1; j < small.length; j++) {
        for (let k = j + 1; k < small.length; k++) {
          const union = cand[small[i]] | cand[small[j]] | cand[small[k]];
          if (popcount(union) !== 3) continue;
          const triple = [small[i], small[j], small[k]];
          const digits = maskDigits(union);
          const elims: Array<{ cell: number; digit: number }> = [];
          for (const peer of unit.cells) {
            if (triple.includes(peer)) continue;
            const overlap = cand[peer] & union;
            if (overlap) for (const d of maskDigits(overlap)) elims.push({ cell: peer, digit: d });
          }
          if (elims.length > 0) {
            return makeElimStep(
              'naked-triple',
              triple,
              elims,
              unit.label,
              unit.cells,
              `Look in ${unit.label} for three cells whose candidates come from only three digits total.`,
              `Cells ${triple.map(cellCoord).join(', ')} in ${unit.label} restrict the three digits {${digits.join(', ')}} to themselves, eliminating those candidates from ${Array.from(new Set(elims.map((e) => cellCoord(e.cell)))).join(', ')}.`
            );
          }
        }
      }
    }
  }

  // 9. X-Wing (rows -> cols, and cols -> rows)
  for (let d = 1; d <= 9; d++) {
    const bit = 1 << d;
    // Row-based X-Wing
    const rowPairs: Array<{ r: number; cols: [number, number] }> = [];
    for (let r = 0; r < 9; r++) {
      const cs = ROWS[r].filter((c) => (cand[c] & bit) !== 0).map((c) => c % 9);
      if (cs.length === 2) rowPairs.push({ r, cols: [cs[0], cs[1]] });
    }
    for (let i = 0; i < rowPairs.length; i++) {
      for (let j = i + 1; j < rowPairs.length; j++) {
        if (rowPairs[i].cols[0] === rowPairs[j].cols[0] && rowPairs[i].cols[1] === rowPairs[j].cols[1]) {
          const r1 = rowPairs[i].r;
          const r2 = rowPairs[j].r;
          const [c1, c2] = rowPairs[i].cols;
          const corners = [r1 * 9 + c1, r1 * 9 + c2, r2 * 9 + c1, r2 * 9 + c2];
          const elims: Array<{ cell: number; digit: number }> = [];
          for (const col of [c1, c2]) {
            for (const cell of COLS[col]) {
              const rr = Math.floor(cell / 9);
              if (rr !== r1 && rr !== r2 && (cand[cell] & bit) !== 0) elims.push({ cell, digit: d });
            }
          }
          if (elims.length > 0) {
            return makeElimStep(
              'x-wing',
              corners,
              elims,
              `Rows ${r1 + 1} & ${r2 + 1} × Columns ${c1 + 1} & ${c2 + 1}`,
              [...ROWS[r1], ...ROWS[r2], ...COLS[c1], ...COLS[c2]],
              `Track candidate ${d} across Rows ${r1 + 1} and ${r2 + 1} — its only two spots align in the exact same columns.`,
              `X-Wing on ${d}: in Rows ${r1 + 1} and ${r2 + 1}, digit ${d} only appears in Columns ${c1 + 1} and ${c2 + 1} (${corners.map(cellCoord).join(', ')}). Regardless of which diagonal holds ${d}, it can be eliminated from the rest of Columns ${c1 + 1} and ${c2 + 1}: ${elims.map((e) => cellCoord(e.cell)).join(', ')}.`
            );
          }
        }
      }
    }

    // Column-based X-Wing
    const colPairs: Array<{ c: number; rows: [number, number] }> = [];
    for (let c = 0; c < 9; c++) {
      const rs = COLS[c].filter((cell) => (cand[cell] & bit) !== 0).map((cell) => Math.floor(cell / 9));
      if (rs.length === 2) colPairs.push({ c, rows: [rs[0], rs[1]] });
    }
    for (let i = 0; i < colPairs.length; i++) {
      for (let j = i + 1; j < colPairs.length; j++) {
        if (colPairs[i].rows[0] === colPairs[j].rows[0] && colPairs[i].rows[1] === colPairs[j].rows[1]) {
          const c1 = colPairs[i].c;
          const c2 = colPairs[j].c;
          const [r1, r2] = colPairs[i].rows;
          const corners = [r1 * 9 + c1, r1 * 9 + c2, r2 * 9 + c1, r2 * 9 + c2];
          const elims: Array<{ cell: number; digit: number }> = [];
          for (const row of [r1, r2]) {
            for (const cell of ROWS[row]) {
              const cc = cell % 9;
              if (cc !== c1 && cc !== c2 && (cand[cell] & bit) !== 0) elims.push({ cell, digit: d });
            }
          }
          if (elims.length > 0) {
            return makeElimStep(
              'x-wing',
              corners,
              elims,
              `Columns ${c1 + 1} & ${c2 + 1} × Rows ${r1 + 1} & ${r2 + 1}`,
              [...COLS[c1], ...COLS[c2], ...ROWS[r1], ...ROWS[r2]],
              `Track candidate ${d} across Columns ${c1 + 1} and ${c2 + 1} — its only two spots align in the same two rows.`,
              `X-Wing on ${d}: in Columns ${c1 + 1} and ${c2 + 1}, digit ${d} is locked to Rows ${r1 + 1} and ${r2 + 1} (${corners.map(cellCoord).join(', ')}). Eliminate ${d} from ${elims.map((e) => cellCoord(e.cell)).join(', ')}.`
            );
          }
        }
      }
    }
  }

  // 10. XY-Wing
  const bivalues: number[] = [];
  for (let i = 0; i < 81; i++) if (popcount(cand[i]) === 2) bivalues.push(i);
  for (const pivot of bivalues) {
    const [x, y] = maskDigits(cand[pivot]);
    const xBit = 1 << x;
    const yBit = 1 << y;
    const visibleBivalues = bivalues.filter((c) => sees(pivot, c));
    for (let i = 0; i < visibleBivalues.length; i++) {
      const p1 = visibleBivalues[i];
      if ((cand[p1] & xBit) === 0 || (cand[p1] & yBit) !== 0) continue;
      const z = maskDigits(cand[p1] ^ xBit)[0];
      const zBit = 1 << z;
      const targetMask = yBit | zBit;
      for (let j = 0; j < visibleBivalues.length; j++) {
        if (i === j) continue;
        const p2 = visibleBivalues[j];
        if (cand[p2] !== targetMask) continue;
        const elims: Array<{ cell: number; digit: number }> = [];
        for (let cell = 0; cell < 81; cell++) {
          if (cell === pivot || cell === p1 || cell === p2) continue;
          if ((cand[cell] & zBit) && sees(cell, p1) && sees(cell, p2)) {
            elims.push({ cell, digit: z });
          }
        }
        if (elims.length > 0) {
          return makeElimStep(
            'xy-wing',
            [pivot, p1, p2],
            elims,
            `Pivot ${cellCoord(pivot)} + Pincers ${cellCoord(p1)}, ${cellCoord(p2)}`,
            [pivot, p1, p2, ...elims.map((e) => e.cell)],
            `Look at bi-value pivot ${cellCoord(pivot)} {${x},${y}} and the two bi-value cells it sees sharing digit ${z}.`,
            `XY-Wing: pivot ${cellCoord(pivot)} {${x},${y}} connects pincers ${cellCoord(p1)} {${x},${z}} and ${cellCoord(p2)} {${y},${z}}. Whichever digit goes in ${cellCoord(pivot)}, one of the two pincers must be ${z} — so eliminate ${z} from cells seeing both pincers: ${elims.map((e) => cellCoord(e.cell)).join(', ')}.`
          );
        }
      }
    }
  }

  // 11. Swordfish (row-based & col-based)
  for (let d = 1; d <= 9; d++) {
    const bit = 1 << d;
    const rLines: Array<{ idx: number; mask: number }> = [];
    for (let r = 0; r < 9; r++) {
      let m = 0;
      for (let c = 0; c < 9; c++) if (cand[r * 9 + c] & bit) m |= 1 << c;
      const pc = popcount(m);
      if (pc >= 2 && pc <= 3) rLines.push({ idx: r, mask: m });
    }
    for (let i = 0; i < rLines.length; i++) {
      for (let j = i + 1; j < rLines.length; j++) {
        for (let k = j + 1; k < rLines.length; k++) {
          const union = rLines[i].mask | rLines[j].mask | rLines[k].mask;
          if (popcount(union) !== 3) continue;
          const rows = [rLines[i].idx, rLines[j].idx, rLines[k].idx];
          const cols: number[] = [];
          for (let c = 0; c < 9; c++) if (union & (1 << c)) cols.push(c);
          const focus: number[] = [];
          for (const r of rows) for (const c of cols) if (cand[r * 9 + c] & bit) focus.push(r * 9 + c);
          const elims: Array<{ cell: number; digit: number }> = [];
          for (const c of cols) {
            for (let r = 0; r < 9; r++) {
              if (!rows.includes(r) && (cand[r * 9 + c] & bit)) elims.push({ cell: r * 9 + c, digit: d });
            }
          }
          if (elims.length > 0) {
            return makeElimStep(
              'swordfish',
              focus,
              elims,
              `Rows ${rows.map((r) => r + 1).join(', ')} × Columns ${cols.map((c) => c + 1).join(', ')}`,
              [...rows.flatMap((r) => ROWS[r]), ...cols.flatMap((c) => COLS[c])],
              `Track candidate ${d} across three rows (${rows.map((r) => r + 1).join(', ')}) confined to three columns.`,
              `Swordfish on ${d}: in Rows ${rows.map((r) => r + 1).join(', ')}, digit ${d} only appears inside Columns ${cols.map((c) => c + 1).join(', ')}. Eliminate ${d} from all other cells in those three columns: ${elims.map((e) => cellCoord(e.cell)).join(', ')}.`
            );
          }
        }
      }
    }
  }

  // 12. Unique Rectangle Type 1
  for (let r1 = 0; r1 < 9; r1++) {
    for (let r2 = r1 + 1; r2 < 9; r2++) {
      for (let c1 = 0; c1 < 9; c1++) {
        for (let c2 = c1 + 1; c2 < 9; c2++) {
          const corners = [r1 * 9 + c1, r1 * 9 + c2, r2 * 9 + c1, r2 * 9 + c2];
          if (corners.some((idx) => board[idx] !== 0)) continue;
          const boxes = new Set(corners.map(boxOf));
          if (boxes.size !== 2) continue;
          const bi = corners.filter((idx) => popcount(cand[idx]) === 2);
          if (bi.length !== 3) continue;
          const pairMask = cand[bi[0]];
          if (!bi.every((idx) => cand[idx] === pairMask)) continue;
          const roof = corners.find((idx) => !bi.includes(idx))!;
          if ((cand[roof] & pairMask) === pairMask && popcount(cand[roof]) > 2) {
            const digits = maskDigits(pairMask);
            const elims = digits.map((d) => ({ cell: roof, digit: d }));
            return makeElimStep(
              'unique-rectangle',
              corners,
              elims,
              `Rectangle ${corners.map(cellCoord).join(', ')}`,
              corners,
              `Check the four cells at ${corners.map(cellCoord).join(', ')} forming a potential deadly 2-solution rectangle on {${digits.join(',')}}.`,
              `Unique Rectangle (Type 1): cells ${bi.map(cellCoord).join(', ')} are all {${digits.join(',')}} across exactly two boxes. If ${cellCoord(roof)} were also ${digits[0]} or ${digits[1]}, the puzzle would have two interchangeable solutions. Eliminate ${digits.join(' and ')} from ${cellCoord(roof)}.`
            );
          }
        }
      }
    }
  }

  return null;
}

export function solveWithHumanLogic(inputBoard: number[]): HumanSolveReport {
  const exact = solveExact(inputBoard, 9, { maxSolutions: 2 });
  const board = [...inputBoard];
  const cand = initCandidates(board);
  const steps: SolveStep[] = [];
  const counts: Partial<Record<TechniqueId, number>> = {};
  const stepOrder: Record<number, number> = {};
  let placementSeq = 0;
  let openingSamples = 0;
  let openingSum = 0;
  let maxRank = 0;
  let hardest: TechniqueMeta | null = null;

  if (exact.valid && exact.solutionCount === 1) {
    let guard = 0;
    while (guard++ < 400 && board.includes(0)) {
      if (openingSamples < 15) {
        // Count distinct empty cells immediately solvable via either Naked Single OR Hidden Single
        const solvableNow = new Set<number>();
        for (let i = 0; i < 81; i++) {
          if (board[i] === 0 && popcount(cand[i]) === 1) solvableNow.add(i);
        }
        for (const unit of ALL_UNITS) {
          for (let d = 1; d <= 9; d++) {
            const bit = 1 << d;
            let spot = -1;
            let cnt = 0;
            for (const c of unit.cells) {
              if (board[c] === 0 && (cand[c] & bit) !== 0) {
                spot = c;
                cnt++;
                if (cnt > 1) break;
              }
            }
            if (cnt === 1 && spot >= 0) solvableNow.add(spot);
          }
        }
        openingSum += solvableNow.size;
        openingSamples++;
      }
      const step = findNextHumanStep(board, cand);
      if (!step) break;
      steps.push(step);
      counts[step.technique] = (counts[step.technique] ?? 0) + 1;
      if (step.rank > maxRank) {
        maxRank = step.rank;
        hardest = TECHNIQUES[step.technique];
      }
      if (step.action === 'place' && step.cell !== undefined) {
        placementSeq++;
        stepOrder[step.cell] = placementSeq;
      }
      applyStep(board, cand, step);
    }
  }

  const avgOpenings = openingSamples > 0 ? Number((openingSum / openingSamples).toFixed(1)) : 0;
  const flowLabel: HumanSolveReport['flowLabel'] =
    avgOpenings >= 7.5 ? 'High Flow (Relaxing)' : avgOpenings >= 3.5 ? 'Balanced' : 'Narrow Path (Tight)';

  const solved = !board.includes(0);

  // Compute transparent difficulty tier and numeric score
  const weights: Record<TechniqueId, number> = {
    'full-house': 1,
    'naked-single': 2,
    'hidden-single': 3,
    'pointing-pair': 12,
    'box-line-reduction': 14,
    'naked-pair': 16,
    'hidden-pair': 24,
    'naked-triple': 28,
    'x-wing': 40,
    'xy-wing': 55,
    swordfish: 65,
    'unique-rectangle': 50,
  };

  let score = 0;
  for (const s of steps) score += weights[s.technique];
  if (!solved && exact.solutionCount === 1) score = Math.max(score + 120, 260);

  let difficulty: DifficultyTier = 'Easy';
  if (!solved) {
    difficulty = 'Expert';
  } else if (maxRank >= 8) {
    difficulty = 'Expert';
  } else if (maxRank >= 6) {
    difficulty = 'Hard';
  } else if (maxRank >= 4) {
    difficulty = 'Medium';
  } else {
    difficulty = 'Easy';
  }

  return {
    solvableByLogic: solved,
    uniqueSolution: exact.valid && exact.solutionCount === 1,
    solutionCount: exact.solutionCount,
    difficulty,
    score,
    hardestTechnique: hardest,
    techniqueCounts: counts,
    steps,
    finalBoard: board,
    solution: exact.solution,
    avgOpenings,
    flowLabel,
    stepOrder,
  };
}

export function computeStepOrderMap(puzzleStr: string): Record<number, number> {
  const report = solveWithHumanLogic(Array.from(puzzleStr, Number));
  return report.stepOrder;
}
