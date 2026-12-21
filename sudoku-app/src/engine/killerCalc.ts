/**
 * Killer Sudoku cage combination generator & filter.
 * Standard Killer rules: digits 1–9, strictly unique within a single cage.
 */

export interface KillerFilterOptions {
  cageSize: number; // 2..9
  targetSum: number; // 3..45
  mustInclude?: number[];
  mustExclude?: number[];
}

export function getCageCombinations(opts: KillerFilterOptions): number[][] {
  const { cageSize, targetSum } = opts;
  const include = new Set(opts.mustInclude ?? []);
  const exclude = new Set(opts.mustExclude ?? []);
  const results: number[][] = [];

  if (cageSize < 1 || cageSize > 9) return results;

  function backtrack(start: number, picked: number[], currentSum: number): void {
    const remaining = cageSize - picked.length;
    if (remaining === 0) {
      if (currentSum === targetSum) {
        for (const req of include) {
          if (!picked.includes(req)) return;
        }
        results.push([...picked]);
      }
      return;
    }

    // Prune with min/max possible sum from remaining digits
    let minRem = 0;
    let maxRem = 0;
    for (let i = 0; i < remaining; i++) {
      minRem += start + i;
      maxRem += 9 - i;
    }
    if (currentSum + minRem > targetSum || currentSum + maxRem < targetSum) return;

    for (let d = start; d <= 9 - remaining + 1; d++) {
      if (exclude.has(d)) continue;
      picked.push(d);
      backtrack(d + 1, picked, currentSum + d);
      picked.pop();
    }
  }

  backtrack(1, [], 0);
  return results;
}

export function getMinMaxSum(cageSize: number): { min: number; max: number } {
  let min = 0;
  let max = 0;
  for (let i = 0; i < cageSize; i++) {
    min += i + 1;
    max += 9 - i;
  }
  return { min, max };
}

export interface UniqueCageEntry {
  cageSize: number;
  sum: number;
  digits: number[];
}

export function getAllUniqueCages(): UniqueCageEntry[] {
  const out: UniqueCageEntry[] = [];
  for (let size = 2; size <= 8; size++) {
    const { min, max } = getMinMaxSum(size);
    for (let sum = min; sum <= max; sum++) {
      const combos = getCageCombinations({ cageSize: size, targetSum: sum });
      if (combos.length === 1) {
        out.push({ cageSize: size, sum, digits: combos[0] });
      }
    }
  }
  return out;
}
