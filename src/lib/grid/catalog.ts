import type { GridCategory, PresetPageDefinition, StyleDefinition } from './types';

export const CATEGORIES: { id: GridCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'math', label: 'Math & Science' },
  { id: 'draw', label: 'Drawing & Design' },
  { id: 'write', label: 'Writing & Notes' },
  { id: 'craft', label: 'Crafts' },
  { id: 'plan', label: 'Planners & Tables' },
];

export const STYLES: StyleDefinition[] = [
  {
    id: 'square',
    slug: '',
    name: 'Square Grid',
    shortDesc: 'Classic Cartesian quad-ruled grid paper',
    cat: 'math',
    seoTitle: 'Free Printable Graph Paper (PDF)',
    seoDescription: 'Customize square graph paper in 1/4 inch, 1/2 inch, 1 inch, 1 cm, or 5 mm. Download a true-to-scale vector PDF for free.',
    uses: ['Math homework & algebra', 'Geometry & area plots', 'Floor plans & layouts', 'General sketching'],
    faq: [
      { q: 'Does this square graph paper print at exact scale?', a: 'Yes. The PDF uses real physical dimensions in points. Choose Actual Size (100%) in your printer dialog.' },
      { q: 'Can I switch between inches and centimeters?', a: 'Yes. Select 1/4 in, 1/2 in, 1 in, 1/8 in, 5 mm, or 1 cm right on the page.' },
    ],
  },
  {
    id: 'engineering',
    slug: 'engineering-graph-paper',
    name: 'Engineering',
    shortDesc: '5-square major blocks with crisp outer border',
    cat: 'math',
    defaultColor: '#86C9A0',
    defaultSizeMm: 5.08,
    seoTitle: 'Free Printable Engineering Graph Paper (PDF)',
    seoDescription: 'Printable engineering graph paper PDF with 5-square major blocks and framing border (instant free download, not physical pads).',
    uses: ['Engineering homework & lab notes', 'Circuit & mechanical schematics', 'Structural sketches', 'STEM exams'],
    faq: [
      { q: 'What spacing does classic engineering paper use?', a: 'Standard US engineering pads use 5 squares per inch (1/5 inch) with bold major lines every 5 squares, or 5 mm metric.' },
    ],
  },
  {
    id: 'coord4',
    slug: 'coordinate-plane',
    name: 'Coordinate Plane',
    shortDesc: '4-quadrant X/Y axes with arrows & labels',
    cat: 'math',
    defaultSizeMm: 6.35,
    seoTitle: 'Free Printable Coordinate Plane Graph Paper (PDF)',
    seoDescription: 'Printable 4-quadrant coordinate plane PDF with X and Y axes, numbered or blank grids, 1st-quadrant sheets, and 6-per-page classroom templates.',
    uses: ['Algebra & linear equations', 'Plotting ordered pairs', 'Middle & high school math', 'Function graphing'],
    faq: [
      { q: 'Can I print numbered, unnumbered, or 1st-quadrant axes?', a: 'Yes. Switch between 4-Quadrant Numbered, 4-Quadrant Blank, 1st Quadrant, and 6-per-page classroom grids right above the download button.' },
      { q: 'Does the 1/4 inch coordinate grid mark every inch?', a: 'Yes. Major grid lines and axis labels align with every 4 squares (1 inch) at 1/4 inch spacing.' },
    ],
  },
  {
    id: 'coord1',
    slug: 'first-quadrant-graph-paper',
    name: '1st Quadrant',
    shortDesc: 'Positive X/Y quadrant with numbered origin',
    cat: 'math',
    defaultSizeMm: 6.35,
    seoTitle: 'Free Printable 1st Quadrant Coordinate Grid Paper (PDF)',
    seoDescription: 'Single-quadrant positive coordinate plane PDF with origin (0,0) and labeled axes. Ideal for science data plotting and elementary math.',
    uses: ['Elementary graphing lessons', 'Science experiment data plots', 'Bar & line chart homework', 'Economics supply/demand curves'],
    faq: [
      { q: 'When should I use 1st quadrant instead of 4 quadrants?', a: 'Use the 1st quadrant when all plotted values are zero or positive, giving you the full page area for data.' },
    ],
  },
  {
    id: 'coordmulti',
    slug: 'multi-coordinate-plane',
    name: 'Multi Coordinate',
    shortDesc: '6 mini coordinate planes on one worksheet',
    cat: 'math',
    defaultSizeMm: 6.35,
    seoTitle: 'Printable Multiple Coordinate Grids on One Page (PDF)',
    seoDescription: 'Download a printable worksheet with 6 numbered 12x12 coordinate planes per sheet. Built for math teachers and homework.',
    uses: ['Classroom math quizzes', 'Daily warm-up exercises', 'Homework problem sets', 'Graphing multiple equations'],
    faq: [
      { q: 'How many grids fit on one page?', a: 'Portrait prints 6 numbered 12x12 coordinate planes (2×3); Landscape arranges them in a 3×2 layout.' },
    ],
  },
  {
    id: 'polar',
    slug: 'polar-graph-paper',
    name: 'Polar',
    shortDesc: 'Concentric rings with 15° angular spokes',
    cat: 'math',
    defaultSizeMm: 10,
    seoTitle: 'Free Printable Polar Graph Paper (PDF)',
    seoDescription: 'Printable polar coordinate paper with concentric radius circles and 15-degree angle lines labeled every 30 degrees.',
    uses: ['Trigonometry & precalculus', 'Polar equations & rose curves', 'Antenna & acoustic patterns', 'Radial mandala drawing'],
    faq: [
      { q: 'What angle increments are marked?', a: 'Spokes are drawn every 15 degrees, with major spokes and degree labels every 30 degrees.' },
    ],
  },
  {
    id: 'semilog',
    slug: 'logarithmic-graph-paper',
    name: 'Semi-Log',
    shortDesc: '3 logarithmic Y cycles × linear X axis',
    cat: 'math',
    defaultSizeMm: 5,
    seoTitle: 'Free Printable Logarithmic & Semi-Log Graph Paper (PDF)',
    seoDescription: 'Printable 3-cycle semi-log and 2x3 log-log graph paper PDFs. Accurate vector scales for physics, chemistry, and engineering plots.',
    uses: ['Bode magnitude & frequency plots', 'Exponential growth & decay labs', 'Power-law y = a·x^b analysis', 'Chemistry titration & pH curves'],
    faq: [
      { q: 'Does this include both Semi-Log and Log-Log templates?', a: 'Yes. Switch between the 3-cycle Semi-Log grid and the 2×3 cycle Log-Log grid right on this page.' },
    ],
  },
  {
    id: 'loglog',
    slug: 'logarithmic-graph-paper',
    name: 'Log-Log',
    shortDesc: '2 × 3 logarithmic cycles on both axes',
    cat: 'math',
    defaultSizeMm: 5,
    seoTitle: 'Free Printable Logarithmic & Semi-Log Graph Paper (PDF)',
    seoDescription: 'Vector 2x3 cycle log-log and 3-cycle semi-log graph paper PDFs for power-law relationships and physics labs.',
    uses: ['Power-law data analysis', 'Fluid mechanics & Reynolds plots', 'Allometric scaling in biology', 'Physics lab verification'],
    faq: [
      { q: 'Why use log-log paper?', a: 'Power-law functions y = a·x^b appear as straight lines on log-log coordinates, making slope measurement easy.' },
    ],
  },
  {
    id: 'dot',
    slug: 'dot-grid-paper',
    name: 'Dot Grid',
    shortDesc: 'Minimal bullet-journal dot matrix',
    cat: 'draw',
    defaultColor: '#B6C2D2',
    defaultSizeMm: 5,
    seoTitle: 'Free Printable Dot Grid Paper (5mm & 1/4 in PDF)',
    seoDescription: 'Clean printable dot grid paper for bullet journaling, UI wireframes, and architectural notes. Download 5 mm or 1/4 in Letter and A4 PDFs.',
    uses: ['Bullet journaling (BuJo)', 'UI & product wireframing', 'Clean meeting notes', 'Hand lettering layouts'],
    faq: [
      { q: 'What is the standard bullet journal dot spacing?', a: '5 mm on A4 or US Letter is the most common bullet journal dot spacing; 1/4 inch is popular for US math and sketching.' },
      { q: 'Are the dots printed lightly so handwriting stands out?', a: 'Yes. Cool gray dots print cleanly without overpowering ink or pencil sketches.' },
    ],
  },
  {
    id: 'iso',
    slug: 'isometric-graph-paper',
    name: 'Isometric',
    shortDesc: '30° / 90° / 150° equilateral triangle grid',
    cat: 'draw',
    defaultSizeMm: 6.35,
    seoTitle: 'Free Printable Isometric Graph Paper (PDF)',
    seoDescription: '3D equilateral triangle grid paper at 30°, 90°, and 150° for technical drawing, engineering sketches, and isometric art. Instant Letter & A4 PDF.',
    uses: ['3D sketches & product design', 'Architecture & piping drawings', 'Isometric game & pixel art', 'Geometry classes & STEM'],
    faq: [
      { q: 'How is isometric grid spacing defined?', a: 'Vertical lines sit at 90 degrees and diagonal axes intersect at 30 and 150 degrees, with equal edge lengths along all three axes.' },
      { q: 'What spacing should I choose for isometric paper?', a: '1/4 inch or 5 mm gives fine control for engineering and product design; 1 cm is easier for kids and classroom volume lessons.' },
    ],
  },
  {
    id: 'isodot',
    slug: 'isometric-dot-paper',
    name: 'Isometric Dot',
    shortDesc: 'Staggered triangular dot lattice for 3D sketching',
    cat: 'draw',
    defaultColor: '#B6C2D2',
    defaultSizeMm: 10,
    seoTitle: 'Free Printable Isometric Dot Paper (PDF)',
    seoDescription: 'Minimalist isometric dot grid paper PDF for drawing clean 3D shapes, cubes, and geometric patterns without clutter.',
    uses: ['Clean 3D sketching', 'Cube & polyhedra geometry', 'Logo & icon construction', 'Classroom spatial reasoning'],
    faq: [
      { q: 'How is isometric dot paper different from square dot paper?', a: 'Rows are staggered in a 60-degree triangular lattice so vertical and 30-degree diagonal edges connect naturally.' },
    ],
  },
  {
    id: 'triangle',
    slug: 'triangle-graph-paper',
    name: 'Triangle',
    shortDesc: 'Horizontal-base equilateral triangle grid',
    cat: 'draw',
    defaultSizeMm: 10,
    seoTitle: 'Free Printable Triangle Graph Paper (PDF)',
    seoDescription: 'Equilateral triangle grid paper with horizontal base lines for geometric art, tessellations, quilting, and origami.',
    uses: ['Geometric tessellations', 'Quilt & patchwork design', 'Origami crease patterns', 'Mandala & pattern drafting'],
    faq: [
      { q: 'How does Triangle grid differ from Isometric?', a: 'Isometric uses vertical lines (30°/90°/150°); Triangle uses horizontal lines (0°/60°/120°).' },
    ],
  },
  {
    id: 'hex',
    slug: 'hexagonal-graph-paper',
    name: 'Hexagon',
    shortDesc: 'Honeycomb grid for RPG maps & organic chemistry',
    cat: 'draw',
    defaultSizeMm: 10,
    seoTitle: 'Free Printable Hexagonal Graph Paper (PDF)',
    seoDescription: 'Printable hexagonal honeycomb grid paper for tabletop RPG maps, organic chemistry benzene rings, and quilting.',
    uses: ['Tabletop RPG & D&D hex maps', 'Organic chemistry structures', 'Hexagonal quilting (EPP)', 'Board game prototyping'],
    faq: [
      { q: 'Can I adjust the hexagon size?', a: 'Yes. Switch between 5 mm for chemistry structures and 1 cm or 1/2 in for tabletop RPG maps.' },
    ],
  },
  {
    id: 'diamond',
    slug: 'diamond-graph-paper',
    name: 'Diamond',
    shortDesc: '45° rotated diagonal square lattice',
    cat: 'draw',
    defaultSizeMm: 10,
    seoTitle: 'Free Printable Diamond Grid Graph Paper (PDF)',
    seoDescription: '45-degree diagonal diamond grid paper PDF for quilting, stained glass, tile layouts, and diagonal patterns.',
    uses: ['On-point quilt block planning', 'Tile & flooring pattern layouts', 'Stained glass & mosaic templates', 'Embroidery & lattice art'],
    faq: [
      { q: 'What angle are the diamond lines?', a: 'Both sets of parallel lines intersect at 45 degrees from horizontal, forming true rotated squares.' },
    ],
  },
  {
    id: 'perspective',
    slug: 'perspective-grid-paper',
    name: 'Perspective',
    shortDesc: '1-point vanishing horizon & radial rays',
    cat: 'draw',
    defaultSizeMm: 10,
    seoTitle: 'Free Printable 1-Point Perspective Grid Paper (PDF)',
    seoDescription: 'Printable perspective drawing grid with horizon line and central vanishing point rays for architectural interiors and comics.',
    uses: ['Interior & room sketching', 'Street & environment concept art', 'Comic book background panels', 'Art school perspective drills'],
    faq: [
      { q: 'Where is the vanishing point placed?', a: 'Centered horizontally on a horizon line at 42% from the top margin, ideal for eye-level interior scenes.' },
    ],
  },
  {
    id: 'lined',
    slug: 'lined-paper-printable',
    name: 'Lined Paper',
    shortDesc: 'Classic ruled notebook paper with red margin',
    cat: 'write',
    defaultSizeMm: 10,
    seoTitle: 'Free Printable Lined Notebook Paper (PDF)',
    seoDescription: 'College-ruled and wide-ruled printable lined paper with classic red margin line. Download clean Letter or A4 PDFs.',
    uses: ['Everyday notes & essays', 'College & wide ruled writing', 'Letters & rough drafts', 'Classroom handouts'],
    faq: [
      { q: 'Which grid size matches college-ruled vs wide-ruled?', a: 'Around 7–8 mm is closest to college-ruled (7.1 mm); 10 mm feels close to wide-ruled.' },
    ],
  },
  {
    id: 'cornell',
    slug: 'cornell-notes-template',
    name: 'Cornell Notes',
    shortDesc: 'Title, Cues, Notes & Summary study layout',
    cat: 'write',
    defaultSizeMm: 10,
    seoTitle: 'Free Printable Cornell Notes Paper Template (PDF)',
    seoDescription: 'Structured Cornell note-taking sheet with Title bar, Cues column, lined Notes section, and bottom Summary box.',
    uses: ['University & high school lectures', 'Textbook chapter summaries', 'Exam review sheets', 'Structured meeting minutes'],
    faq: [
      { q: 'What are the 3 sections on a Cornell sheet?', a: 'A narrow left Cues column for keywords/questions, a wide lined Notes column, and a bottom Summary box.' },
    ],
  },
  {
    id: 'handwriting',
    slug: 'handwriting-practice-paper',
    name: 'Handwriting',
    shortDesc: '4-line primary writing rows with dashed midline',
    cat: 'write',
    defaultSizeMm: 5,
    seoTitle: 'Free Printable Handwriting Practice Paper (PDF)',
    seoDescription: 'Printable primary ruled handwriting paper with top line, dashed midline, solid baseline, and descender guide.',
    uses: ['Kids letter tracing & penmanship', 'Elementary ESL writing practice', 'Cursive & print letter sizing', 'Homeschool worksheets'],
    faq: [
      { q: 'Does it include a dashed midline?', a: 'Yes, each writing track has four lines: ascender, dashed x-height midline, bold baseline, and descender.' },
    ],
  },
  {
    id: 'tianzige',
    slug: 'tian-zi-ge-paper',
    name: 'Tian Zi Ge 田字格',
    shortDesc: 'Chinese character cross-grid practice boxes',
    cat: 'write',
    defaultColor: '#F4A3B0',
    defaultSizeMm: 6.35,
    seoTitle: 'Free Printable Tian Zi Ge (田字格) Chinese Practice Paper PDF',
    seoDescription: 'Printable Chinese character Tian Zi Ge practice sheets with dashed crosshairs and bold outer frame.',
    uses: ['Chinese character (Hanzi) practice', 'Japanese Kanji writing drills', 'Primary school homework sheets', 'Character proportion training'],
    faq: [
      { q: 'How big are the character boxes?', a: 'Box size scales with your Grid Size setting (minimum 10 mm) so you can print large beginner boxes or compact adult sheets.' },
    ],
  },
  {
    id: 'mizige',
    slug: 'mi-zi-ge-paper',
    name: 'Mi Zi Ge 米字格',
    shortDesc: '8-direction diagonal & cross character grid',
    cat: 'write',
    defaultColor: '#F4A3B0',
    defaultSizeMm: 6.35,
    seoTitle: 'Free Printable Mi Zi Ge (米字格) Calligraphy Grid PDF',
    seoDescription: 'Printable Mi Zi Ge practice paper with vertical, horizontal, and diagonal dashed guides for Chinese calligraphy.',
    uses: ['Chinese brush & pen calligraphy', 'Stroke angle & symmetry practice', 'Traditional Hanzi study', 'Calligraphy class handouts'],
    faq: [
      { q: 'What is the difference between Tian Zi Ge and Mi Zi Ge?', a: 'Mi Zi Ge adds two 45-degree diagonal dashed lines inside every square to help align diagonal strokes.' },
    ],
  },
  {
    id: 'calligraphy',
    slug: 'calligraphy-guide-sheet',
    name: 'Calligraphy',
    shortDesc: '55° slant guide lines for pointed-pen scripts',
    cat: 'write',
    defaultSizeMm: 5,
    seoTitle: 'Free Printable Calligraphy Slant Guide Sheet (55° PDF)',
    seoDescription: 'Printable Copperplate and modern pointed-pen calligraphy practice paper with 55-degree slant guides and ascender/descender lines.',
    uses: ['Copperplate & Spencerian practice', 'Brush pen modern lettering', 'Wedding invitation addressing', 'Consistent letter slant training'],
    faq: [
      { q: 'What slant angle is used?', a: 'The diagonal guidelines are set to 55 degrees, the standard angle for Copperplate and modern pointed-pen calligraphy.' },
    ],
  },
  {
    id: 'music',
    slug: 'blank-sheet-music',
    name: 'Music Staff',
    shortDesc: 'Crisp 5-line blank manuscript staves',
    cat: 'write',
    defaultColor: '#64748B',
    defaultSizeMm: 6.35,
    seoTitle: 'Free Printable Blank Sheet Music Staff Paper (PDF)',
    seoDescription: 'Clean blank 5-line music manuscript staff paper PDF. Adjust staff height, paper size, and header for composing or music lessons.',
    uses: ['Songwriting & composition', 'Music theory homework', 'Chord & melody transcription', 'Instrument lessons'],
    faq: [
      { q: 'Can I adjust how many staves appear per page?', a: 'Yes, changing the Grid Size adjusts the staff line spacing and total number of staves per sheet.' },
    ],
  },
  {
    id: 'knitting',
    slug: 'knitting-graph-paper',
    name: 'Knitting',
    shortDesc: '5:4 stitch-ratio rectangular grid',
    cat: 'craft',
    defaultSizeMm: 5,
    seoTitle: 'Free Printable Knitting Graph Paper (5:4 Stitch Ratio PDF)',
    seoDescription: 'True-proportion knitting chart paper with 5:4 rectangular stitch cells so your colorwork patterns match real knitted fabric.',
    uses: ['Fair Isle & intarsia colorwork', 'Cable & lace stitch charting', 'Sweater & scarf pattern design', 'Gauge-accurate knitting motifs'],
    faq: [
      { q: 'Why are knitting squares rectangular instead of square?', a: 'Knit stitches are wider than they are tall (typically around a 5:4 width-to-height ratio), preventing stretched motifs.' },
    ],
  },
  {
    id: 'crossstitch',
    slug: 'cross-stitch-graph-paper',
    name: 'Cross Stitch',
    shortDesc: '10×10 bold blocks with center-point arrows',
    cat: 'craft',
    defaultSizeMm: 5,
    seoTitle: 'Free Printable Cross Stitch Graph Paper (PDF)',
    seoDescription: 'Printable cross stitch pattern grid with bold 10x10 count lines and top/bottom/left/right center indicator arrows.',
    uses: ['Cross stitch pattern drafting', 'Needlepoint & tapestry charts', '14-count / 18-count fabric planning', 'Pixel embroidery'],
    faq: [
      { q: 'Why are there arrows in the middle of each edge?', a: 'Cross stitchers start from the center of the fabric, so the four arrows let you find the exact center square immediately.' },
    ],
  },
  {
    id: 'pixel',
    slug: 'pixel-art-grid',
    name: 'Pixel Art',
    shortDesc: '8×8 sprite tiles for game & perler art',
    cat: 'craft',
    defaultSizeMm: 5,
    seoTitle: 'Free Printable Pixel Art Grid Paper (8x8 Tiles PDF)',
    seoDescription: 'Printable pixel art graph paper with bold 8x8 blocks for 8-bit/16-bit game sprites, Perler beads, and mosaic designs.',
    uses: ['8-bit / 16-bit game sprite sketches', 'Perler & Hama bead patterns', 'Minecraft build planning', 'Mosaic tile designs'],
    faq: [
      { q: 'Why bold lines every 8 squares?', a: 'Classic 8×8 and 16×16 tiles align naturally with retro game sprite and texture sizes.' },
    ],
  },
  {
    id: 'brick',
    slug: 'brick-beading-grid',
    name: 'Brick / Beading',
    shortDesc: 'Offset running-bond brick & peyote stitch grid',
    cat: 'craft',
    defaultSizeMm: 6.35,
    seoTitle: 'Free Printable Brick & Beading Stitch Graph Paper (PDF)',
    seoDescription: 'Staggered offset brick-layout grid paper for seed bead brick stitch, peyote patterns, masonry, and subway tile planning.',
    uses: ['Brick stitch & peyote beadwork', 'Subway tile & backsplash layout', 'Architectural brick elevations', 'Running-bond quilting'],
    faq: [
      { q: 'How is each row offset?', a: 'Every alternating row shifts by exactly half a cell width, matching real brick courses and brick-stitch beadwork.' },
    ],
  },
  {
    id: 'ledger',
    slug: 'accounting-ledger-paper',
    name: 'Accounting Ledger',
    shortDesc: 'Date, Description, Ref, Debit, Credit & Balance',
    cat: 'plan',
    defaultColor: '#86C9A0',
    defaultSizeMm: 6.35,
    seoTitle: 'Free Printable Accounting Ledger Sheet (6-Column PDF)',
    seoDescription: 'Clean 6-column accounting and bookkeeping ledger template with Date, Description, Ref, Debit, Credit, and Balance columns.',
    uses: ['Small business bookkeeping', 'Personal expense & budget tracking', 'Accounting class practice', 'Cash register reconciliation'],
    faq: [
      { q: 'What columns are included?', a: 'Date, Description, Ref, Debit, Credit, and Balance with a clean double-ruled header.' },
    ],
  },
  {
    id: 'table',
    slug: 'blank-table-template',
    name: 'Blank Table',
    shortDesc: 'Clean header-row grid for lists & schedules',
    cat: 'plan',
    defaultSizeMm: 6.35,
    seoTitle: 'Free Printable Blank Table & Chart Template (PDF)',
    seoDescription: 'Simple printable blank table with shaded header row and customizable row height. Great for sign-in sheets, trackers, and schedules.',
    uses: ['Classroom sign-in sheets', 'Inventory & attendance lists', 'Study & chore charts', 'Data collection tables'],
    faq: [
      { q: 'How many columns does the blank table have?', a: 'Portrait generates 4 crisp columns; Landscape generates 6 columns with a shaded top header row.' },
    ],
  },
  {
    id: 'checklist',
    slug: 'printable-checklist',
    name: 'Checklist',
    shortDesc: 'Rounded checkboxes with full-width lines',
    cat: 'plan',
    defaultSizeMm: 6.35,
    seoTitle: 'Free Printable To-Do Checklist Template (PDF)',
    seoDescription: 'Minimalist printable checklist paper with crisp rounded checkboxes and writing lines. Adjust spacing for compact or large lists.',
    uses: ['Daily to-do lists', 'Packing & travel checklists', 'Home cleaning & maintenance', 'Classroom task tracking'],
    faq: [
      { q: 'Can I change how many lines fit on a page?', a: 'Yes, pick a smaller Grid Size for more checklist items or 1/2 in / 1 cm for roomy writing space.' },
    ],
  },
  {
    id: 'calendar',
    slug: 'blank-monthly-calendar',
    name: 'Monthly Calendar',
    shortDesc: 'Undated 7×6 Sunday-to-Saturday month grid',
    cat: 'plan',
    defaultSizeMm: 6.35,
    seoTitle: 'Free Printable Blank Monthly Calendar Template (PDF)',
    seoDescription: 'Undated printable monthly calendar PDF with Month/Year header and 7x6 day grid. Reuse for any month or year.',
    uses: ['Monthly content & project planning', 'Family fridge wall calendar', 'Habit & study scheduling', 'Undated planner inserts'],
    faq: [
      { q: 'Why 6 rows instead of 5?', a: 'Six rows ensure every month fits cleanly without splitting the 30th or 31st day into shared half-boxes.' },
    ],
  },
  {
    slug: 'storyboard-template',
    id: 'storyboard',
    name: 'Storyboard',
    shortDesc: '16:9 widescreen frames with scene caption lines',
    cat: 'plan',
    defaultColor: '#64748B',
    defaultSizeMm: 6.35,
    seoTitle: 'Free Printable 16:9 Storyboard Template (PDF)',
    seoDescription: 'Clean 6-panel 16:9 widescreen storyboard template PDF with numbered scenes and script/audio note lines underneath.',
    uses: ['Film & YouTube video planning', 'Animation & comic thumbnails', 'UX user flow sketching', 'Presentation slide wireframes'],
    faq: [
      { q: 'What aspect ratio are the storyboard panels?', a: 'Every panel uses a true 16:9 widescreen ratio with two note lines below for dialogue or camera notes.' },
    ],
  },
];

export const PRESET_PAGES: PresetPageDefinition[] = [
  {
    slug: 'quarter-inch-graph-paper',
    tier: 'P0',
    h1: 'Free Printable 1/4 Inch Graph Paper (PDF)',
    lead: 'Standard quad-ruled 4-squares-per-inch graph paper (6.35 mm) with bold 1-inch major grid lines every 4 squares.',
    seoTitle: 'Free Printable 1/4 Inch Graph Paper (PDF) — GridPaper',
    seoDescription: 'Download free 1/4 inch (quarter inch / quad ruled) printable graph paper PDF. True 6.35 mm vector lines with bold 1-inch major grids every 4 squares.',
    breadcrumb: '1/4 Inch Graph Paper',
    config: { styleId: 'square', sizeMm: 6.35, paper: 'letter', color: '#93C5FD', major: true },
    gridLabel: '1/4 inch (6.35 mm · 4×4 per inch)',
    spacingChoices: [
      { label: '1/4 in', mm: 6.35 },
      { label: '1/2 in', mm: 12.7 },
      { label: '1/5 in', mm: 5.08 },
      { label: '1/8 in', mm: 3.175 },
    ],
    staticPdfLetter: '/pdfs/quarter-inch-graph-paper-letter.pdf',
    staticPdfA4: '/pdfs/quarter-inch-graph-paper-a4.pdf',
    previewImage: '/previews/quarter-inch-graph-paper.png',
    previewAlt: 'Free printable 1/4 inch quad-ruled graph paper US Letter preview with 1-inch major lines every 4 squares',
    uses: ['Elementary & middle school math', 'Algebra & geometry plotting', 'Quilting & craft blueprints', 'Room & furniture floor plans'],
    aboutTitle: 'Why 1/4 inch is the standard US graph paper size',
    aboutParagraphs: [
      'Quarter-inch (4×4) quad-ruled paper gives 4 squares per linear inch (6.35 mm per square). With standard 0.5-inch margins on US Letter (8.5 × 11 in), the printable grid covers 7.5 × 10 inches — an exact 30 × 40 squares.',
      'Major grid lines thicken automatically every 4 squares (= 1 inch), so counting inches and plotting coordinates stays fast. Print at 100% / Actual Size to keep every 4 squares equal to 1.00 inch.',
    ],
    faq: [
      { q: 'How many squares per inch is 1/4 inch graph paper?', a: 'Exactly 4 squares per linear inch (16 squares per square inch), also called 4×4 quad-ruled paper.' },
      { q: 'How many squares fit on a US Letter sheet?', a: 'With 0.5-inch margins, US Letter fits an exact 30 × 40 squares (7.5 × 10 inches).' },
      { q: 'How often do the bold major lines repeat?', a: 'Every 4 squares, marking exact 1-inch intervals across the page.' },
    ],
    relatedSlugs: ['half-inch-graph-paper', 'one-inch-graph-paper', 'centimeter-graph-paper', 'coordinate-plane'],
  },
  {
    slug: 'half-inch-graph-paper',
    tier: 'P0',
    h1: 'Free Printable 1/2 Inch Graph Paper (PDF)',
    lead: 'Large half-inch square grid paper (12.7 mm) with bold 1-inch lines every 2 squares. Built for elementary math, crafts, and bold sketches.',
    seoTitle: 'Free Printable 1/2 Inch Graph Paper (PDF) — GridPaper',
    seoDescription: 'Download free 1/2 inch printable graph paper PDF. Exact 12.7 mm squares (2×2 per inch) for kids math, floor plans, and large craft patterns.',
    breadcrumb: '1/2 Inch Graph Paper',
    config: { styleId: 'square', sizeMm: 12.7, paper: 'letter', color: '#93C5FD', major: true },
    gridLabel: '1/2 inch (12.7 mm · 2×2 per inch)',
    spacingChoices: [
      { label: '1/2 in', mm: 12.7 },
      { label: '1/4 in', mm: 6.35 },
      { label: '1 in', mm: 25.4 },
      { label: '1 cm', mm: 10 },
    ],
    staticPdfLetter: '/pdfs/half-inch-graph-paper-letter.pdf',
    staticPdfA4: '/pdfs/half-inch-graph-paper-a4.pdf',
    previewImage: '/previews/half-inch-graph-paper.png',
    previewAlt: 'Printable 1/2 inch large square graph paper US Letter preview with 12.7 mm spacing',
    uses: ['Elementary addition & area grids', 'Large-print math homework', 'Quilt block & sewing templates', 'Room furniture & garden layouts'],
    aboutTitle: 'When to choose 1/2 inch graph paper',
    aboutParagraphs: [
      'Half-inch (12.7 mm) squares give twice the room of 1/4-inch paper, making it far easier for younger students to write one number per box or shade fractions and area models.',
      'On US Letter with 0.5-inch margins, the grid lays out an exact 15 × 20 squares (7.5 × 10 inches), with bold lines every 2 squares marking each full inch.',
    ],
    faq: [
      { q: 'How many squares fit on a Letter page of 1/2 inch graph paper?', a: 'With 0.5-inch margins, US Letter prints an exact 15 × 20 grid (300 total squares).' },
      { q: 'Is 1/2 inch graph paper larger than 1 cm?', a: 'Yes. 1/2 inch equals 12.7 mm, which is 27% wider than 1 cm (10 mm) graph paper.' },
    ],
    relatedSlugs: ['quarter-inch-graph-paper', 'one-inch-graph-paper', 'centimeter-graph-paper', 'coordinate-plane'],
  },
  {
    slug: 'one-inch-graph-paper',
    tier: 'P0',
    h1: 'Free Printable 1 Inch Graph Paper (PDF)',
    lead: 'Extra-large 1 inch (25.4 mm) square grid paper for tabletop RPG battle maps, early math manipulatives, and patchwork templates.',
    seoTitle: 'Free Printable 1 Inch Graph Paper (Large 25.4mm Grid PDF) — GridPaper',
    seoDescription: 'Download free 1 inch large square graph paper PDF. True 25.4 mm physical squares for RPG battle maps, kids counting, and crafts.',
    breadcrumb: '1 Inch Graph Paper',
    config: { styleId: 'square', sizeMm: 25.4, paper: 'letter', color: '#B6C2D2', major: false },
    gridLabel: '1 inch (25.4 mm squares)',
    spacingChoices: [
      { label: '1 in', mm: 25.4 },
      { label: '1/2 in', mm: 12.7 },
      { label: '1/4 in', mm: 6.35 },
      { label: '1 cm', mm: 10 },
    ],
    staticPdfLetter: '/pdfs/one-inch-graph-paper-letter.pdf',
    staticPdfA4: '/pdfs/one-inch-graph-paper-a4.pdf',
    previewImage: '/previews/one-inch-graph-paper.png',
    previewAlt: 'Free printable 1 inch large square graph paper preview (7x10 grid on US Letter)',
    uses: ['D&D / Pathfinder 1" battle maps', 'Early childhood math & counting', 'Quilt block layouts', 'Large pixel posters'],
    aboutTitle: 'Built for 1-inch battle maps and early math',
    aboutParagraphs: [
      'Every square measures an exact 1 inch (25.4 mm) when printed at 100% Actual Size — matching standard 28 mm tabletop RPG miniature bases and 1-inch classroom math tiles.',
      'US Letter with 0.5-inch margins provides an exact 7 × 10 grid of full 1-inch squares with zero cropped partial edges.',
    ],
    faq: [
      { q: 'Does 1 inch paper work for D&D miniatures?', a: 'Yes! Standard 28 mm RPG miniatures use 1-inch bases that sit cleanly inside each 1-inch square when printed at 100%.' },
      { q: 'How many 1-inch squares fit on US Letter?', a: 'With 0.5-inch margins, US Letter prints an exact 7 × 10 grid (70 full 1-inch squares).' },
    ],
    relatedSlugs: ['half-inch-graph-paper', 'quarter-inch-graph-paper', 'hexagonal-graph-paper', 'dot-grid-paper'],
  },
  {
    slug: 'centimeter-graph-paper',
    tier: 'P0',
    h1: 'Free Printable 1 cm Graph Paper (Centimeter Grid PDF)',
    lead: 'Metric 1 cm (10 mm) square grid paper for classrooms, area & perimeter worksheets, and science labs. True 10 mm vector scale.',
    seoTitle: 'Free Printable 1 cm Graph Paper (Centimeter Grid PDF) — GridPaper',
    seoDescription: 'Download free 1 cm (10 mm) printable centimeter graph paper PDF for A4 and US Letter. Exact metric squares for math, area lessons, and science.',
    breadcrumb: '1 cm Graph Paper',
    config: { styleId: 'square', sizeMm: 10, paper: 'a4', color: '#86C9A0', major: true },
    gridLabel: '1 cm (10 mm squares)',
    spacingChoices: [
      { label: '1 cm', mm: 10 },
      { label: '5 mm', mm: 5 },
      { label: '1/4 in', mm: 6.35 },
      { label: '1/2 in', mm: 12.7 },
    ],
    staticPdfLetter: '/pdfs/centimeter-graph-paper-letter.pdf',
    staticPdfA4: '/pdfs/centimeter-graph-paper-a4.pdf',
    previewImage: '/previews/centimeter-graph-paper.png',
    previewAlt: 'Printable 1 cm centimeter graph paper A4 preview with exact 10 mm metric grid squares',
    uses: ['Area & perimeter math lessons', 'Elementary classroom worksheets', 'Metric science graphs', 'Floor plan rough drafts'],
    aboutTitle: 'About 1 cm metric graph paper',
    aboutParagraphs: [
      '1 cm graph paper features crisp 10 mm × 10 mm squares, making each square equal to 1 square centimeter — ideal for teaching area, perimeter, surface area, and metric scaling.',
      'On A4 (210 × 297 mm) with 10 mm margins, the sheet holds an exact 19 × 27 grid of 1 cm squares. Also available as a prebuilt US Letter PDF.',
    ],
    faq: [
      { q: 'Are the squares truly 1 cm × 1 cm when printed?', a: 'Yes, provided your printer dialog is set to 100% / Actual Size with Fit to Page disabled. You can verify with our 50 mm calibration bar.' },
      { q: 'How many 1 cm squares fit on A4 vs US Letter?', a: 'A4 holds 19 × 27 squares (10 mm margin); US Letter holds 19 × 25 squares (0.5 in margin).' },
    ],
    relatedSlugs: ['quarter-inch-graph-paper', 'half-inch-graph-paper', 'isometric-graph-paper', 'dot-grid-paper'],
  },
  {
    slug: 'eighth-inch-graph-paper',
    tier: 'P1',
    h1: 'Free Printable 1/8 Inch Graph Paper (PDF)',
    lead: 'High-density 8-squares-per-inch grid paper (3.175 mm) with bold 1-inch lines every 8 squares.',
    seoTitle: 'Free Printable 1/8 Inch Graph Paper (8x8 Quad PDF) — GridPaper',
    seoDescription: 'Printable 1/8 inch (8 squares per inch) high-resolution graph paper PDF for drafting, precision charts, and miniature layouts.',
    breadcrumb: '1/8 Inch Graph Paper',
    config: { styleId: 'square', sizeMm: 3.175, paper: 'letter', color: '#93C5FD', major: true },
    gridLabel: '1/8 inch (3.175 mm · 8×8 per inch)',
    spacingChoices: [
      { label: '1/8 in', mm: 3.175 },
      { label: '1/4 in', mm: 6.35 },
      { label: '1/5 in', mm: 5.08 },
      { label: '5 mm', mm: 5 },
    ],
    uses: ['Detailed architectural drafting', 'High-resolution line plots', 'Cross stitch & needlework', 'Electronic schematic sketches'],
    aboutTitle: 'When you need maximum grid resolution',
    aboutParagraphs: [
      'At 8 squares per inch (3.175 mm), 1/8" graph paper gives four times as many cells per square inch as 1/4" paper, with bold lines every 8 squares marking exact 1-inch boundaries.',
    ],
    faq: [
      { q: 'Will 1/8 inch lines print cleanly without bleeding?', a: 'Yes, vector lines stay razor sharp on laser and inkjet printers. Use light gray or sky blue for subtle background lines.' },
    ],
    relatedSlugs: ['quarter-inch-graph-paper', 'engineering-graph-paper', '5mm-graph-paper', 'coordinate-plane'],
  },
  {
    slug: '5mm-graph-paper',
    tier: 'P1',
    h1: 'Free Printable 5 mm Graph Paper (PDF)',
    lead: 'Fine 5-millimeter metric grid paper with bold 1 cm lines every 2 squares. Ideal for engineering, physics, and bullet journals.',
    seoTitle: 'Free Printable 5 mm Graph Paper (Metric Grid PDF) — GridPaper',
    seoDescription: 'Printable 5 mm (0.5 cm) metric graph paper PDF for A4 and US Letter. Precision vector lines with 1 cm bold guides every 2 squares.',
    breadcrumb: '5 mm Graph Paper',
    config: { styleId: 'square', sizeMm: 5, paper: 'a4', color: '#93C5FD', major: true },
    gridLabel: '5 mm (0.5 cm)',
    spacingChoices: [
      { label: '5 mm', mm: 5 },
      { label: '1 cm', mm: 10 },
      { label: '2 mm', mm: 2 },
      { label: '1/5 in', mm: 5.08 },
    ],
    uses: ['Engineering & physics notebooks', 'High-precision graphs', 'A4/A5 bullet journaling', 'Technical & circuit diagrams'],
    aboutTitle: 'Why 5 mm is the metric standard',
    aboutParagraphs: [
      '5 mm (half-centimeter) grid paper is the international metric notebook standard — twice as dense as 1 cm paper while staying clean and legible.',
      'Bold major lines repeat every 2 squares (= 1 cm), making metric measurement immediate. Note that 5 mm is metric and distinct from US 1/4 inch (6.35 mm).',
    ],
    faq: [
      { q: 'Is 5 mm the same as 1/4 inch?', a: 'No. 5 mm is 5.0 mm (nearly 1/5 inch = 5.08 mm), whereas 1/4 inch is 6.35 mm.' },
    ],
    relatedSlugs: ['centimeter-graph-paper', 'engineering-graph-paper', 'dot-grid-paper', 'a4-graph-paper'],
  },
  {
    slug: 'a4-graph-paper',
    tier: 'P1',
    h1: 'Free Printable A4 Graph Paper (PDF)',
    lead: 'True 210 × 297 mm A4 graph paper across 5 mm, 1 cm, and 1/4 inch sizes for European, UK, Asian, and international printers.',
    seoTitle: 'Free Printable A4 Graph Paper (5mm, 1cm & Custom PDF) — GridPaper',
    seoDescription: 'Printable A4 (210 × 297 mm) graph paper PDF in 5 mm, 1 cm, 2 mm, and inch sizes. Instant download with zero sign-up.',
    breadcrumb: 'A4 Graph Paper',
    config: { styleId: 'square', sizeMm: 5, paper: 'a4', color: '#93C5FD', major: true },
    gridLabel: 'A4 (210 × 297 mm)',
    spacingChoices: [
      { label: '5 mm', mm: 5 },
      { label: '1 cm', mm: 10 },
      { label: '2 mm', mm: 2 },
      { label: '1/4 in', mm: 6.35 },
    ],
    uses: ['School & university binders (A4)', 'Metric math & physics', 'Architectural & DIY plans', 'International printer standard'],
    aboutTitle: 'Exact ISO 216 A4 dimensions',
    aboutParagraphs: [
      'Built specifically for 210 × 297 mm A4 sheets so your printer never crops edges or scales down grids designed for US Letter.',
    ],
    faq: [
      { q: 'Can I switch A4 paper between 5 mm and 1 cm?', a: 'Yes, toggle spacing right on this page or open the full generator to apply A4 to any of our 31 paper styles.' },
    ],
    relatedSlugs: ['5mm-graph-paper', 'centimeter-graph-paper', 'dot-grid-paper', 'isometric-graph-paper'],
  },
  {
    slug: 'millimeter-graph-paper',
    tier: 'P2',
    h1: 'Free Printable Millimeter Graph Paper (2mm PDF)',
    lead: 'Ultra-fine millimeter metric graph paper with 1 cm major grid blocks for scientific plotting and precision drafting.',
    seoTitle: 'Free Printable Millimeter Graph Paper (PDF) — GridPaper',
    seoDescription: 'Download fine millimeter metric graph paper PDF with bold 1 cm blocks for engineering, physics labs, and drafting.',
    breadcrumb: 'Millimeter Graph Paper',
    config: { styleId: 'square', sizeMm: 2, paper: 'a4', color: '#86C9A0', major: true },
    gridLabel: '2 mm (bold every 1 cm)',
    spacingChoices: [
      { label: '2 mm', mm: 2 },
      { label: '5 mm', mm: 5 },
      { label: '1 cm', mm: 10 },
    ],
    uses: ['Precision laboratory plots', 'Drafting & mechanical layouts', 'Optical & acoustic charts', 'Fine technical diagrams'],
    aboutTitle: 'Precision millimeter plotting',
    aboutParagraphs: [
      'Fine 2 mm subdivisions with bold 1 cm (5-square) major grid blocks give dense scientific resolution while staying sharp on desktop printers.',
    ],
    faq: [
      { q: 'Which line color prints best for dense millimeter paper?', a: 'Light green or sky blue prints clearly while keeping pencil or pen curves easy to read over the grid.' },
    ],
    relatedSlugs: ['5mm-graph-paper', 'centimeter-graph-paper', 'engineering-graph-paper', 'logarithmic-graph-paper'],
  },
];

const P0_STYLE_SLUGS = new Set(['coordinate-plane', 'isometric-graph-paper', 'dot-grid-paper']);
const P1_STYLE_SLUGS = new Set([
  'engineering-graph-paper',
  'polar-graph-paper',
  'hexagonal-graph-paper',
  'logarithmic-graph-paper',
]);

const STYLE_VARIANTS: Record<string, PresetPageDefinition['variants']> = {
  'coordinate-plane': [
    { id: 'coord4', label: '4 Quadrants (Numbered)', styleId: 'coord4' },
    { id: 'coord4blank', label: '4 Quadrants (Blank Axes)', styleId: 'coord4blank' },
    { id: 'coord1', label: '1st Quadrant', styleId: 'coord1' },
    { id: 'coordmulti', label: '6 Grids / Page', styleId: 'coordmulti' },
  ],
  'logarithmic-graph-paper': [
    { id: 'semilog', label: 'Semi-Log (3 Cycles × Linear)', styleId: 'semilog' },
    { id: 'loglog', label: 'Log-Log (2 × 3 Cycles)', styleId: 'loglog' },
  ],
};

const STYLE_RELATED: Record<string, string[]> = {
  'coordinate-plane': ['quarter-inch-graph-paper', 'half-inch-graph-paper', 'centimeter-graph-paper', 'dot-grid-paper'],
  'isometric-graph-paper': ['dot-grid-paper', 'hexagonal-graph-paper', 'quarter-inch-graph-paper', 'centimeter-graph-paper'],
  'dot-grid-paper': ['isometric-graph-paper', 'quarter-inch-graph-paper', 'centimeter-graph-paper', 'coordinate-plane'],
};

const P0_STATIC_ASSETS: Record<string, { letter: string; a4: string; img: string; alt: string }> = {
  'coordinate-plane': {
    letter: '/pdfs/coordinate-plane-letter.pdf',
    a4: '/pdfs/coordinate-plane-a4.pdf',
    img: '/previews/coordinate-plane.png',
    alt: 'Printable 4-quadrant coordinate plane graph paper PDF preview with labeled X and Y axes',
  },
  'isometric-graph-paper': {
    letter: '/pdfs/isometric-graph-paper-letter.pdf',
    a4: '/pdfs/isometric-graph-paper-a4.pdf',
    img: '/previews/isometric-graph-paper.png',
    alt: 'Free printable isometric 30/90/150 degree triangle graph paper preview',
  },
  'dot-grid-paper': {
    letter: '/pdfs/dot-grid-paper-letter.pdf',
    a4: '/pdfs/dot-grid-paper-a4.pdf',
    img: '/previews/dot-grid-paper.png',
    alt: 'Printable 5mm dot grid bullet journal paper PDF preview',
  },
};

export function getAllPresetPages(): PresetPageDefinition[] {
  const seenSlugs = new Set(PRESET_PAGES.map((p) => p.slug));
  const fromStyles: PresetPageDefinition[] = [];

  for (const st of STYLES) {
    if (!st.slug || seenSlugs.has(st.slug)) continue;
    seenSlugs.add(st.slug);

    const tier: PresetPageDefinition['tier'] = P0_STYLE_SLUGS.has(st.slug)
      ? 'P0'
      : P1_STYLE_SLUGS.has(st.slug)
        ? 'P1'
        : 'P2';

    const others =
      STYLE_RELATED[st.slug] ??
      [
        'quarter-inch-graph-paper',
        'centimeter-graph-paper',
        'coordinate-plane',
        'isometric-graph-paper',
      ].filter((s) => s !== st.slug).slice(0, 4);

    const sizeMm = st.defaultSizeMm ?? 6.35;
    const sizeLabel = sizeMm === 10 ? '1 cm' : sizeMm === 5 ? '5 mm' : sizeMm === 5.08 ? '1/5 in' : '1/4 in';
    const staticAssets = P0_STATIC_ASSETS[st.slug];

    fromStyles.push({
      slug: st.slug,
      tier,
      h1: st.seoTitle.replace(/\s*\(PDF\)/i, ' (PDF)'),
      lead: `${st.shortDesc}. Choose your paper size, spacing and color, then download a print-ready vector PDF.`,
      seoTitle: `${st.seoTitle} — GridPaper`,
      seoDescription: st.seoDescription,
      breadcrumb: st.name,
      config: {
        styleId: st.id,
        sizeMm,
        paper: st.defaultPaper ?? 'letter',
        color: st.defaultColor ?? '#93C5FD',
        major: st.id !== 'dot',
      },
      gridLabel: `${st.name} (${sizeLabel})`,
      variants: STYLE_VARIANTS[st.slug],
      staticPdfLetter: staticAssets?.letter,
      staticPdfA4: staticAssets?.a4,
      previewImage: staticAssets?.img,
      previewAlt: staticAssets?.alt,
      uses: st.uses,
      aboutTitle: `What is ${st.name.toLowerCase()} paper used for?`,
      aboutParagraphs: [
        `${st.name} paper (${st.shortDesc.toLowerCase()}) is generated in exact physical vector units so every line weight, angle, and grid spacing prints accurately at 100% scale.`,
        'Switch between US Letter and A4, adjust spacing or color, or open the full generator to enable landscape layout, custom line weights, or a Name & Date header.',
      ],
      faq: [
        ...st.faq,
        { q: 'Is this printable template free?', a: 'Yes. All GridPaper templates are 100% free for personal, classroom, and everyday project use.' },
      ],
      relatedSlugs: others,
    });
  }

  return [...PRESET_PAGES, ...fromStyles];
}

export function findPresetBySlug(slug: string): PresetPageDefinition | undefined {
  return getAllPresetPages().find((p) => p.slug === slug);
}

export function findStyleById(id: string): StyleDefinition {
  return STYLES.find((s) => s.id === id) ?? STYLES[0];
}
