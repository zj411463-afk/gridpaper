import type { DifficultyTier } from '../engine/humanSolver';

export interface TechniqueGuide {
  slug: string;
  name: string;
  tier: DifficultyTier;
  summary: string;
  intuition: string;
  howToSpot: string[];
  commonMistake: string;
  drill: {
    prompt: string;
    puzzle: string;
    candidates: Record<number, number[]>;
    patternCells: number[];
    targetCells: number[];
    successText: string;
    hintText: string;
  };
}

const EMPTY_81 = '0'.repeat(81);

function withGivens(entries: Array<[number, number]>): string {
  const arr = Array.from(EMPTY_81);
  for (const [idx, val] of entries) arr[idx] = String(val);
  return arr.join('');
}

export const TECHNIQUE_GUIDES: TechniqueGuide[] = [
  {
    slug: 'naked-and-hidden-singles',
    name: 'Naked & Hidden Singles',
    tier: 'Easy',
    summary: 'The two foundational moves that solve 100% of Easy puzzles and form the finishing domino chain of every Expert board.',
    intuition:
      'A Naked Single asks “what is left for this square?” (only 1 digit fits). A Hidden Single flips the question to “where can digit X still go in this box, row, or column?” (only 1 square accepts it).',
    howToSpot: [
      'Scan boxes with the most filled digits first — full rows/columns cross-hatch quickly.',
      'Sweep one digit at a time from 1 through 9, mentally shading rows and columns that already hold that digit.',
      'Whenever only a single empty square survives inside a 3×3 box, place that Hidden Single immediately — even if that cell has other possible candidates.',
    ],
    commonMistake:
      'Confusing a cell that looks open with a Naked Single without checking its intersecting 3×3 box. Always verify row + column + box together.',
    drill: {
      prompt: 'Cross-hatch digit 7 into the center box (Box 5). Click the ONLY square in Box 5 where 7 can legally go:',
      puzzle: withGivens([
        [27, 7], // R4C1 = 7 (blocks Row 4)
        [52, 7], // R6C8 = 7 (blocks Row 6)
        [3, 7],  // R1C4 = 7 (blocks Col 4)
        [77, 7], // R9C6 = 7 (blocks Col 6)
      ]),
      candidates: {
        40: [2, 5, 7],
      },
      patternCells: [27, 52, 3, 77],
      targetCells: [40], // R5C5
      successText: 'R5C5 is a Hidden Single for 7! Row 4, Row 6, Column 4, and Column 6 are all blocked by the four amber 7s, leaving R5C5 as the sole home for 7 in Box 5.',
      hintText: 'Trace horizontally from R4C1 and R6C8, and vertically from R1C4 and R9C6 into the center 3×3 box.',
    },
  },
  {
    slug: 'pointing-pairs',
    name: 'Pointing Pairs & Box-Line Reduction',
    tier: 'Medium',
    summary: 'Locked Candidates: the #1 bridge technique that breaks open Medium and NYT Hard puzzles without complex chains.',
    intuition:
      'When every remaining spot for a digit inside a 3×3 box sits in a single row (or column), that box “claims” the digit for that entire line — so no other box on that line can contain it.',
    howToSpot: [
      'Mark Snyder corner candidates inside each 3×3 box whenever a digit has only 2 or 3 possible squares.',
      'If those 2–3 marks align horizontally or vertically, look straight down the rest of that row or column outside the box.',
      'Cross off that digit from any peer cell on the same line (and do the reverse for Box-Line Reduction: if a row’s only spots for a digit sit inside one box, clear the rest of that box).',
    ],
    commonMistake:
      'Trying to place one of the two pointing cells immediately. A Pointing Pair does NOT tell you which of the two cells holds the digit — it only eliminates candidates outside the box.',
    drill: {
      prompt: 'In Box 1 (top-left), candidate 4 only appears in Row 2 (R2C1 and R2C3, highlighted amber). Click the two cells outside Box 1 in Row 2 where candidate 4 must be eliminated:',
      puzzle: withGivens([
        [0, 1], [1, 8], [2, 6],
        [10, 5], [18, 9], [19, 3], [20, 2],
      ]),
      candidates: {
        9: [4, 7],
        11: [4, 7],
        13: [4, 6, 9],
        16: [2, 4, 8],
        17: [2, 8],
      },
      patternCells: [9, 11],
      targetCells: [13, 16],
      successText: 'Because 4 must live in either R2C1 or R2C3 inside Box 1, it is locked into Row 2 — eliminating 4 from R2C5 and R2C8.',
      hintText: 'Look right across Row 2 outside Box 1 for any empty squares that currently list 4 as a candidate.',
    },
  },
  {
    slug: 'naked-pairs',
    name: 'Naked Pairs & Triples',
    tier: 'Medium',
    summary: 'When two cells in a unit can only hold the exact same two digits, those digits are permanently reserved for them.',
    intuition:
      'If two people are guaranteed to occupy seats A and B, nobody else in the row can sit in A or B — and those two people cannot sit anywhere else in the row either.',
    howToSpot: [
      'Scan rows, columns, and 3×3 boxes for cells that have narrowed down to exactly two pencil marks (bi-value cells).',
      'Whenever two cells in the same house show the identical pair — such as {3, 8} and {3, 8} — lock them visually.',
      'Erase 3 and 8 from every other empty cell in that shared house (even if the pair also shares a second house, like both a row and a box, you can clean both!).',
    ],
    commonMistake:
      'Assuming a Naked Triple requires all three cells to hold all three digits. In fact, {1,2}, {2,3}, and {1,3} in the same unit form a completely valid Naked Triple because their combined union has only three digits.',
    drill: {
      prompt: 'In Row 4, cells R4C2 and R4C7 both hold only {3, 8} (amber). Click the two peer cells in Row 4 where 3 or 8 can be eliminated:',
      puzzle: withGivens([
        [27, 1], [29, 4], [31, 6], [34, 9], [35, 2],
      ]),
      candidates: {
        28: [3, 8],
        30: [3, 5, 7],
        32: [5, 7, 8],
        33: [3, 8],
      },
      patternCells: [28, 33],
      targetCells: [30, 32],
      successText: 'R4C2 and R4C7 reserve 3 and 8 for themselves, stripping 3 from R4C4 and 8 from R4C6 — leaving a fresh {5, 7} pair!',
      hintText: 'Check the remaining empty squares in Row 4 that still include either 3 or 8 among their small candidates.',
    },
  },
  {
    slug: 'hidden-pairs',
    name: 'Hidden Pairs',
    tier: 'Hard',
    summary: 'Two digits secretly restricted to the exact same two squares inside a row, column, or box — letting you strip away all clutter.',
    intuition:
      'Unlike a Naked Pair (which stands out because the cells only have two marks), a Hidden Pair hides inside cluttered cells carrying 4–6 candidates. You spot it by tracking digits rather than cells.',
    howToSpot: [
      'Pick a box or line and count how many cells contain each missing digit.',
      'Whenever two different digits (say 2 and 9) each appear in only two squares — and they are the exact same two squares — you have found a Hidden Pair.',
      'Delete every OTHER candidate from those two squares, converting the Hidden Pair into a clean Naked Pair.',
    ],
    commonMistake:
      'Removing the pair digits from outside cells instead of removing extra candidates from INSIDE the two Hidden Pair cells (by definition, the pair digits do not exist anywhere else in that unit).',
    drill: {
      prompt: 'Inside Box 1 (top-left), digits 2 and 9 appear ONLY in R1C2 and R3C3 (amber). Click those two cells to strip away their extra cluttered candidates:',
      puzzle: withGivens([
        [0, 5], [2, 1], [10, 8], [18, 6],
      ]),
      candidates: {
        1: [2, 4, 7, 9],
        9: [3, 4, 7],
        11: [3, 4],
        19: [3, 7],
        20: [2, 3, 4, 9],
      },
      patternCells: [1, 20],
      targetCells: [1, 20],
      successText: 'Removing 4 and 7 from R1C2 and 3 and 4 from R3C3 locks both cells to {2, 9} — which immediately creates a Naked Triple {3, 4, 7} in the rest of Box 1!',
      hintText: 'Click the two amber cells where 2 and 9 are locked (R1C2 and R3C3) to clean their extra candidates.',
    },
  },
  {
    slug: 'x-wing',
    name: 'X-Wing (and Swordfish)',
    tier: 'Hard',
    summary: 'The most iconic advanced Sudoku pattern: a four-corner rectangle that locks a single digit across two rows and two columns.',
    intuition:
      'If digit 6 can only sit in Columns 2 or 8 in Row 2, and again only in Columns 2 or 8 in Row 7, then 6 MUST occupy one of the two opposite diagonals of that rectangle. Either way, both Columns 2 and 8 get their 6 inside Rows 2 and 7 — clearing every other 6 in Columns 2 and 8.',
    howToSpot: [
      'Filter mentally (or with highlighter) for a single digit that has few placements left.',
      'Find two rows where that digit has exactly two candidate positions each.',
      'Verify that those two positions fall in the exact same pair of columns (forming a rectangle). Eliminate that digit from all OTHER rows in those two columns.',
    ],
    commonMistake:
      'Eliminating along the same two rows instead of perpendicular along the two cover columns. Remember: base lines have only 2 spots; eliminations ALWAYS happen along the perpendicular cover lines.',
    drill: {
      prompt: 'X-Wing on digit 6: In Rows 2 and 7, digit 6 only fits in Columns 2 and 8 (four amber corners). Click the TWO cells in Columns 2 and 8 where 6 must be eliminated:',
      puzzle: withGivens([
        [12, 3], [14, 9], [57, 1], [59, 4],
      ]),
      candidates: {
        10: [5, 6],     // R2C2
        16: [2, 6],     // R2C8
        55: [6, 8],     // R7C2
        61: [6, 9],     // R7C8
        37: [1, 6, 7],  // R5C2 (target in Col 2)
        43: [3, 6, 8],  // R5C8 (target in Col 8)
      },
      patternCells: [10, 16, 55, 61],
      targetCells: [37, 43],
      successText: 'R5C2 and R5C8 both lose candidate 6 because Rows 2 and 7 already guarantee one 6 in Column 2 and one 6 in Column 8.',
      hintText: 'Scan straight down Column 2 and Column 8 outside Rows 2 and 7 for squares still holding candidate 6.',
    },
  },
  {
    slug: 'xy-wing',
    name: 'XY-Wing (Y-Wing)',
    tier: 'Expert',
    summary: 'A compact three-cell logic hinge ({X,Y} seeing {X,Z} and {Y,Z}) that eliminates Z without needing a full chain.',
    intuition:
      'Think of the pivot cell {X,Y} as a light switch with only two positions. Flip it to X and Pincer 1 is forced to become Z; flip it to Y and Pincer 2 is forced to become Z. Either way, one of the two pincers MUST be Z — so any square that sees BOTH pincers can never be Z.',
    howToSpot: [
      'Highlight all bi-value cells (squares with exactly 2 candidates left).',
      'Pick a candidate pivot {X,Y} and look for two bi-value peers it sees — one holding {X,Z} and another holding {Y,Z} — that do NOT both lie in the exact same house as each other.',
      'Check the intersection of cells seen simultaneously by Pincer 1 and Pincer 2: eliminate Z from every cell there.',
    ],
    commonMistake:
      'Checking cells that see the pivot instead of cells that see BOTH pincers. The pivot only connects the two pincers; the elimination zone is the mutual peer set of the two pincers!',
    drill: {
      prompt: 'Pivot R2C2 {4, 7} sees Pincer 1 at R2C8 {4, 9} and Pincer 2 at R6C2 {7, 9} (all three amber). Click the cell seeing BOTH pincers where candidate 9 is eliminated:',
      puzzle: withGivens([
        [0, 1], [8, 2], [72, 3], [80, 5],
      ]),
      candidates: {
        10: [4, 7], // Pivot R2C2
        16: [4, 9], // Pincer 1 R2C8
        46: [7, 9], // Pincer 2 R6C2
        52: [3, 8, 9], // Target R6C8 (sees both R2C8 via Col 8 and R6C2 via Row 6!)
      },
      patternCells: [10, 16, 46],
      targetCells: [52],
      successText: 'R6C8 sees R2C8 (same Column 8) and R6C2 (same Row 6). Whether pivot R2C2 is 4 or 7, one pincer becomes 9 — proving R6C8 can never be 9!',
      hintText: 'Find the fourth corner of the rectangle that shares Row 6 with R6C2 and Column 8 with R2C8.',
    },
  },
  {
    slug: 'unique-rectangle',
    name: 'Unique Rectangle (Type 1)',
    tier: 'Expert',
    summary: 'Leverages Sudoku’s fundamental rule — every valid puzzle has exactly one unique solution — to eliminate deadly patterns.',
    intuition:
      'If four empty cells across two rows, two columns, and EXACTLY two 3×3 boxes ever ended up holding only {A, B}, you could swap A and B around the rectangle to produce two valid solutions. Because proper puzzles forbid multiple solutions, any single corner carrying extra candidates must NOT become A or B.',
    howToSpot: [
      'Find three bi-value cells with the exact same pair {A, B} arranged as three corners of a rectangle across two boxes.',
      'Inspect the fourth corner (the “roof”): it must share the same two boxes so all four cells span exactly 2 boxes total (not 4 boxes!).',
      'If the roof holds {A, B} plus at least one extra candidate, eliminate both A and B from the roof.',
    ],
    commonMistake:
      'Applying Unique Rectangle across FOUR different 3×3 boxes! A deadly swap only preserves box rules when the four corners sit inside exactly TWO 3×3 boxes.',
    drill: {
      prompt: 'Cells R1C1, R1C4, and R3C1 all hold only {5, 8} across Boxes 1 and 2 (amber). Click the fourth corner “roof” cell where 5 and 8 must be eliminated to avoid a deadly 2-solution loop:',
      puzzle: withGivens([
        [9, 1], [12, 4], [19, 2], [22, 7],
      ]),
      candidates: {
        0: [5, 8],      // R1C1 (Box 1)
        3: [5, 8],      // R1C4 (Box 2)
        18: [5, 8],     // R3C1 (Box 1)
        21: [3, 5, 8],  // R3C4 (Box 2 — roof!)
      },
      patternCells: [0, 3, 18],
      targetCells: [21],
      successText: 'R3C4 must be 3! If R3C4 became 5 or 8, the four cells {R1C1, R1C4, R3C1, R3C4} across Boxes 1 and 2 would form an unresolvable two-solution swap.',
      hintText: 'Complete the rectangle formed by R1C1, R1C4, and R3C1 inside Box 2.',
    },
  },
];
