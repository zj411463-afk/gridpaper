import bankData from '../data/puzzleBank.json';
import type { DifficultyTier } from './humanSolver';

export interface BankPuzzle {
  id: string;
  size: 4 | 6 | 9;
  tier: string;
  clues: number;
  hardest: string;
  score: number;
  puzzle: string;
  solution: string;
}

export const PUZZLE_BANK = bankData as {
  generatedAt: string;
  symmetry: string;
  verifiedUnique: boolean;
  pureLogicOnly: boolean;
  classic9: Record<DifficultyTier, BankPuzzle[]>;
  mini6: BankPuzzle[];
  kids4: BankPuzzle[];
};

const ALL_BY_ID = new Map<string, BankPuzzle>();
for (const tier of ['Easy', 'Medium', 'Hard', 'Expert'] as DifficultyTier[]) {
  for (const p of PUZZLE_BANK.classic9[tier]) ALL_BY_ID.set(p.id.toUpperCase(), p);
}
for (const p of PUZZLE_BANK.mini6) ALL_BY_ID.set(p.id.toUpperCase(), p);
for (const p of PUZZLE_BANK.kids4) ALL_BY_ID.set(p.id.toUpperCase(), p);

export function findPuzzleById(id: string): BankPuzzle | undefined {
  return ALL_BY_ID.get(id.trim().toUpperCase());
}

/**
 * Deterministic PRNG + symmetry-preserving isomorphism transform.
 * Relabeling digits and applying 90°/180°/270° rotations or reflections preserves:
 *  - exact 180° rotational symmetry
 *  - exact unique solution
 *  - exact human-logic difficulty grade and hardest technique!
 */
function mulberry32(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s += 0x6d2b79f5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function permuteDigits(str: string, map: number[]): string {
  let out = '';
  for (let i = 0; i < str.length; i++) {
    const d = str.charCodeAt(i) - 48;
    out += d > 0 ? String(map[d]) : '0';
  }
  return out;
}

function transformGrid(str: string, size: number, rot: number, flipX: boolean): string {
  const arr = new Array<string>(size * size);
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      let nr = r;
      let nc = c;
      if (flipX) nc = size - 1 - nc;
      for (let k = 0; k < rot; k++) {
        const tmp = nr;
        nr = nc;
        nc = size - 1 - tmp;
      }
      arr[nr * size + nc] = str[r * size + c];
    }
  }
  return arr.join('');
}

export function deriveIsomorphicPuzzle(base: BankPuzzle, variantIndex: number, seed = 101): BankPuzzle {
  if (variantIndex === 0) return base;
  const rng = mulberry32(seed + variantIndex * 7919 + base.id.charCodeAt(0) * 131);
  const digits = Array.from({ length: base.size }, (_, i) => i + 1);
  for (let i = digits.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [digits[i], digits[j]] = [digits[j], digits[i]];
  }
  const map = [0, ...digits];
  // 6x6 only allows 180° rotation (rot = 0 or 2) to preserve 2x3 box geometry
  const rot = base.size === 6 ? (rng() < 0.5 ? 0 : 2) : Math.floor(rng() * 4);
  const flipX = rng() < 0.5;

  const p1 = transformGrid(permuteDigits(base.puzzle, map), base.size, rot, flipX);
  const s1 = transformGrid(permuteDigits(base.solution, map), base.size, rot, flipX);
  return {
    ...base,
    id: `${base.id}-V${variantIndex}`,
    puzzle: p1,
    solution: s1,
  };
}

export function pickPuzzles(
  tier: DifficultyTier | 'Mixed',
  count: number,
  seed = 1
): BankPuzzle[] {
  const rng = mulberry32(seed * 9973 + count * 31);
  const pool: BankPuzzle[] =
    tier === 'Mixed'
      ? [
          ...PUZZLE_BANK.classic9.Easy,
          ...PUZZLE_BANK.classic9.Medium,
          ...PUZZLE_BANK.classic9.Hard,
          ...PUZZLE_BANK.classic9.Expert,
        ]
      : [...PUZZLE_BANK.classic9[tier]];

  // Shuffle base pool deterministically
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const out: BankPuzzle[] = [];
  for (let i = 0; i < count; i++) {
    const base = pool[i % pool.length];
    const cycle = Math.floor(i / pool.length);
    out.push(deriveIsomorphicPuzzle(base, cycle, seed + i * 17));
  }
  return out;
}

export function pickKidsPuzzles(size: 4 | 6, count: number, seed = 1): BankPuzzle[] {
  const basePool = size === 4 ? PUZZLE_BANK.kids4 : PUZZLE_BANK.mini6;
  const rng = mulberry32(seed * 6151 + size * 13);
  const pool = [...basePool];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const out: BankPuzzle[] = [];
  for (let i = 0; i < count; i++) {
    const base = pool[i % pool.length];
    const cycle = Math.floor(i / pool.length);
    out.push(deriveIsomorphicPuzzle(base, cycle, seed + i * 29));
  }
  return out;
}

export function getDailyPuzzle(date = new Date()): BankPuzzle {
  const dayNum = Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86400000);
  const pool = PUZZLE_BANK.classic9.Medium;
  const base = pool[Math.abs(dayNum) % pool.length];
  return deriveIsomorphicPuzzle(base, Math.floor(dayNum / pool.length) % 97, dayNum);
}
