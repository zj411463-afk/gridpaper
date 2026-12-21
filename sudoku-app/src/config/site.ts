export const BASE_PATH = '/sudoku';

/** Prefixes any internal Sudoku route or public asset with `/sudoku` cleanly (no trailing slash). */
export function u(path: string): string {
  if (!path || path === '/') return BASE_PATH;
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('mailto:') || path.startsWith('#')) {
    return path;
  }
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (clean === BASE_PATH || clean.startsWith(`${BASE_PATH}/`)) return clean;
  return `${BASE_PATH}${clean}`;
}

export const SITE = {
  brand: 'MMGrid',
  name: 'MMGrid Sudoku',
  tagline: 'Free Exact-Scale Printable & E-Ink Sudoku Studio by MMGrid',
  shortTagline: 'Printable & E-Ink Sudoku Studio',
  rootDomain: 'https://mmgrid.com',
  basePath: BASE_PATH,
  domain: `https://mmgrid.com${BASE_PATH}`,
  email: 'hello@mmgrid.com',
  locale: 'en',
  author: 'MMGrid Editorial & Puzzle Engine',
  publishedDate: '2026-12-21',
  licenseNote: '100% free for personal, classroom, library, and care-home use. Zero watermarks, zero sign-up.',
} as const;

/** Verified live sibling URLs on https://mmgrid.com (from mmgrid.com/sitemap.xml) for clean bidirectional SEO internal linking. */
export const MMGRID_SIBLINGS = {
  home: 'https://mmgrid.com/',
  einkNotebook: 'https://mmgrid.com/eink-notebook',
  remarkableTemplates: 'https://mmgrid.com/remarkable-templates',
  kindleScribeTemplates: 'https://mmgrid.com/kindle-scribe-templates',
  goodnotesTemplates: 'https://mmgrid.com/goodnotes-templates',
  teacherWorksheets: 'https://mmgrid.com/teacher-worksheets',
  lowVisionGraphPaper: 'https://mmgrid.com/low-vision-graph-paper',
  multiplicationChart: 'https://mmgrid.com/multiplication-chart',
  coordinatePlane: 'https://mmgrid.com/coordinate-plane',
  quarterInchGraphPaper: 'https://mmgrid.com/quarter-inch-graph-paper',
  dotGridPaper: 'https://mmgrid.com/dot-grid-paper',
  actualSizeGuide: 'https://mmgrid.com/guides/how-to-print-graph-paper-at-actual-size',
} as const;

export interface NavItem {
  label: string;
  href: string;
  children?: { label: string; href: string; desc: string }[];
}

export const NAV_ITEMS: NavItem[] = [
  {
    label: 'E-Ink Books',
    href: u('/eink'),
    children: [
      { label: 'All-Tablet E-Ink Builder', href: u('/eink'), desc: '21 exact device sizes · PDF bookmarks + links' },
      { label: 'reMarkable 2 & Paper Pro', href: u('/remarkable'), desc: '157×210 mm & 180×240 mm + Move' },
      { label: 'Kindle Scribe', href: u('/kindle-scribe'), desc: '10.2″ & 11″ with Send-to-Kindle guide' },
      { label: 'Supernote Nomad & Manta', href: u('/supernote'), desc: 'A6X2 & A5X2 Partner App / Cloud setup' },
      { label: 'BOOX, Kobo & Quaderno', href: u('/boox'), desc: 'Note Air, Go 10.3, Elipsa 2E, Quaderno' },
    ],
  },
  {
    label: 'Printable PDFs',
    href: u('/printable'),
    children: [
      { label: 'Printable Sudoku Studio', href: u('/printable'), desc: '8 instant packs + custom 1/2/4/6-up PDFs' },
      { label: 'Large Print (42pt Seniors)', href: u('/large-print'), desc: '1 per page + true 2-up large-print answers' },
      { label: '4 Per Page & By Difficulty', href: u('/printable/4-per-page'), desc: 'Easy, Medium, Hard, Expert & 4-up sheets' },
      { label: 'Blank Sudoku Grids', href: u('/blank-grid'), desc: '4×4, 6×6, 9×9, 16×16 & Samurai templates' },
      { label: 'Kids 4×4 & 6×6', href: u('/kids'), desc: 'Shapes & numbers for ages 4–10' },
      { label: 'Teacher Class Packs', href: u('/teacher-worksheets'), desc: 'Anti-cheat unique sheets, cut lines & 5 lessons' },
    ],
  },
  {
    label: 'Tools',
    href: u('/solver'),
    children: [
      { label: 'Spoiler-Free Hint Solver', href: u('/solver'), desc: '3-level progressive hints, X-Sudoku & share URL' },
      { label: 'Uniqueness & Flow Grader', href: u('/checker'), desc: 'Verify unique solution, hardest step & flow score' },
      { label: 'Killer Cage Calculator', href: u('/killer-calculator'), desc: 'Filter cage sums with must/exclude digits' },
    ],
  },
  {
    label: 'Learn',
    href: u('/techniques'),
    children: [
      { label: 'Interactive Technique Drills', href: u('/techniques'), desc: '30-second clickable drills for 7 core tactics' },
      { label: 'NYT Sudoku Reset & Hints', href: u('/guides/nyt-hints'), desc: 'Live DST-safe countdown & spoiler-free workflow' },
      { label: 'How We Make Puzzles', href: u('/how-we-make-puzzles'), desc: '180° symmetry, bank stats & daily curation gate' },
    ],
  },
];

export interface EinkDeviceSpec {
  id: string;
  name: string;
  brand: 'reMarkable' | 'Amazon Kindle' | 'Supernote' | 'BOOX' | 'Kobo' | 'Fujitsu Quaderno' | 'Apple iPad';
  widthMm: number;
  heightMm: number;
  resolution: string;
  aspect: string;
  colorCapable: boolean;
  toolbarSafeMm: number;
  importSummary: string;
}

export const EINK_DEVICES: EinkDeviceSpec[] = [
  // reMarkable (4 models)
  {
    id: 'remarkable2',
    name: 'reMarkable 2 (10.3")',
    brand: 'reMarkable',
    widthMm: 157,
    heightMm: 210,
    resolution: '1404 × 1872 (226 PPI)',
    aspect: '3:4',
    colorCapable: false,
    toolbarSafeMm: 15,
    importSummary: 'Drag into my.remarkable.com or the reMarkable desktop/mobile app.',
  },
  {
    id: 'remarkable-pure',
    name: 'reMarkable Paper Pure (10.3")',
    brand: 'reMarkable',
    widthMm: 157,
    heightMm: 210,
    resolution: '1404 × 1872 (226 PPI)',
    aspect: '3:4',
    colorCapable: false,
    toolbarSafeMm: 15,
    importSummary: 'Upload via my.remarkable.com or reMarkable app; no Connect plan required.',
  },
  {
    id: 'remarkable-pro',
    name: 'reMarkable Paper Pro (11.8")',
    brand: 'reMarkable',
    widthMm: 180,
    heightMm: 240,
    resolution: '1620 × 2160 Gallery 3 Color',
    aspect: '3:4',
    colorCapable: true,
    toolbarSafeMm: 16,
    importSummary: 'Upload via my.remarkable.com or app; enables subtle cobalt answer keys.',
  },
  {
    id: 'remarkable-move',
    name: 'reMarkable Paper Pro Move (7.3")',
    brand: 'reMarkable',
    widthMm: 114,
    heightMm: 152,
    resolution: 'Compact 3:4 Color E-Ink',
    aspect: '3:4',
    colorCapable: true,
    toolbarSafeMm: 11,
    importSummary: 'Compact pocket sizing via my.remarkable.com with large touch targets.',
  },

  // Amazon Kindle Scribe (2 models)
  {
    id: 'kindle-scribe-10',
    name: 'Kindle Scribe 10.2" (2022/2024)',
    brand: 'Amazon Kindle',
    widthMm: 157,
    heightMm: 210,
    resolution: '1860 × 2480 (300 PPI)',
    aspect: '3:4',
    colorCapable: false,
    toolbarSafeMm: 15,
    importSummary: 'Must use Send to Kindle and keep original PDF format (do not copy via USB).',
  },
  {
    id: 'kindle-scribe-11',
    name: 'Kindle Scribe 11" / Colorsoft',
    brand: 'Amazon Kindle',
    widthMm: 168,
    heightMm: 224,
    resolution: '300 PPI Carta / Colorsoft',
    aspect: '3:4',
    colorCapable: true,
    toolbarSafeMm: 16,
    importSummary: 'Must use Send to Kindle (web or app) and keep PDF layout intact for stylus + links.',
  },

  // Supernote (3 models)
  {
    id: 'supernote-nomad',
    name: 'Supernote Nomad (7.8" A6 X2)',
    brand: 'Supernote',
    widthMm: 119,
    heightMm: 159,
    resolution: '1404 × 1872 (300 PPI)',
    aspect: '3:4',
    colorCapable: false,
    toolbarSafeMm: 11,
    importSummary: 'Send via Supernote Partner app, Supernote Cloud, or Wi-Fi Browse & Access into /Document.',
  },
  {
    id: 'supernote-manta',
    name: 'Supernote Manta (10.7" A5 X2)',
    brand: 'Supernote',
    widthMm: 163,
    heightMm: 217,
    resolution: '1920 × 2560 (300 PPI)',
    aspect: '3:4',
    colorCapable: false,
    toolbarSafeMm: 15,
    importSummary: 'Drop into /Document via Partner app, Cloud, or USB; both PDF links & outline bookmarks work.',
  },
  {
    id: 'supernote-a5x',
    name: 'Supernote A5 X (10.3")',
    brand: 'Supernote',
    widthMm: 157,
    heightMm: 210,
    resolution: '1404 × 1872 (226 PPI)',
    aspect: '3:4',
    colorCapable: false,
    toolbarSafeMm: 15,
    importSummary: 'Transfer to /Document via Supernote Cloud, Partner app, or USB.',
  },

  // BOOX (4 models covering 7" to 13.3")
  {
    id: 'boox-go-7',
    name: 'BOOX Go 7 / Go Color 7 (7")',
    brand: 'BOOX',
    widthMm: 107,
    heightMm: 142,
    resolution: '1264 × 1680 (300 PPI)',
    aspect: '3:4',
    colorCapable: true,
    toolbarSafeMm: 10,
    importSummary: 'Open in BOOX NeoReader via BOOXDrop Wi-Fi transfer; disable crop/reflow.',
  },
  {
    id: 'boox-tab-mini-c',
    name: 'BOOX Tab Mini C / Nova (7.8")',
    brand: 'BOOX',
    widthMm: 119,
    heightMm: 159,
    resolution: '1404 × 1872 Kaleido 3',
    aspect: '3:4',
    colorCapable: true,
    toolbarSafeMm: 11,
    importSummary: 'Send via BOOXDrop and open in NeoReader; both tap links and sidebar TOC bookmarks work.',
  },
  {
    id: 'boox-note-air',
    name: 'BOOX Note Air / Go 10.3" (10.3")',
    brand: 'BOOX',
    widthMm: 157,
    heightMm: 210,
    resolution: '1860 × 2480 (300 PPI)',
    aspect: '3:4',
    colorCapable: true,
    toolbarSafeMm: 15,
    importSummary: 'Transfer via BOOXDrop or Google Drive into NeoReader; keep Original Page view.',
  },
  {
    id: 'boox-note-max',
    name: 'BOOX Note Max / Tab X C (13.3")',
    brand: 'BOOX',
    widthMm: 202,
    heightMm: 270,
    resolution: '2400 × 3200 (300 PPI)',
    aspect: '3:4',
    colorCapable: true,
    toolbarSafeMm: 16,
    importSummary: 'Full A4-class 13.3" canvas for NeoReader with huge pencil-mark space.',
  },

  // Kobo (3 models)
  {
    id: 'kobo-libra-colour',
    name: 'Kobo Libra Colour (7")',
    brand: 'Kobo',
    widthMm: 107,
    heightMm: 142,
    resolution: '1264 × 1680 Kaleido 3',
    aspect: '3:4',
    colorCapable: true,
    toolbarSafeMm: 10,
    importSummary: 'Sync via Dropbox/Google Drive or USB; write with Kobo Stylus 2 directly on PDF.',
  },
  {
    id: 'kobo-sage',
    name: 'Kobo Sage (8")',
    brand: 'Kobo',
    widthMm: 122,
    heightMm: 162,
    resolution: '1440 × 1920 (300 PPI)',
    aspect: '3:4',
    colorCapable: false,
    toolbarSafeMm: 11,
    importSummary: 'Transfer via Dropbox or USB; supports direct stylus markup and tap links.',
  },
  {
    id: 'kobo-elipsa',
    name: 'Kobo Elipsa / Elipsa 2E (10.3")',
    brand: 'Kobo',
    widthMm: 157,
    heightMm: 210,
    resolution: '1404 × 1872 (227 PPI)',
    aspect: '3:4',
    colorCapable: false,
    toolbarSafeMm: 15,
    importSummary: 'Sync via Dropbox, Google Drive, or USB for full-screen write-on PDF solving.',
  },

  // Fujitsu Quaderno (2 models)
  {
    id: 'quaderno-a5',
    name: 'Fujitsu Quaderno A5 (10.3")',
    brand: 'Fujitsu Quaderno',
    widthMm: 148,
    heightMm: 210,
    resolution: 'ISO A5 Exact Ratio',
    aspect: '1:1.414',
    colorCapable: true,
    toolbarSafeMm: 13,
    importSummary: 'Transfer via Quaderno PC/Mobile App (native PDF-first OS — zero conversion).',
  },
  {
    id: 'quaderno-a4',
    name: 'Fujitsu Quaderno A4 (13.3")',
    brand: 'Fujitsu Quaderno',
    widthMm: 210,
    heightMm: 297,
    resolution: 'ISO A4 Exact Ratio',
    aspect: '1:1.414',
    colorCapable: true,
    toolbarSafeMm: 16,
    importSummary: 'Native ISO A4 PDF via Quaderno App; works both on screen and printed 1:1 on A4 paper.',
  },

  // Apple iPad / Tablets (3 models)
  {
    id: 'ipad-mini',
    name: 'iPad mini (8.3" GoodNotes / Notability)',
    brand: 'Apple iPad',
    widthMm: 135,
    heightMm: 180,
    resolution: 'Retina 3:4 Portrait',
    aspect: '3:4',
    colorCapable: true,
    toolbarSafeMm: 10,
    importSummary: 'Open in GoodNotes, Notability, or Apple Books; use Read-Only mode for 1-tap links.',
  },
  {
    id: 'ipad-goodnotes',
    name: 'iPad 11" / Air / Pro (GoodNotes)',
    brand: 'Apple iPad',
    widthMm: 165,
    heightMm: 220,
    resolution: 'Retina 3:4 Portrait',
    aspect: '3:4',
    colorCapable: true,
    toolbarSafeMm: 12,
    importSummary: 'Import into GoodNotes/Notability; toggle Read-Only mode (or long-press) to tap links.',
  },
  {
    id: 'ipad-13',
    name: 'iPad 13" Air / Pro (Large Canvas)',
    brand: 'Apple iPad',
    widthMm: 198,
    heightMm: 264,
    resolution: 'Retina 3:4 Large',
    aspect: '3:4',
    colorCapable: true,
    toolbarSafeMm: 14,
    importSummary: 'Import into GoodNotes/Notability/PDF Expert with full outline bookmarks sidebar.',
  },
];

export const EINK_BRAND_ORDER: EinkDeviceSpec['brand'][] = [
  'reMarkable',
  'Amazon Kindle',
  'Supernote',
  'BOOX',
  'Kobo',
  'Fujitsu Quaderno',
  'Apple iPad',
];
