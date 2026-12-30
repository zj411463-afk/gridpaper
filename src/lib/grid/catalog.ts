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
    keywords: ['quad', 'cartesian', 'blank', 'standard', '1/4', '1/2', '1cm', '5mm', 'full page'],
    seoTitle: 'Free Printable Graph Paper (PDF)',
    seoDescription: 'Customize square graph paper in 1/4 inch, 1/2 inch, 1 inch, 1 cm, or 5 mm. Download a true-to-scale vector PDF for free.',
    uses: ['Math homework & algebra', 'Geometry & area plots', 'Floor plans & layouts', 'General sketching'],
    faq: [
      { q: 'Does this square graph paper print at exact scale?', a: 'Yes. The PDF uses real physical dimensions in points. Choose Actual Size (100%) in your printer dialog.' },
      { q: 'Can I switch between inches and centimeters?', a: 'Yes. Select 1/4 in, 1/2 in, 1 in, 1/8 in, 1 mm, 5 mm, or 1 cm right on the page.' },
    ],
  },
  {
    id: 'millimeter',
    slug: 'millimeter-graph-paper',
    name: 'Millimeter 1mm',
    shortDesc: 'Precision 1 mm grid with 5 mm & 1 cm guides',
    cat: 'math',
    defaultColor: '#86C9A0',
    defaultSizeMm: 1,
    defaultPaper: 'a4',
    keywords: ['1mm', '2mm', 'metric', 'scientific', 'lab', 'fine', 'mm'],
    seoTitle: 'Free Printable 1mm Millimeter Graph Paper (PDF)',
    seoDescription: 'Download true 1 mm millimeter metric graph paper PDF with medium 5 mm lines and bold 1 cm blocks for science labs and drafting.',
    uses: ['Precision physics & chemistry plots', 'Calibration & optical layouts', 'Mechanical & CAD drafting', 'ECG & laboratory data charts'],
    faq: [
      { q: 'Does 1mm millimeter paper distinguish 5 mm and 1 cm lines?', a: 'Yes. Fine 1 mm lines are paired with medium 5 mm half-centimeter guides and bold 10 mm (1 cm) major blocks.' },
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
    keywords: ['engineer', 'pad', '1/5 inch', '5x5', 'stem', 'green'],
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
    shortDesc: '4-quadrant X and Y axes with arrows, numbers, or blank axes',
    cat: 'math',
    defaultSizeMm: 6.35,
    keywords: ['x and y axis', '4 quadrant', 'four quadrant', 'axes', 'numbered', 'algebra', 'plotting'],
    seoTitle: 'Coordinate Plane PDF – Free -10 to 10, Numbered | MMGrid',
    seoDescription:
      'Free printable coordinate plane graph paper PDFs (-10 to 10, 4-quadrant, blank axes, 4-up, 6-up & 10-page Teacher Pack). No watermark. Download in 1 click.',
    uses: [
      'Algebra & linear equations (X and Y axis)',
      'Numbered 4-quadrant plotting worksheets',
      'Blank unnumbered coordinate plane quizzes',
      '6-grids-per-page math homework sheets',
    ],
    faq: [
      {
        q: 'Can I download graph paper with X and Y axis and numbers, or blank axes?',
        a: 'Yes. Pick 4 Quadrants (Numbered) for pre-labeled X/Y coordinates, 4 Quadrants (Blank Axes) for custom scales, 1st Quadrant for positive plots, Numbered Rows & Cols, or 6 Grids / Page.',
      },
      {
        q: 'Does the 1/4 inch coordinate grid mark every inch?',
        a: 'Yes. Bold major grid lines and numbered axis labels align cleanly with every 4 squares (1 inch) on US Letter.',
      },
      {
        q: 'Are four-quadrant and numbered grid PDFs ready without customizing?',
        a: 'Yes. Direct static PDF links for all coordinate and numbered layouts are available right in the download card.',
      },
      {
        q: 'Does this page include Trig π axes, a blank Unit Circle quiz, and photocopy-friendly mode?',
        a: 'Yes. Switch presets right in the customizer for -2π to 2π radian axes or the 16-angle Blank Unit Circle worksheet, pre-fill Name & Date headers, and pick High-Contrast Black/Gray for crisp classroom photocopying.',
      },
      {
        q: 'Can I print coordinate planes on both US Letter and A4 without clipping?',
        a: 'Yes. Switch Paper Size between 8.5 × 11 US Letter and ISO A4 (210 × 297 mm) before exporting; MMGrid recalculates grid margins and axis labels in exact vector millimeters so -10 to 10 and -20 to 20 axes never clip near the edge.',
      },
      {
        q: 'How do I prevent a 4% shrink error when printing or photocopying coordinate grids?',
        a: 'Every exported PDF embeds ISO /PrintScaling /None and includes an optional 50 mm / 1 in physical check bar. Choose Actual Size (100%) in your print dialog so 1/4-inch or 1 cm squares measure accurately for geometry and slope labs.',
      },
      {
        q: 'Should beginners use a -5 to 5 or -10 to 10 coordinate plane grid?',
        a: 'For 5th and 6th graders first learning ordered pairs, a roomy -5 to 5 layout (~8.2 mm / 0.32 in squares on US Letter) gives plenty of space for integer labels. Standard Algebra homework fits neatly on -10 to 10 (1/4 in / 6.35 mm squares), while multi-problem warm-ups save copy paper with 4-up or 6-up grids per sheet.',
      },
    ],
  },
  {
    id: 'coord4blank',
    slug: 'coordinate-plane',
    name: 'Blank X/Y Axes',
    shortDesc: 'Unnumbered 4-quadrant X & Y axes for custom scales',
    cat: 'math',
    defaultSizeMm: 6.35,
    keywords: ['blank axis', 'unnumbered', '4 quadrant', 'x and y', 'custom scale'],
    seoTitle: 'Printable Blank Coordinate Plane Graph Paper (Unnumbered X & Y Axis PDF)',
    seoDescription: 'Free printable unnumbered 4-quadrant coordinate plane PDF with crisp X and Y axis arrows for custom student scales.',
    uses: ['Custom axis intervals (2s, 5s, 10s, π)', 'Geometry transformations & reflections', 'Trigonometry graphing tests', 'Middle & high school algebra'],
    faq: [
      { q: 'Why use a blank coordinate plane without numbers?', a: 'Blank axes let students and teachers label custom increments such as 0.5, 5, 10, or trigonometric radians.' },
    ],
  },
  {
    id: 'coord10',
    slug: 'coordinate-plane',
    name: '-10 to 10 Plane',
    shortDesc: 'Exact 20×20 coordinate plane from -10 to +10 on both axes',
    cat: 'math',
    defaultSizeMm: 6.35,
    keywords: ['-10 to 10', '20x20', 'algebra', 'quadrants', 'x and y axis', 'numbered'],
    seoTitle: 'Printable -10 to 10 Coordinate Plane Graph Paper (PDF)',
    seoDescription: 'Centered -10 to +10 numbered coordinate plane PDF with bold 5-unit gridlines and optional Quadrant I-IV labels.',
    uses: ['Middle & high school algebra graphing', 'Standard -10 to 10 homework problems', 'Parabola & linear equation plots', 'Geometry reflections & rotations'],
    faq: [
      { q: 'What is the grid range on the -10 to 10 plane?', a: 'Exactly 20 × 20 squares centered on the origin (0,0), running from -10 to +10 along both X and Y axes with bold lines every 5 units.' },
    ],
  },
  {
    id: 'coord20',
    slug: 'coordinate-plane',
    name: '-20 to 20 Plane',
    shortDesc: 'Full 40×40 coordinate plane from -20 to +20 with 5-unit ticks',
    cat: 'math',
    defaultSizeMm: 5,
    keywords: ['-20 to 20', '40x40', 'algebra', 'quadrants', 'large coordinate plane', 'numbered'],
    seoTitle: 'Free Printable -20 to 20 Coordinate Plane Graph Paper (PDF)',
    seoDescription: 'Download a full 40×40 -20 to 20 coordinate plane PDF with numbered 5-unit axes and optional Quadrant I-IV labels.',
    uses: ['High school algebra & pre-calculus', 'Wide-range quadratic & polynomial graphs', 'Transformation & dilation geometry', 'Classroom exams'],
    faq: [
      { q: 'How are the axes labeled on the -20 to 20 coordinate plane?', a: 'Every 5 squares is bolded and labeled (-15, -10, -5, 5, 10, 15) along both X and Y axes for clean readability.' },
    ],
  },
  {
    id: 'coordtrig',
    slug: 'coordinate-plane',
    name: 'Trig π Axes',
    shortDesc: 'Trigonometric -2π to +2π X-axis with π/2 radian ticks',
    cat: 'math',
    defaultSizeMm: 6.35,
    keywords: ['trig', 'trigonometry', 'pi', 'radians', 'sine', 'cosine', 'precalculus', '2pi'],
    seoTitle: 'Free Printable Trigonometry π Coordinate Plane Graph Paper (PDF)',
    seoDescription: 'Download free printable trigonometry graph paper with -2π to 2π radian axes and π/2 ticks for plotting sine, cosine, and tangent waves.',
    uses: ['Pre-calculus & AP Calculus trig graphs', 'Sine, cosine & tangent wave plotting', 'Phase shift & amplitude worksheets', 'Physics harmonic motion labs'],
    faq: [
      { q: 'What are the X-axis intervals on the Trig π plane?', a: 'The X-axis runs from -2π to +2π with major ticks every π/2 (two grid squares per π/2, four squares per full π).' },
    ],
  },
  {
    id: 'unitcircle',
    slug: 'coordinate-plane',
    name: 'Unit Circle Quiz',
    shortDesc: 'Blank trigonometric unit circle with 16 degree/radian/(x,y) blanks',
    cat: 'math',
    defaultSizeMm: 6.35,
    keywords: ['unit circle', 'trig', 'trigonometry', 'radians', 'degrees', 'precalculus', 'worksheet', 'blank'],
    seoTitle: 'Free Printable Blank Unit Circle Worksheet PDF (16 Angles) | MMGrid',
    seoDescription: 'Download a crisp blank trigonometric unit circle practice worksheet PDF with 16 standard angles (0°–360°), radian & (cos, sin) blanks.',
    uses: ['Pre-calculus & Trigonometry quizzes', 'Memorizing exact sine & cosine values', 'AP Calculus AB/BC review sheets', 'Classroom warm-ups'],
    faq: [
      { q: 'How many angles are marked on the blank Unit Circle worksheet?', a: 'All 16 standard unit circle angles (0°, 30°, 45°, 60°, 90° through 330°) with dashed rays, rim dots, and clean fill-in blanks.' },
    ],
  },
  {
    id: 'coord4up',
    slug: 'coordinate-plane',
    name: '4-Up Coordinate',
    shortDesc: '4 numbered -10 to 10 coordinate planes on one page (2×2)',
    cat: 'math',
    defaultSizeMm: 6.35,
    keywords: ['4 per page', '4-up', '-10 to 10', 'worksheet', 'homework', 'quiz'],
    seoTitle: 'Printable 4 Coordinate Planes Per Page (-10 to 10 PDF)',
    seoDescription: 'Download a printable math worksheet with four numbered -10 to 10 coordinate planes (2×2) on one page.',
    uses: ['4-problem algebra homework handouts', 'Classroom exit tickets & quizzes', 'Side-by-side function comparison', 'Geometry transformation drills'],
    faq: [
      { q: 'How large is each grid on the 4-up sheet?', a: 'Each of the four grids is a full 20 × 20 (-10 to 10) coordinate plane with bold 5-unit intervals and numbered axes.' },
    ],
  },
  {
    id: 'coord1',
    slug: 'first-quadrant-graph-paper',
    name: '1st Quadrant',
    shortDesc: 'Positive X/Y quadrant with numbered origin',
    cat: 'math',
    defaultSizeMm: 6.35,
    keywords: ['single quadrant', 'positive', 'origin', 'science', 'x and y'],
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
    keywords: ['6 per page', 'multiple', 'mini', 'worksheet', 'quiz', 'homework'],
    seoTitle: 'Printable Multiple Coordinate Grids on One Page (PDF)',
    seoDescription: 'Download a printable worksheet with 6 numbered 12x12 coordinate planes per sheet. Built for math teachers and homework.',
    uses: ['Classroom math quizzes', 'Daily warm-up exercises', 'Homework problem sets', 'Graphing multiple equations'],
    faq: [
      { q: 'How many grids fit on one page?', a: 'Portrait prints 6 coordinate planes (2×3, 12×12 each); Landscape arranges them in a 3×2 layout.' },
    ],
  },
  {
    id: 'numbered',
    slug: 'numbered-grid-paper',
    name: 'Numbered Grid',
    shortDesc: 'Square grid with numbered columns & rows along margins',
    cat: 'math',
    defaultSizeMm: 6.35,
    keywords: ['with numbers', 'numbered', 'rows and columns', 'coordinates', 'battleship', 'seating', 'array'],
    seoTitle: 'Free Printable Numbered Graph Paper (Rows & Columns PDF)',
    seoDescription: 'Download free printable graph paper with numbers along the top columns and left rows. Ideal for coordinate games, arrays, charts, and crafts.',
    uses: ['Elementary coordinate & array lessons', 'Grid reference & mapping games', 'Cross-stitch & pixel row counting', 'Classroom seating & layout charts'],
    faq: [
      { q: 'How are the rows and columns numbered?', a: 'Columns are numbered left-to-right across the top border and rows are numbered top-to-bottom down the left border starting at 1.' },
      { q: 'Need numbered X and Y axes in the center instead?', a: 'Switch to our Coordinate Plane template for 4-quadrant or 1st-quadrant centered X and Y axes with numbers.' },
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
    shortDesc: 'Minimal 5 mm & 1/4 in bullet-journal dot matrix',
    cat: 'draw',
    defaultColor: '#B6C2D2',
    defaultSizeMm: 5,
    seoTitle: 'Dot Grid Paper PDF – Free 5mm & A5 Bullet Journal | MMGrid',
    seoDescription:
      'Free printable 5 mm & 1/4 in dot grid paper PDF for A5 bullet journals, Letter & A4. No watermark, no sign-up, low-ink gray dots. Download in 1 click.',
    uses: [
      'Bullet journaling (BuJo) & daily planners',
      'UI, web & product wireframing',
      'Clean meeting & lecture notes',
      'Hand lettering & calligraphy spacing',
    ],
    faq: [
      {
        q: 'What is the standard bullet journal dot grid spacing?',
        a: '5 mm on A4 or 8.5×11 US Letter is the standard bullet journal dot spacing; 1/4 inch (6.35 mm) gives slightly wider room for math and US binders.',
      },
      {
        q: 'Are the dots light enough to write over cleanly?',
        a: 'Yes. Cool gray dots print lightly so ink, highlighter, and pencil sketches remain clear.',
      },
      {
        q: 'Can I use 5 mm dot grid templates on Supernote, reMarkable, or Kindle Scribe e-ink tablets?',
        a: 'Yes. Choose A5 (148 × 210 mm) with custom binding margins for ring planners, or open our Hyperlinked E-Ink Notebook builder (/eink-notebook) to export native Supernote (157 × 210 mm), reMarkable, and Kindle Scribe PDFs with clickable section tabs.',
      },
    ],
  },
  {
    id: 'iso',
    slug: 'isometric-graph-paper',
    name: 'Isometric',
    shortDesc: '30° / 90° / 150° equilateral triangle 3D grid',
    cat: 'draw',
    defaultSizeMm: 6.35,
    seoTitle: 'Isometric Graph Paper PDF – Free 30° 3D Triangle | MMGrid',
    seoDescription:
      'Free printable 30°/90°/150° isometric 3D triangle graph paper PDF for Letter, A4 & 11×17. No watermark, no sign-up, exact 100% scale. Download in 1 click.',
    uses: [
      '3D product sketches & isometric cubes',
      'Architecture, mechanical & piping layouts',
      'Isometric game levels & pixel art',
      'STEM geometry & volume lessons',
    ],
    faq: [
      {
        q: 'How is isometric graph paper grid spacing defined?',
        a: 'Vertical lines run at 90 degrees and diagonal axes sit at 30° and 150°, forming equilateral triangles with equal unit edge lengths along all three 3D axes.',
      },
      {
        q: 'What spacing should I choose for isometric paper?',
        a: '1/4 inch (6.35 mm) or 5 mm gives fine control for engineering and product design; 1 cm is easier for kids and classroom volume lessons.',
      },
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
    name: '1-Pt Perspective',
    shortDesc: '1-point vanishing horizon & radial rays',
    cat: 'draw',
    defaultSizeMm: 10,
    keywords: ['one point', 'vanishing point', 'interior', 'architecture', 'horizon'],
    seoTitle: 'Free Printable 1-Point Perspective Grid Paper (PDF)',
    seoDescription: 'Printable perspective drawing grid with horizon line and central vanishing point rays for architectural interiors and comics.',
    uses: ['Interior & room sketching', 'Street & environment concept art', 'Comic book background panels', 'Art school perspective drills'],
    faq: [
      { q: 'Where is the vanishing point placed?', a: 'Centered horizontally on a horizon line at 42% from the top margin, ideal for eye-level interior scenes.' },
    ],
  },
  {
    id: 'perspective2',
    slug: 'two-point-perspective-paper',
    name: '2-Pt Perspective',
    shortDesc: 'Dual left/right vanishing points for buildings & products',
    cat: 'draw',
    defaultSizeMm: 10,
    keywords: ['two point', '2 point', 'architecture', 'exterior', 'industrial design', '3d'],
    seoTitle: 'Free Printable 2-Point Perspective Grid Paper (PDF)',
    seoDescription: 'Printable 2-point perspective drawing grid PDF with dual horizon vanishing points and vertical guides for architecture and product design.',
    uses: ['Architectural exterior views', 'Industrial & product design sketches', 'Urban street-corner illustrations', '3D box & form construction'],
    faq: [
      { q: 'How are the two vanishing points positioned?', a: 'Left and right vanishing points sit on the horizon line at the outer margins with converging radial guides and subtle vertical plumb lines.' },
    ],
  },
  {
    id: 'wireframe',
    slug: 'ui-wireframe-grid',
    name: 'UI Wireframe',
    shortDesc: '12-column responsive web & app layout canvas',
    cat: 'draw',
    defaultColor: '#B6C2D2',
    defaultSizeMm: 6.35,
    keywords: ['ux', 'web design', '12 column', 'bootstrap', 'browser', 'app', 'mockup'],
    seoTitle: 'Free Printable 12-Column UI Wireframe Sketch Template (PDF)',
    seoDescription: 'Printable 12-column responsive web and UI wireframe template PDF with browser frame, column gutters, and baseline grid.',
    uses: ['Website & landing page wireframes', 'SaaS dashboard layout sketching', 'Design sprint ideation exercises', 'Responsive 12-column grid planning'],
    faq: [
      { q: 'Why 12 columns?', a: 'A 12-column grid divides cleanly into halves (6+6), thirds (4+4+4), quarters (3×4), and asymmetric sidebar layouts (3+9 or 4+8).' },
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
    keywords: ['study', 'lecture', 'lined', 'summary', 'cues'],
    seoTitle: 'Free Printable Cornell Notes Paper Template (PDF)',
    seoDescription: 'Structured Cornell note-taking sheet with Title bar, Cues column, lined Notes section, and bottom Summary box.',
    uses: ['University & high school lectures', 'Textbook chapter summaries', 'Exam review sheets', 'Structured meeting minutes'],
    faq: [
      { q: 'What are the 3 sections on a Cornell sheet?', a: 'A narrow left Cues column for keywords/questions, a wide lined Notes column, and a bottom Summary box.' },
    ],
  },
  {
    id: 'cornellgrid',
    slug: 'cornell-grid-notes',
    name: 'Cornell Grid',
    shortDesc: 'Cornell study layout with square graph paper notes area',
    cat: 'write',
    defaultSizeMm: 5,
    keywords: ['stem', 'math notes', 'engineering notes', 'cornell graph', 'study'],
    seoTitle: 'Free Printable Cornell Graph Paper Notes Template (PDF)',
    seoDescription: 'Printable Cornell notes PDF with a square graph grid inside the Notes section for math, physics, chemistry, and engineering lectures.',
    uses: ['Math & calculus lecture notes', 'Physics & chemistry diagrams', 'Engineering study summaries', 'Technical interview prep'],
    faq: [
      { q: 'Why combine Cornell Notes with graph paper?', a: 'STEM courses mix formulas, free-body diagrams, and coordinate sketches that are far easier to align on a square grid than plain ruled lines.' },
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
    keywords: ['sheet music', 'manuscript', 'staves', 'piano', 'composing'],
    seoTitle: 'Free Printable Blank Sheet Music Staff Paper (PDF)',
    seoDescription: 'Clean blank 5-line music manuscript staff paper PDF. Adjust staff height, paper size, and header for composing or music lessons.',
    uses: ['Songwriting & composition', 'Music theory homework', 'Chord & melody transcription', 'Instrument lessons'],
    faq: [
      { q: 'Can I adjust how many staves appear per page?', a: 'Yes, changing the Grid Size adjusts the staff line spacing and total number of staves per sheet.' },
    ],
  },
  {
    id: 'guitartab',
    slug: 'guitar-tab-paper',
    name: 'Guitar TAB',
    shortDesc: '6-string guitar tablature staves with TAB clef & barlines',
    cat: 'write',
    defaultColor: '#64748B',
    defaultSizeMm: 6.35,
    keywords: ['guitar', 'tablature', '6 string', 'riff', 'music', 'tab'],
    seoTitle: 'Free Printable Blank Guitar Tab Paper (6-String TAB PDF)',
    seoDescription: 'Download clean printable 6-line blank guitar tablature (TAB) paper PDF with measure dividers for songwriting, solos, and guitar lessons.',
    uses: ['Guitar riff & solo transcription', 'Fingerstyle & chord arrangements', 'Guitar teacher lesson handouts', 'Songwriting practice'],
    faq: [
      { q: 'How many lines are in each Guitar TAB staff?', a: 'Six horizontal lines representing the six guitar strings from high E (top) to low E (bottom), marked with a vertical TAB clef.' },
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
    keywords: ['peyote', 'seed bead', 'subway tile', 'masonry', 'staggered'],
    seoTitle: 'Free Printable Brick & Beading Stitch Graph Paper (PDF)',
    seoDescription: 'Staggered offset brick-layout grid paper for seed bead brick stitch, peyote patterns, masonry, and subway tile planning.',
    uses: ['Brick stitch & peyote beadwork', 'Subway tile & backsplash layout', 'Architectural brick elevations', 'Running-bond quilting'],
    faq: [
      { q: 'How is each row offset?', a: 'Every alternating row shifts by exactly half a cell width, matching real brick courses and brick-stitch beadwork.' },
    ],
  },
  {
    id: 'quilting',
    slug: 'quilt-block-grid',
    name: 'Quilt Blocks',
    shortDesc: '4×4 quilt block grid with half-square triangle diagonals',
    cat: 'craft',
    defaultSizeMm: 12.7,
    keywords: ['hst', 'patchwork', 'sewing', 'half square triangle', 'quilt'],
    seoTitle: 'Free Printable Quilting Graph Paper (Half-Square Triangle PDF)',
    seoDescription: 'Printable quilting design grid PDF with bold 4x4 block outlines and dashed half-square triangle (HST) seam guides.',
    uses: ['Half-square triangle (HST) quilt blocks', 'Pinwheel & star patchwork layouts', '9-patch & 16-patch block coloring', 'Modern geometric quilt planning'],
    faq: [
      { q: 'Why are diagonal dashed lines drawn inside each square?', a: 'Half-square triangles (HSTs) are the foundational building block of traditional and modern quilt patterns.' },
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
    keywords: ['chart', 'columns', 'rows', 'matrix', 'spreadsheet', 'data table'],
    seoTitle: 'Free Printable Blank Table & Chart Template (PDF)',
    seoDescription: 'Simple printable blank table with shaded header row and customizable row height. Great for sign-in sheets, trackers, and schedules.',
    uses: ['Classroom data collection tables', 'Inventory & stock lists', 'Study & chore charts', 'Comparison matrices'],
    faq: [
      { q: 'How many columns does the blank table have?', a: 'Portrait generates 4 crisp columns; Landscape generates 6 columns with a shaded top header row.' },
    ],
  },
  {
    id: 'signinsheet',
    slug: 'sign-in-sheet-template',
    name: 'Sign-In Sheet',
    shortDesc: 'Numbered attendance & visitor roster with Signature column',
    cat: 'plan',
    defaultSizeMm: 6.35,
    keywords: ['attendance', 'roster', 'visitor log', 'registration', 'class list', 'table'],
    seoTitle: 'Free Printable Sign-In Sheet & Attendance Roster Template (PDF)',
    seoDescription: 'Clean printable sign-in sheet PDF with pre-numbered rows, Full Name, Contact/Dept, Time, and Signature columns.',
    uses: ['Classroom & workshop attendance', 'Open house & visitor check-in', 'Meeting & training sign-in logs', 'Volunteer & club rosters'],
    faq: [
      { q: 'Are the sign-in rows pre-numbered?', a: 'Yes. Every row is automatically numbered down the left column, and adjusting Grid Size changes row height for larger handwriting.' },
    ],
  },
  {
    id: 'checklist',
    slug: 'printable-checklist',
    name: 'Checklist',
    shortDesc: 'Rounded checkboxes with full-width lines',
    cat: 'plan',
    defaultSizeMm: 6.35,
    keywords: ['todo', 'to-do', 'task list', 'packing list', 'checkbox'],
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
    keywords: ['month', 'planner', 'undated', 'wall calendar', 'schedule'],
    seoTitle: 'Free Printable Blank Monthly Calendar Template (PDF)',
    seoDescription: 'Undated printable monthly calendar PDF with Month/Year header and 7x6 day grid. Reuse for any month or year.',
    uses: ['Monthly content & project planning', 'Family fridge wall calendar', 'Habit & study scheduling', 'Undated planner inserts'],
    faq: [
      { q: 'Why 6 rows instead of 5?', a: 'Six rows ensure every month fits cleanly without splitting the 30th or 31st day into shared half-boxes.' },
    ],
  },
  {
    id: 'weekly',
    slug: 'weekly-schedule-template',
    name: 'Weekly Schedule',
    shortDesc: 'Mon–Sun hourly time-blocking table (7 AM – 9 PM)',
    cat: 'plan',
    defaultSizeMm: 6.35,
    keywords: ['time block', 'hourly', 'weekly planner', 'timetable', 'class schedule', 'table'],
    seoTitle: 'Free Printable Weekly Schedule & Time-Blocking Template (PDF)',
    seoDescription: 'Printable Monday-to-Sunday hourly weekly schedule table PDF (7 AM to 9 PM) with half-hour dashed guides for students and time blocking.',
    uses: ['College & school class timetables', 'Deep-work hourly time blocking', 'Weekly family & shift schedules', 'Study & exam week planning'],
    faq: [
      { q: 'What hours are covered on the weekly schedule?', a: 'Every day from Monday through Sunday covers 7:00 AM to 9:00 PM with dashed half-hour subdivisions.' },
    ],
  },
  {
    id: 'habit',
    slug: 'habit-tracker-template',
    name: 'Habit Tracker',
    shortDesc: '31-day monthly habit & daily routine grid table',
    cat: 'plan',
    defaultSizeMm: 6.35,
    defaultOrient: 'l',
    keywords: ['31 days', 'routine', 'goal tracker', 'streak', 'bujo', 'table'],
    seoTitle: 'Free Printable 31-Day Monthly Habit Tracker Table (PDF)',
    seoDescription: 'Clean 31-day printable habit tracker table PDF with weekly bold dividers and Habit/Goal rows for daily routines and bullet journals.',
    uses: ['Daily fitness & hydration tracking', 'Reading & language study streaks', 'Medication & wellness logs', 'Classroom reading or homework charts'],
    faq: [
      { q: 'Does the habit tracker work in both Landscape and Portrait?', a: 'Yes. Landscape gives wider check-off cells for all 31 days, while Portrait fits neatly into standard upright binders.' },
    ],
  },
  {
    id: 'gantt',
    slug: 'project-timeline-table',
    name: 'Project Timeline',
    shortDesc: '8-week Gantt task, owner & milestone schedule table',
    cat: 'plan',
    defaultSizeMm: 6.35,
    defaultOrient: 'l',
    keywords: ['gantt', 'roadmap', 'milestone', '8 week', 'project management', 'table'],
    seoTitle: 'Free Printable Gantt Chart & 8-Week Project Timeline Table (PDF)',
    seoDescription: 'Printable 8-week project timeline and Gantt chart table PDF with Task, Owner, and W1–W8 weekly columns.',
    uses: ['8-week sprint & launch roadmaps', ' Capstone & thesis milestone planning', 'Home renovation schedules', 'Team deliverable tracking'],
    faq: [
      { q: 'How are the timeline columns organized?', a: 'Each sheet includes Task/Deliverable, Owner, and 8 weekly columns (W1–W8) split by dashed mid-week guides.' },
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
    lead: 'Standard 0.25 in (6.35 mm) quad-ruled grid paper with bold 1-inch lines every 4 squares. Prints 30 × 40 squares on 8.5 × 11 US Letter.',
    seoTitle: '1/4 Inch Graph Paper PDF – Free Printable 8.5×11 | MMGrid',
    seoDescription:
      'Free printable 1/4 inch (4×4) graph paper PDF for 8.5×11 Letter & A4. No watermark, no sign-up, exact 100% scale with 1-in bold lines. Download in 1 click.',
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
    extraStaticPdfs: [
      { label: 'US Letter (0.5" margin)', href: '/pdfs/quarter-inch-graph-paper-letter.pdf', styleId: 'square' },
      { label: 'US Letter (Full Page)', href: '/pdfs/quarter-inch-full-page-letter.pdf', styleId: 'square' },
      { label: 'A4 (10 mm margin)', href: '/pdfs/quarter-inch-graph-paper-a4.pdf', styleId: 'square' },
    ],
    previewImage: '/previews/quarter-inch-graph-paper-8.5x11.png',
    previewAlt: 'Free printable 1/4 inch quad-ruled graph paper 8.5x11 US Letter preview with 1-inch major lines every 4 squares',
    uses: [
      'Middle & high school algebra homework',
      '4×4 quad-ruled geometry & area plots',
      'Quilting, woodworking & craft templates',
      'Scaled room & furniture floor plans',
    ],
    aboutTitle: 'Why 1/4 inch (4×4) is the standard graph paper size',
    aboutParagraphs: [
      'Quarter-inch (0.25 in / 6.35 mm) quad-ruled grid paper fits 4 squares per linear inch (16 squares per square inch). On 8.5 × 11 US Letter with 0.5-inch margins, the grid measures an exact 7.5 × 10 inches — 30 × 40 full squares.',
      'Major lines automatically thicken every 4 squares (= 1.00 inch) so counting inches and plotting coordinates is effortless. On A4 (210 × 297 mm, 10 mm margins), it lays out 29 × 43 squares.',
    ],
    faq: [
      { q: 'How many squares per inch is 1/4 in graph paper?', a: 'Exactly 4 squares per linear inch (16 squares per square inch), commonly known as 4×4 quad-ruled paper.' },
      { q: 'How many squares fit on an 8.5 × 11 US Letter sheet?', a: 'With 0.5-inch margins, 8.5 × 11 Letter fits an exact 30 × 40 grid (7.5 × 10 inches).' },
      { q: 'How often do the bold major lines repeat?', a: 'Every 4 squares, marking exact 1-inch intervals across both axes.' },
      {
        q: 'Can I use 1/4 inch graph paper for scaled floor plans or hand-drawn RPG dungeon maps?',
        a: 'Yes. At 1/4 inch = 1 foot, a 30 × 40 US Letter grid covers a 30 ft × 40 ft room cleanly. Pick Light Gray lines if you plan to scan or photograph pencil/fineliner maps, and enable Numbered Rows & Cols or 3-Hole Punch Margins when needed.',
      },
    ],
    relatedSlugs: ['half-inch-graph-paper', 'one-inch-graph-paper', 'centimeter-graph-paper', 'coordinate-plane'],
  },
  {
    slug: 'half-inch-graph-paper',
    tier: 'P0',
    h1: 'Free Printable 1/2 Inch Graph Paper (PDF)',
    lead: 'Large 0.5 in (12.7 mm) square grid paper with bold 1-inch lines every 2 squares. Fits 15 × 20 squares on 8.5 × 11 US Letter.',
    seoTitle: '1/2 Inch Graph Paper PDF – Free Large Square Grid | MMGrid',
    seoDescription:
      'Free printable 1/2 inch (12.7 mm) large square graph paper PDF for 8.5×11 Letter & A4. No watermark, no sign-up, exact 100% scale. Download in 1 click.',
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
    previewImage: '/previews/half-inch-graph-paper-8.5x11.png',
    previewAlt: 'Free printable 1/2 inch large square graph paper 8.5x11 US Letter preview (12.7 mm spacing)',
    uses: [
      'Elementary addition, multiplication & area grids',
      'Large-square math homework for younger learners',
      'Quilt block & sewing pattern templates',
      'Room furniture & garden layout sketches',
    ],
    aboutTitle: 'When to choose 1/2 inch large-square graph paper',
    aboutParagraphs: [
      'Half-inch (0.5 in / 12.7 mm) squares give twice the width of 1/4-inch paper, making it easy for elementary students to write one digit per square or shade area and fraction models.',
      'On 8.5 × 11 US Letter with 0.5-inch margins, the grid prints an exact 15 × 20 squares (7.5 × 10 inches), with bold lines every 2 squares marking each full inch.',
    ],
    faq: [
      { q: 'How many squares fit on an 8.5 × 11 Letter page of 1/2 inch graph paper?', a: 'With 0.5-inch margins, US Letter prints an exact 15 × 20 grid (300 full squares).' },
      { q: 'Is 1/2 inch graph paper larger than 1 cm?', a: 'Yes. 1/2 inch equals 12.7 mm, which is 27% wider than 1 cm (10 mm) graph paper.' },
    ],
    relatedSlugs: ['quarter-inch-graph-paper', 'one-inch-graph-paper', 'centimeter-graph-paper', 'coordinate-plane'],
  },
  {
    slug: 'one-inch-graph-paper',
    tier: 'P0',
    h1: 'Free Printable 1 Inch Graph Paper (PDF)',
    lead: 'Extra-large 1-inch (25.4 mm) square grid paper for 28mm RPG battle maps, early math counting, and patchwork blocks.',
    seoTitle: '1 Inch Graph Paper PDF – Free 25.4mm & D&D Grid | MMGrid',
    seoDescription:
      'Free printable 1 inch (25.4 mm) square graph paper PDF for D&D 28mm battle maps & early math. No watermark, no sign-up, exact 100% scale. Download in 1 click.',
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
    previewImage: '/previews/one-inch-graph-paper-8.5x11.png',
    previewAlt: 'Free printable 1 inch large square graph paper preview (7x10 grid on 8.5x11 US Letter)',
    uses: [
      'D&D / Pathfinder 1-inch battle maps',
      'Kindergarten & 1st grade counting mats',
      '1-inch quilt block & mosaic layouts',
      'Large wall pixel-art planning',
    ],
    aboutTitle: 'Built for true 1-inch battle maps and early math',
    aboutParagraphs: [
      'Every square measures an exact 1.00 inch (25.4 mm) when printed at 100% Actual Size — matching standard 28 mm tabletop RPG miniature bases and 1-inch classroom math tiles.',
      'On 8.5 × 11 US Letter with 0.5-inch margins, it lays out an exact 7 × 10 grid of 70 full 1-inch squares with zero clipped partial edges.',
    ],
    faq: [
      { q: 'Does 1 inch paper work for D&D miniatures?', a: 'Yes! Standard 28 mm RPG miniatures use 1-inch bases that fit inside each square when printed at 100% scale.' },
      { q: 'How many 1-inch squares fit on 8.5 × 11 US Letter?', a: 'With 0.5-inch margins, US Letter prints an exact 7 × 10 grid (70 full 1-inch squares).' },
      {
        q: 'How do I print low-ink 1 inch battle maps larger than US Letter (such as 11×17 Tabloid)?',
        a: 'Switch Paper to 11×17 Tabloid or A3 for up to 16 × 10 full 1-inch squares on one sheet, and pick Light Gray lines to save toner when sketching rooms with markers. Every PDF embeds /PrintScaling /None so 28 mm miniature bases stay 1:1.',
      },
    ],
    relatedSlugs: ['half-inch-graph-paper', 'quarter-inch-graph-paper', 'hexagonal-graph-paper', 'dot-grid-paper'],
  },
  {
    slug: 'centimeter-graph-paper',
    tier: 'P0',
    h1: 'Free Printable 1 cm Centimeter Graph Paper (PDF)',
    lead: 'Metric 1 cm (1cm / 10 mm) square grid paper for classrooms, area & perimeter worksheets, and science labs on A4 and US Letter.',
    seoTitle: '1 cm Centimeter Graph Paper PDF – Free A4 & Letter | MMGrid',
    seoDescription:
      'Free printable 1 cm (10 mm) metric graph paper PDF for A4 & 8.5×11 Letter. No watermark, no sign-up, exact 100% scale, 1–50 pages. Download in 1 click.',
    breadcrumb: '1 cm Graph Paper',
    config: { styleId: 'square', sizeMm: 10, paper: 'a4', color: '#86C9A0', major: true },
    gridLabel: '1 cm (1cm · 10 mm squares)',
    spacingChoices: [
      { label: '1 cm', mm: 10 },
      { label: '5 mm', mm: 5 },
      { label: '1/4 in', mm: 6.35 },
      { label: '1/2 in', mm: 12.7 },
    ],
    staticPdfLetter: '/pdfs/centimeter-graph-paper-letter.pdf',
    staticPdfA4: '/pdfs/centimeter-graph-paper-a4.pdf',
    previewImage: '/previews/centimeter-graph-paper-a4.png',
    previewAlt: 'Printable 1 cm (1cm) centimeter graph paper A4 preview with exact 10 mm metric squares',
    uses: [
      'Area & perimeter math worksheets (1 cm²)',
      'Elementary & middle school metric lessons',
      'Chemistry & physics lab data tables',
      'Metric room & garden floor plans',
    ],
    aboutTitle: 'About 1 cm (1cm) centimeter graph paper',
    aboutParagraphs: [
      'Each square on 1 cm (1cm) centimeter graph paper measures an exact 10 mm × 10 mm — one square centimeter — making area, perimeter, surface area, and metric scale drawings intuitive.',
      'On A4 (210 × 297 mm, 10 mm margins) it prints 19 × 27 exact 1 cm squares; on 8.5 × 11 US Letter (0.5 in margins) it prints 19 × 25 full 1 cm squares.',
    ],
    faq: [
      { q: 'Are 1cm squares truly 1 cm × 1 cm when printed?', a: 'Yes, provided your printer dialog is set to 100% / Actual Size with Fit to Page disabled. You can verify with our 50 mm calibration bar.' },
      { q: 'How many 1 cm squares fit on A4 vs US Letter?', a: 'A4 holds 19 × 27 squares (10 mm margin); US Letter holds 19 × 25 squares (0.5 in margin).' },
    ],
    relatedSlugs: ['quarter-inch-graph-paper', 'half-inch-graph-paper', 'isometric-graph-paper', 'dot-grid-paper'],
  },
  {
    slug: 'eighth-inch-graph-paper',
    tier: 'P1',
    h1: 'Free Printable 1/8 Inch Graph Paper (PDF)',
    lead: 'High-density 8-squares-per-inch grid paper (3.175 mm) with bold 1-inch lines every 8 squares.',
    seoTitle: '1/8 Inch Graph Paper PDF – Free 8x8 Quad Grid | MMGrid',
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
    seoTitle: '5 mm Graph Paper PDF – Free Metric Grid (A4) | MMGrid',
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
    seoTitle: 'A4 Graph Paper PDF – Free 5mm, 1cm & Custom | MMGrid',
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
      { q: 'Can I switch A4 paper between 5 mm and 1 cm?', a: `Yes, toggle spacing right on this page or open the full generator to apply A4 to any of our ${STYLES.length} paper styles.` },
    ],
    relatedSlugs: ['5mm-graph-paper', 'centimeter-graph-paper', 'dot-grid-paper', 'isometric-graph-paper'],
  },
  {
    slug: 'millimeter-graph-paper',
    tier: 'P2',
    h1: 'Free Printable 1mm & 2mm Millimeter Graph Paper (PDF)',
    lead: 'True 1 mm & 2 mm millimeter metric graph paper with 5 mm guides and bold 1 cm blocks for scientific plotting and precision drafting.',
    seoTitle: '1mm & 2mm Millimeter Graph Paper PDF – Free A4 | MMGrid',
    seoDescription: 'Download true 1 mm and 2 mm millimeter metric graph paper PDF with medium 5 mm lines and bold 1 cm blocks for engineering, physics labs, and drafting.',
    breadcrumb: 'Millimeter Graph Paper',
    config: { styleId: 'millimeter', sizeMm: 1, paper: 'a4', color: '#86C9A0', major: true },
    gridLabel: '1 mm (5 mm & 1 cm guides)',
    spacingChoices: [
      { label: '1 mm', mm: 1 },
      { label: '2 mm', mm: 2 },
      { label: '5 mm', mm: 5 },
      { label: '1 cm', mm: 10 },
    ],
    uses: ['Precision laboratory plots', 'Drafting & mechanical layouts', 'Optical & calibration charts', 'Fine technical diagrams'],
    aboutTitle: 'True 1 mm scientific millimeter plotting',
    aboutParagraphs: [
      'True 1 mm subdivisions with medium 5 mm half-centimeter lines and bold 10 mm (1 cm) major blocks give authentic scientific graph paper hierarchy on laser and inkjet printers.',
      'Prefer slightly wider spacing? Switch directly to 2 mm or 5 mm right in the Spacing bar above.',
    ],
    faq: [
      { q: 'Does 1 mm millimeter paper show 5 mm and 1 cm divisions?', a: 'Yes. Every 5th line (5 mm) draws at medium weight and every 10th line (1 cm) draws bold for instant metric reading.' },
      { q: 'Which line color prints best for dense millimeter paper?', a: 'Mint green or sky blue prints crisply while keeping pencil or pen curves easy to read over the fine 1 mm grid.' },
    ],
    relatedSlugs: ['5mm-graph-paper', 'centimeter-graph-paper', 'engineering-graph-paper', 'logarithmic-graph-paper'],
  },
  {
    slug: 'full-page-graph-paper',
    tier: 'P1',
    h1: 'Free Printable Full Page Graph Paper – No Margins (PDF)',
    lead: 'Edge-to-edge full-bleed style graph paper with minimal 3 mm printer-safe borders — fitting 33 × 43 full 1/4-inch squares on US Letter or 40 × 58 full 5 mm squares on A4.',
    seoTitle: 'Full Page Graph Paper PDF – No Margins Edge-to-Edge | MMGrid',
    seoDescription:
      'Free printable full-page graph paper PDF with minimal 3mm edge-to-edge border (no wide margins). 1/4", 5mm & 1cm for Letter & A4. Exact 100% scale, no watermark.',
    breadcrumb: 'Full Page Graph Paper',
    config: { styleId: 'square', sizeMm: 6.35, paper: 'letter', color: '#93C5FD', major: true, marginMm: 3 },
    gridLabel: 'Full Page (3 mm minimal border · 1/4 in default)',
    spacingChoices: [
      { label: '1/4 in', mm: 6.35 },
      { label: '5 mm', mm: 5 },
      { label: '1 cm', mm: 10 },
      { label: '1/8 in', mm: 3.175 },
    ],
    uses: [
      'Maximum-area floor plans & room layouts',
      'Multi-sheet taped engineering & pattern drawings',
      'Full-bleed art, quilting & pixel layouts',
      'Dense algebra & data plots without wasted borders',
    ],
    aboutTitle: 'How edge-to-edge full page graph paper avoids printer shrinking',
    aboutParagraphs: [
      'Standard printable graph paper wastes a 0.5-inch (12.7 mm) white border around all four sides, limiting an 8.5 × 11 US Letter sheet to 30 × 40 quarter-inch squares. Switching to Full Page (3 mm border) expands the usable grid to 33 × 43 full squares (1,419 squares instead of 1,200 — 18% more drawing area) while staying right inside the hardware non-printable zone of home laser and inkjet printers.',
      'Every PDF embeds ISO /PrintScaling /None so Chrome, Preview, and Adobe Reader default to 100% Actual Size instead of shrinking your grid to add a second margin.',
    ],
    faq: [
      {
        q: 'Why use a 3 mm border instead of 0 mm absolute zero margin?',
        a: 'Almost all non-borderless laser and office inkjet printers clip the outer 3 mm (0.12 in) hardware gripper margin. A centered 3 mm border gives maximum edge-to-edge full-page coverage without clipping outer grid borders or triggering automatic "Shrink to Fit" distortion.',
      },
      {
        q: 'How many 1/4-inch squares fit on Full Page US Letter?',
        a: 'Full Page mode fits 33 × 43 complete 1/4-inch squares on 8.5 × 11 US Letter, compared to 30 × 40 squares with standard 0.5-inch margins.',
      },
      {
        q: 'Can I switch Full Page graph paper to 5 mm, 1 cm, or dot grid?',
        a: 'Yes. Use the Spacing buttons above to switch between 1/4 inch, 5 mm, 1 cm, and 1/8 inch while keeping the Full Page 3 mm border active.',
      },
    ],
    relatedSlugs: ['quarter-inch-graph-paper', '5mm-graph-paper', 'centimeter-graph-paper', 'one-inch-graph-paper'],
  },
  {
    slug: 'trig-graph-paper',
    tier: 'P1',
    h1: 'Free Printable Trig Graph Paper – -2π to 2π Radian Axes (PDF)',
    lead: 'Trigonometric coordinate plane PDF scaled from -2π to +2π with crisp π/2 radian tick marks for graphing sine, cosine, tangent, secant, and phase-shift transformations.',
    seoTitle: 'Printable Trig Graph Paper PDF – -2π to 2π Radians | MMGrid',
    seoDescription:
      'Free printable trigonometric graph paper PDF with -2π to 2π radian X-axis and π/2 ticks for graphing sine, cosine & tangent. Add Name/Date header in 1 click.',
    breadcrumb: 'Trig Graph Paper (-2π to 2π)',
    config: { styleId: 'coordtrig', sizeMm: 6.35, paper: 'letter', color: '#93C5FD', major: true },
    gridLabel: 'Trig Axes (-2π to +2π · π/2 radian ticks)',
    variants: [
      { id: 'coordtrig', label: 'Trig -2π to 2π', styleId: 'coordtrig' },
      { id: 'unitcircle', label: 'Unit Circle Quiz', styleId: 'unitcircle' },
      { id: 'coord10', label: '-10 to 10 Plane', styleId: 'coord10' },
      { id: 'coord20', label: '-20 to 20 Plane', styleId: 'coord20' },
    ],
    spacingChoices: [
      { label: '1/4 in', mm: 6.35 },
      { label: '5 mm', mm: 5 },
    ],
    uses: [
      'Graphing y = a·sin(bx - c) + d & cosine waves',
      'Tangent, cotangent, secant & cosecant asymptotes',
      'Algebra 2, Precalculus & AP Calculus handouts',
      'Physics simple harmonic motion & wave labs',
    ],
    aboutTitle: 'Designed for clean radian wave plotting without messy hand-drawn axes',
    aboutParagraphs: [
      'Standard integer coordinate planes (-10 to 10) force students to approximate π ≈ 3.14 between grid lines. Our trigonometric coordinate plane aligns major vertical grid divisions directly to radian intervals (-2π, -3π/2, -π, -π/2, 0, π/2, π, 3π/2, 2π), so quarter-period key points and asymptotes land cleanly on grid intersections.',
      'Teachers can toggle on the Name & Date header, switch to dark Photocopier Black lines for crisp classroom duplication, and export a 1–50 page class set in one vector PDF.',
    ],
    faq: [
      {
        q: 'What are the X-axis subdivisions on this -2π to 2π trig graph paper?',
        a: 'Labeled major ticks appear every π/2 from -2π to +2π, with clean background grid subdivisions for π/4 and π/6 key angle plotting.',
      },
      {
        q: 'Can I add a Name and Date line for trigonometry quizzes?',
        a: 'Yes. Toggle Name and Date in the controls above to print student header lines on every sheet, and export up to 50 pages at once.',
      },
      {
        q: 'Will the π symbols print cleanly on school photocopiers?',
        a: 'Yes. All radian labels use pure vector typography and high-contrast axis strokes that duplicate cleanly on laser printers and school copiers.',
      },
    ],
    relatedSlugs: ['unit-circle-worksheet', 'coordinate-plane', 'quarter-inch-graph-paper', 'cornell-grid-notes'],
  },
  {
    slug: 'unit-circle-worksheet',
    tier: 'P1',
    h1: 'Free Printable Blank Unit Circle Worksheet PDF (16 Angles)',
    lead: 'Clean blank trigonometric unit circle practice sheet with all 16 standard angles (0°–360°), dashed angle rays, rim dots, and fill-in blanks for degrees, radians, and (cos θ, sin θ) coordinates.',
    seoTitle: 'Blank Unit Circle Worksheet PDF – 16 Angles Free | MMGrid',
    seoDescription:
      'Free printable blank unit circle worksheet PDF with 16 standard angles (0°–360°), radian & (cos, sin) fill-in blanks, and Name/Date header for trig & precalc.',
    breadcrumb: 'Blank Unit Circle Worksheet',
    config: { styleId: 'unitcircle', sizeMm: 6.35, paper: 'letter', color: '#93C5FD', major: true },
    gridLabel: 'Blank Unit Circle (16 standard angles · 0°–360°)',
    variants: [
      { id: 'unitcircle', label: 'Unit Circle Quiz', styleId: 'unitcircle' },
      { id: 'coordtrig', label: 'Trig -2π to 2π', styleId: 'coordtrig' },
    ],
    uses: [
      'Timed 5-minute Precalculus unit circle quizzes',
      'Memorizing 30°–45°–60° radian & coordinate triples',
      'AP Calculus AB/BC summer & midterm review',
      'Homeschool trigonometry drill sheets',
    ],
    aboutTitle: 'Crisp vector unit circle quiz sheet with room to write fractions',
    aboutParagraphs: [
      'Low-resolution scanned unit circle worksheets turn blurry when photocopied and cram the 30°, 45°, and 60° blanks too close together to write √3/2 legibly. MMGrid draws the unit circle as pure vector geometry with generous spacing around all 16 special angles.',
      'Turn on the Name & Date header, pick 25 or 30 pages for a full class set, and download a watermark-free PDF ready for your classroom printer.',
    ],
    faq: [
      {
        q: 'Which angles are included on the blank unit circle worksheet?',
        a: 'All 16 special angles across quadrants I–IV: 0° (0), 30° (π/6), 45° (π/4), 60° (π/3), 90° (π/2), 120°, 135°, 150°, 180°, 210°, 225°, 240°, 270°, 300°, 315°, and 330°.',
      },
      {
        q: 'Is there enough space for students to write (√3/2, 1/2) coordinates?',
        a: 'Yes. The circle radius and callout blanks are proportioned on US Letter and A4 so radical fractions fit comfortably without overlapping adjacent angles.',
      },
      {
        q: 'Can teachers photocopy or print multi-page class sets for free?',
        a: 'Yes. Select 10, 25, or custom page counts above to export a multi-page PDF with zero watermarks and no account required.',
      },
    ],
    relatedSlugs: ['trig-graph-paper', 'coordinate-plane', 'cornell-grid-notes', 'quarter-inch-graph-paper'],
  },
  {
    slug: '2mm-graph-paper',
    tier: 'P1',
    h1: 'Free Printable 2mm Graph Paper PDF (A4 & US Letter)',
    lead: 'Fine 2 mm metric graph paper with bold 1 cm (10 mm) major blocks — easier on the eyes than dense 1 mm sheets while delivering 5 subdivisions per centimeter for lab plots and technical drafting.',
    seoTitle: '2mm Graph Paper PDF – Free Printable A4 & Letter | MMGrid',
    seoDescription:
      'Free printable 2mm metric graph paper PDF for A4 & US Letter with crisp 2 mm fine squares and bold 1 cm (10 mm) major blocks. Exact 100% vector scale.',
    breadcrumb: '2mm Graph Paper',
    config: { styleId: 'millimeter', sizeMm: 2, paper: 'a4', color: '#86C9A0', major: true },
    gridLabel: '2 mm metric (5 squares per cm · 1 cm major lines)',
    spacingChoices: [
      { label: '2 mm', mm: 2 },
      { label: '1 mm', mm: 1 },
      { label: '5 mm', mm: 5 },
      { label: '1 cm', mm: 10 },
    ],
    uses: [
      'Physics, biology & chemistry calibration curves',
      'Precision 1:50 & 1:100 metric architectural sketches',
      'Electronics & PCB breadboard layout planning',
      'Fine hand-plotted engineering charts on A4',
    ],
    aboutTitle: 'Why engineers and science labs choose 2 mm over 1 mm grid paper',
    aboutParagraphs: [
      'On consumer laser and inkjet printers, ultra-dense 1 mm lines can look dark or visually busy under pencil lines. 2 mm metric graph paper divides every 10 mm (1 cm) major square into a clean 5 × 5 grid — matching 0.2 cm decimal steps effortlessly while keeping the page bright and legible.',
      'Authored in exact metric vector points with ISO /PrintScaling /None, 5 minor squares measure an exact 10.0 mm when printed at 100% Actual Size on A4 or US Letter.',
    ],
    faq: [
      {
        q: 'How many 2 mm squares are inside each bold major block?',
        a: 'Every bold major square measures 1 cm × 1 cm (10 mm × 10 mm) and contains 5 × 5 = 25 fine 2 mm squares, making each minor division equal to 0.2 cm.',
      },
      {
        q: 'Does 2 mm graph paper print accurately on A4?',
        a: 'Yes. A4 is selected by default (190 × 277 mm grid area with 10 mm margins, giving 95 × 138 exact 2 mm squares). Set your PDF viewer to 100% / Actual Size when printing.',
      },
    ],
    relatedSlugs: ['millimeter-graph-paper', '5mm-graph-paper', 'centimeter-graph-paper', 'engineering-graph-paper'],
  },
  {
    slug: 'low-vision-graph-paper',
    tier: 'P1',
    h1: 'Free Printable Low Vision Bold-Line Graph Paper (PDF)',
    lead: 'High-contrast pure-black bold-line graph paper with extra-large 1/2 inch, 1 inch, and 2 cm squares — designed for low-vision students, SPED math accommodations, and occupational therapy.',
    seoTitle: 'Low Vision Graph Paper PDF – Bold Line Large Grid | MMGrid',
    seoDescription:
      'Free printable low vision bold-line graph paper PDF with high-contrast pure black thick lines and large 1/2 inch, 1 inch & 2 cm squares for SPED & accessibility.',
    breadcrumb: 'Low Vision Bold-Line Grid',
    config: { styleId: 'square', sizeMm: 12.7, paper: 'letter', color: '#000000', weight: 1.9, major: true },
    gridLabel: 'High-contrast pure black · Bold 1.9× lines · 1/2 in default',
    spacingChoices: [
      { label: '1/2 in (Large)', mm: 12.7 },
      { label: '1 in (Jumbo)', mm: 25.4 },
      { label: '2 cm (Metric)', mm: 20 },
      { label: '1 cm', mm: 10 },
    ],
    uses: [
      'Low-vision & visually impaired math graphing',
      'IEP & SPED multi-digit arithmetic column alignment',
      'Occupational therapy & fine-motor handwriting support',
      'Senior-friendly large-square sketching & layouts',
    ],
    aboutTitle: 'Why standard faint blue graph paper fails low-vision learners',
    aboutParagraphs: [
      'Ordinary 1/4-inch graph paper uses thin, low-contrast cyan or light-gray lines that blend into white paper for students with visual impairments, amblyopia, or visual-tracking difficulties. Bold-line low-vision graph paper uses high-contrast pure black (#000000) strokes at nearly double line weight paired with spacious 1/2-inch (12.7 mm), 1-inch (25.4 mm), or 2 cm squares.',
      'All MMGrid low-vision sheets are 100% free under CC0 1.0 Public Domain—school districts, TVIs (Teachers of the Visually Impaired), and parents can print 1–50 page sets or photocopy freely with zero watermarks.',
    ],
    faq: [
      {
        q: 'What grid size works best for low-vision math worksheets?',
        a: '1/2 inch (12.7 mm) is the most common starting size for multi-digit arithmetic and basic graphing; switch to 1 inch (25.4 mm) or 2 cm when students use bold felt-tip markers (such as 20/20 pens) or need maximum spacing.',
      },
      {
        q: 'Can Teachers of the Visually Impaired (TVIs) photocopy or bundle these PDFs?',
        a: 'Yes. Every sheet is CC0 1.0 Public Domain—free to print, photocopy, or include in IEP accommodation packets with no sign-up or attribution needed.',
      },
      {
        q: 'Do the thick black lines stay sharp when printed on school copiers?',
        a: 'Yes. Because the PDF uses pure vector geometry with /PrintScaling /None, bold 1.9× pure-black lines print razor-sharp on laser printers and high-volume school photocopiers.',
      },
    ],
    relatedSlugs: ['half-inch-graph-paper', 'one-inch-graph-paper', 'centimeter-graph-paper', 'coordinate-plane'],
  },
];

const P0_STYLE_SLUGS = new Set(['coordinate-plane', 'isometric-graph-paper', 'dot-grid-paper']);
const P1_STYLE_SLUGS = new Set([
  'engineering-graph-paper',
  'polar-graph-paper',
  'hexagonal-graph-paper',
  'logarithmic-graph-paper',
]);

/**
 * Preset pages approved for search indexing and sitemap inclusion.
 * P0 core pages plus the six additional live tool pages approved
 * 2026-12-13. Keep sitemap.ts and [slug] robots in sync via this set.
 */
export const INDEXABLE_PRESET_SLUGS = new Set([
  // P0 core
  'quarter-inch-graph-paper',
  'half-inch-graph-paper',
  'one-inch-graph-paper',
  'centimeter-graph-paper',
  'coordinate-plane',
  'dot-grid-paper',
  'isometric-graph-paper',
  // Additional live tool pages approved 2026-12-13+
  'millimeter-graph-paper',
  'polar-graph-paper',
  '5mm-graph-paper',
  'eighth-inch-graph-paper',
  'hexagonal-graph-paper',
  'logarithmic-graph-paper',
  'engineering-graph-paper',
  'cornell-grid-notes',
  // Specific-intent low-KD landing pages (2026-12-15)
  'full-page-graph-paper',
  'trig-graph-paper',
  'unit-circle-worksheet',
  '2mm-graph-paper',
  'low-vision-graph-paper',
]);

const STYLE_VARIANTS: Record<string, PresetPageDefinition['variants']> = {
  'coordinate-plane': [
    { id: 'coord4', label: '4 Quadrants (Numbered)', styleId: 'coord4' },
    { id: 'coord10', label: '-10 to 10 Plane', styleId: 'coord10' },
    { id: 'coord20', label: '-20 to 20 Plane', styleId: 'coord20' },
    { id: 'coordtrig', label: 'Trig -2π to 2π', styleId: 'coordtrig' },
    { id: 'unitcircle', label: 'Unit Circle Quiz', styleId: 'unitcircle' },
    { id: 'coord4blank', label: 'Blank X/Y Axes', styleId: 'coord4blank' },
    { id: 'coord1', label: '1st Quadrant', styleId: 'coord1' },
    { id: 'coord4up', label: '4 Grids / Page', styleId: 'coord4up' },
    { id: 'coordmulti', label: '6 Grids / Page', styleId: 'coordmulti' },
    { id: 'numbered', label: 'Numbered Rows & Cols', styleId: 'numbered' },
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

const STYLE_SPACING: Record<string, { label: string; mm: number }[]> = {
  'coordinate-plane': [
    { label: '1/4 in', mm: 6.35 },
    { label: '5 mm', mm: 5 },
    { label: '1 cm', mm: 10 },
    { label: '1/2 in', mm: 12.7 },
  ],
  'isometric-graph-paper': [
    { label: '1/4 in', mm: 6.35 },
    { label: '5 mm', mm: 5 },
    { label: '1 cm', mm: 10 },
  ],
  'dot-grid-paper': [
    { label: '5 mm', mm: 5 },
    { label: '1/4 in', mm: 6.35 },
    { label: '1 cm', mm: 10 },
  ],
};

const P0_STATIC_ASSETS: Record<
  string,
  {
    letter: string;
    a4: string;
    img: string;
    alt: string;
    extra?: { label: string; href: string; styleId?: string }[];
  }
> = {
  'coordinate-plane': {
    letter: '/pdfs/coordinate-plane-letter.pdf',
    a4: '/pdfs/coordinate-plane-a4.pdf',
    img: '/previews/coordinate-plane-x-y-axis-pdf.png',
    alt: 'Printable 4-quadrant coordinate plane graph paper with X and Y axis and numbers preview',
    extra: [
      { label: '10-Page Teacher Pack (Letter)', href: '/pdfs/coordinate-plane-teacher-pack-letter.pdf', styleId: 'coord4' },
      { label: '4-Quad Numbered (Letter)', href: '/pdfs/coordinate-plane-letter.pdf', styleId: 'coord4' },
      { label: 'Blank X/Y Axes (Letter)', href: '/pdfs/coordinate-plane-blank-letter.pdf', styleId: 'coord4blank' },
      { label: '1st Quadrant (Letter)', href: '/pdfs/coordinate-plane-1st-quadrant-letter.pdf', styleId: 'coord1' },
      { label: 'Numbered Rows/Cols (Letter)', href: '/pdfs/numbered-grid-letter.pdf', styleId: 'numbered' },
      { label: '6 Grids / Page (Letter)', href: '/pdfs/coordinate-plane-6-per-page-letter.pdf', styleId: 'coordmulti' },
      { label: '4-Quad Numbered (A4)', href: '/pdfs/coordinate-plane-a4.pdf', styleId: 'coord4' },
    ],
  },
  'isometric-graph-paper': {
    letter: '/pdfs/isometric-graph-paper-letter.pdf',
    a4: '/pdfs/isometric-graph-paper-a4.pdf',
    img: '/previews/isometric-graph-paper-30-degree.png',
    alt: 'Free printable isometric 30/90/150 degree 3D triangle graph paper preview',
  },
  'dot-grid-paper': {
    letter: '/pdfs/dot-grid-paper-letter.pdf',
    a4: '/pdfs/dot-grid-paper-a4.pdf',
    img: '/previews/dot-grid-paper-5mm-a5.png',
    alt: 'Printable 5mm and 1/4 inch dot grid bullet journal paper PDF preview',
    extra: [
      { label: '5 mm (US Letter)', href: '/pdfs/dot-grid-paper-letter.pdf', styleId: 'dot' },
      { label: '5 mm (A4)', href: '/pdfs/dot-grid-paper-a4.pdf', styleId: 'dot' },
      { label: '1/4 in (US Letter)', href: '/pdfs/dot-grid-paper-quarter-inch-letter.pdf', styleId: 'dot' },
    ],
  },
};

const STYLE_ABOUT: Record<string, { title: string; paragraphs: string[] }> = {
  'dot-grid-paper': {
    title: 'Choosing between 5 mm and 1/4 inch dot grid paper',
    paragraphs: [
      '5 mm dot grid paper is the international bullet journal standard used in Leuchtturm1917, Rhodia, and Hobonichi notebooks—giving 26 × 38 dots on A5 (with 10 mm margins) so monthly trackers, habit grids, and compact handwriting align cleanly without visual clutter.',
      'Prefer slightly taller writing lines or US Letter binder inserts? Switch Spacing to 1/4 inch (6.35 mm) for a roomier 4-dots-per-inch grid, or enable 2-Up A5 Cut-Sheet to print two A5 journal pages side by side on a single Landscape Letter/A4 sheet.',
    ],
  },
  'isometric-graph-paper': {
    title: 'How 30° isometric grids differ from perspective and square grids',
    paragraphs: [
      'Unlike 1-point or 2-point perspective grids where parallel edges converge toward a vanishing point, isometric graph paper divides the sheet into exact 30° / 90° / 150° equilateral triangles so all three axes (X, Y, and vertical Z) share an identical 1:1 physical unit scale.',
      'That equal scale makes isometric sheets ideal for mechanical assembly views, woodworking joinery, 3D volume cubes in geometry class, and isometric game-level blockouts—every triangle edge measures the exact chosen pitch with zero floating-point drift.',
    ],
  },
  'engineering-graph-paper': {
    title: 'Classic 5×5 engineering pad geometry (1/5 inch vs 1/4 inch)',
    paragraphs: [
      'Traditional green-tinted US engineering pads use 5 squares per inch (1/5 inch = 5.08 mm) with bold major lines every 5 squares and a clean framing border—making decimal subdivisions (0.2 in, 0.4 in, 0.6 in, 0.8 in, 1.0 in) far easier to read than 1/4-inch quad paper.',
      'Print with Soft Mint or Light Gray lines at 75% opacity to mimic faint back-printed engineering pad grids that disappear neatly on black-and-white scanners and homework uploads.',
    ],
  },
  'polar-graph-paper': {
    title: 'Plotting r = f(θ) curves in degrees and radians',
    paragraphs: [
      'Polar coordinate paper replaces rectangular X/Y squares with concentric radius circles and radial spokes spaced every 15° (π/12 radians), letting Precalculus, AP Calculus BC, and antenna-pattern students plot cardioids, limaçons, rose curves, and spirals directly from (r, θ) tables.',
      'Centered radial labels and crisp concentric rings keep origin intersections uncluttered even when plotting multi-petal rose curves or phased-array radiation lobes.',
    ],
  },
  'hexagonal-graph-paper': {
    title: 'Organic chemistry rings vs 1-inch tabletop hex crawls',
    paragraphs: [
      'Small 1/4-inch and 5 mm hexagons match the bond geometry of benzene rings, cyclohexane chairs, and biochemical structures—allowing chemistry students to sketch reaction mechanisms far faster than on square lined paper.',
      'Running a tabletop RPG overland campaign instead? Switch Spacing to 1 inch (25.4 mm) or open our Battle Map Poster Studio for numbered 0101 / 0102 hex crawl maps tiled across 2×2 or 3×3 sheets.',
    ],
  },
  'logarithmic-graph-paper': {
    title: 'When to use Semi-Log vs Log-Log graph paper',
    paragraphs: [
      'Semi-Log paper pairs a logarithmic vertical axis (3 decades: 1–10, 10–100, 100–1000) with a linear horizontal axis—turning exponential growth, radioactive decay, RC circuit discharge, and pH titration curves into straight lines whose slope gives the rate constant.',
      'Switch to the Log-Log (2 × 3 Cycles) variant when both variables span orders of magnitude, such as Bode magnitude plots, Reynolds-number friction charts, or power-law relationships y = a·x^k.',
    ],
  },
  'cornell-grid-notes': {
    title: 'Why STEM students combine Cornell Notes with a 5 mm grid',
    paragraphs: [
      'Standard ruled Cornell sheets break down during calculus, physics, and engineering lectures where equations, free-body diagrams, circuit schematics, and small coordinate plots sit right beside written definitions.',
      'This hybrid Cornell Grid layout keeps the classic left-hand Cue/Question column and bottom Summary box while filling the main Notes zone with a crisp 5 mm square grid—ready for 3-hole binder punching or duplex front-and-back mirroring.',
    ],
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
    const sizeLabel =
      sizeMm === 1
        ? '1 mm'
        : sizeMm === 10
          ? '1 cm'
          : sizeMm === 5
            ? '5 mm'
            : sizeMm === 5.08
              ? '1/5 in'
              : sizeMm === 12.7
                ? '1/2 in'
                : '1/4 in';
    const staticAssets = P0_STATIC_ASSETS[st.slug];
    const customH1 =
      st.slug === 'coordinate-plane'
        ? 'Free Printable Coordinate Plane & Graph Paper with X and Y Axis'
        : st.seoTitle.replace(/\s*\(PDF\)/i, ' (PDF)');

    fromStyles.push({
      slug: st.slug,
      tier,
      h1: customH1,
      lead: `${st.shortDesc}. Choose your paper size, spacing and color, then download a print-ready vector PDF.`,
      seoTitle: st.seoTitle.includes('| MMGrid') ? st.seoTitle : `${st.seoTitle} | MMGrid`,
      seoDescription: st.seoDescription,
      breadcrumb: st.name,
      config: {
        styleId: st.id,
        sizeMm,
        paper: st.defaultPaper ?? 'letter',
        orient: st.defaultOrient ?? 'p',
        color: st.defaultColor ?? '#93C5FD',
        major: st.id !== 'dot',
      },
      gridLabel: `${st.name} (${sizeLabel})`,
      variants: STYLE_VARIANTS[st.slug],
      spacingChoices: STYLE_SPACING[st.slug],
      staticPdfLetter: staticAssets?.letter,
      staticPdfA4: staticAssets?.a4,
      extraStaticPdfs: staticAssets?.extra,
      previewImage: staticAssets?.img,
      previewAlt: staticAssets?.alt,
      uses: st.uses,
      aboutTitle:
        STYLE_ABOUT[st.slug]?.title ??
        (st.slug === 'coordinate-plane'
          ? 'Coordinate planes with X & Y axis, numbers, or blank quadrants'
          : `What is ${st.name.toLowerCase()} paper used for?`),
      aboutParagraphs:
        STYLE_ABOUT[st.slug]?.paragraphs ??
        (st.slug === 'coordinate-plane'
          ? [
              'Download numbered 4-quadrant coordinate plane PDFs (with X and Y axis arrows and crisp integer labels), blank unnumbered axes, positive 1st-quadrant sheets, or 6-per-page classroom worksheets.',
              'At 1/4 inch (6.35 mm) spacing on 8.5 × 11 US Letter, bold 1-inch lines and axis numbers align every 4 squares so students can plot ordered pairs and linear equations accurately.',
            ]
          : [
              `${st.name} paper (${st.shortDesc.toLowerCase()}) is generated in exact physical vector units so every line weight, angle, and grid spacing prints accurately at 100% scale.`,
              'Switch between US Letter and A4, adjust spacing or color, or open the full generator to enable landscape layout, custom line weights, or a Name & Date header.',
            ]),
      faq: [
        ...st.faq,
        {
          q: 'Is this printable template free for classroom and commercial use?',
          a: 'Yes. All MMGrid blank templates are released under CC0 1.0 Public Domain — 100% free for personal, classroom, office, and commercial use with no watermark or attribution required.',
        },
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
