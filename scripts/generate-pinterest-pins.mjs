import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { buildGridScene, renderSceneToSvgDocument } = require('../.tmp-test/index.js');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const root = process.cwd();
const outDir = path.join(root, 'marketing', 'pinterest');
const tmpHtmlDir = '/tmp/mmgrid-pins';

mkdirSync(outDir, { recursive: true });
mkdirSync(tmpHtmlDir, { recursive: true });

const PINS = [
  {
    file: 'pin-01-coordinate-plane-pack.png',
    url: 'https://mmgrid.com/coordinate-plane',
    badge: 'FREE 10-PAGE TEACHER PACK',
    title: 'Coordinate Plane',
    highlight: 'Graph Paper PDF',
    subtitle: 'X & Y Axis · −10 to 10 · Blank · 4-Up · 6-Up · Numbered',
    accent: '#2563EB',
    bgTop: '#EFF6FF',
    bgBot: '#DBEAFE',
    pills: ['True 100% Scale', 'US Letter & A4', 'No Watermark'],
    sceneConfig: {
      styleId: 'coord10',
      sizeMm: 9.2,
      paper: 'letter',
      orient: 'p',
      color: '#93C5FD',
      weight: 1.05,
      major: true,
      header: false,
      quadrantLabels: true,
    },
    pinTitle: 'Free Printable Coordinate Plane Graph Paper PDF (10-Page Teacher Pack)',
    board: 'Free Math Worksheets & Classroom Printables',
    alt: 'Free printable -10 to 10 coordinate plane graph paper with X and Y axis and Quadrant I-IV labels from mmgrid.com',
    desc: 'Download free printable coordinate plane graph paper with X and Y axis in one click! Includes a 10-page Teacher Pack PDF: numbered 4-quadrant, -10 to 10 plane, blank axes, 1st quadrant, 4-up, 6-up, and numbered rows & columns. Exact 100% vector scale with PrintScaling=None so squares never shrink.',
    tags: '#graphpaper #coordinateplane #mathworksheets #freeprintables #algebra #mathteacher',
  },
  {
    file: 'pin-02-quarter-inch-graph-paper.png',
    url: 'https://mmgrid.com/quarter-inch-graph-paper',
    badge: 'STANDARD 4×4 QUAD RULED',
    title: '1/4 Inch Graph Paper',
    highlight: 'Standard & Full Page',
    subtitle: 'Exact 6.35 mm Squares · 30×40 or Full-Page 33×43 · 1–50p PDF',
    accent: '#1D4ED8',
    bgTop: '#F8FAFC',
    bgBot: '#E2E8F0',
    pills: ['8.5 × 11 Letter', '3-Hole Punch Option', '50 mm Ruler Check'],
    sceneConfig: {
      styleId: 'square',
      sizeMm: 6.35,
      paper: 'letter',
      orient: 'p',
      color: '#93C5FD',
      weight: 1.0,
      major: true,
      header: false,
      calibration: true,
    },
    pinTitle: 'Free Printable 1/4 Inch Graph Paper PDF (8.5×11 Standard & Full Page)',
    board: 'Free Printable Graph & Grid Paper PDFs',
    alt: 'Free printable 1/4 inch 4x4 quad ruled graph paper on 8.5x11 US Letter with 1-inch bold lines and 50 mm scale check',
    desc: 'Need blank 1/4 inch printable graph paper? Download exact 4×4 quad-ruled 8.5×11 US Letter PDFs in standard (30×40 squares) or Full Page (33×43 squares), plus 3-hole binder margins and multi-page class sets up to 50 pages. 100% free, no sign-up, zero watermark.',
    tags: '#graphpaperprintable #gridpaper #quarterinch #homeschoolmath #freeprintablepdf #studytools',
  },
  {
    file: 'pin-03-a5-dot-grid-bujo.png',
    url: 'https://mmgrid.com/dot-grid-paper',
    badge: 'BULLET JOURNAL READY',
    title: '5mm Dot Grid Paper',
    highlight: 'A5, Letter & A4 PDF',
    subtitle: 'Low-Ink Gray Dots · Custom Spacing · Multi-Page Notebook Export',
    accent: '#475569',
    bgTop: '#F8FAFC',
    bgBot: '#F1F5F9',
    pills: ['A5 & US Letter', 'Low-Ink Gray', 'Up to 50 Pages'],
    sceneConfig: {
      styleId: 'dot',
      sizeMm: 5,
      paper: 'a5',
      orient: 'p',
      color: '#94A3B8',
      weight: 1.3,
      major: false,
      header: false,
    },
    pinTitle: 'Free Printable 5mm Dot Grid Paper PDF (A5 Bullet Journal, Letter & A4)',
    board: 'Bullet Journal Printables & Planners',
    alt: 'Minimalist 5 mm bullet journal dot grid printable PDF in A5 and US Letter size from mmgrid.com',
    desc: 'Print crisp, subtle 5 mm or 1/4 inch dot grid paper at home for bullet journaling, UI wireframes, hand lettering, and daily notes. Export A5, US Letter, or A4 vector PDFs with up to 50 pages in one file—100% free with low-ink gray dots and zero watermarks.',
    tags: '#dotgridpaper #bulletjournal #bujoprintables #a5planner #freeprintables #journaling',
  },
  {
    file: 'pin-04-isometric-3d-grid.png',
    url: 'https://mmgrid.com/isometric-graph-paper',
    badge: 'EXACT 30° / 90° / 150° ANGLES',
    title: 'Isometric 3D',
    highlight: 'Graph Paper PDF',
    subtitle: 'Equilateral Triangles · 1/4 in, 5 mm & 1 cm · Architecture & Design',
    accent: '#0F766E',
    bgTop: '#F0FDFA',
    bgBot: '#CCFBF1',
    pills: ['0.0001 mm Precision', 'Portrait & Landscape', 'PDF / PNG / SVG'],
    sceneConfig: {
      styleId: 'iso',
      sizeMm: 10,
      paper: 'letter',
      orient: 'p',
      color: '#5EEAD4',
      weight: 1.1,
      major: true,
      header: false,
    },
    pinTitle: 'Free Printable Isometric Graph Paper PDF (True 30° 3D Triangle Grid)',
    board: 'Drawing, Architecture & 3D Sketch Templates',
    alt: 'Printable isometric 3D triangle graph paper with exact 30, 90, and 150 degree axes from mmgrid.com',
    desc: 'Sketch 3D cubes, architecture, mechanical concepts, and isometric game worlds on mathematically exact 30°/90°/150° equilateral triangle grids. Customize 1/4 inch, 5 mm, or 1 cm spacing on US Letter, A4, or 11×17 Tabloid and export a crisp vector PDF for free.',
    tags: '#isometric #isometricdrawing #3dsketching #graphpaper #architecturestudent #designgrid',
  },
  {
    file: 'pin-05-dnd-1-inch-battle-map.png',
    url: 'https://mmgrid.com/one-inch-graph-paper',
    badge: '28MM MINIATURE READY',
    title: '1-Inch Grid Paper',
    highlight: 'D&D & Early Math',
    subtitle: 'Exact 25.4 mm Squares · US Letter (7×10) & 11×17 Tabloid PDF',
    accent: '#7C3AED',
    bgTop: '#F5F3FF',
    bgBot: '#EDE9FE',
    pills: ['Exact 1.00 in = 72 pt', 'Letter & 11×17', '100% Actual Size'],
    sceneConfig: {
      styleId: 'square',
      sizeMm: 25.4,
      paper: 'letter',
      orient: 'p',
      color: '#A99BF0',
      weight: 1.15,
      major: false,
      header: false,
    },
    pinTitle: 'Free Printable 1 Inch Graph Paper PDF (Exact 28mm D&D Battle Maps & Early Math)',
    board: 'D&D Battle Maps & Large Square Math Grids',
    alt: 'Free printable 1 inch large square graph paper PDF (25.4 mm exact scale) for 28mm RPG miniatures and kids math',
    desc: 'Every square measures an exact 1.00 inch (25.4 mm) when printed at 100% scale—perfect for 28mm D&D & Pathfinder battle maps, kindergarten counting tiles, and patchwork quilt layouts. Download free US Letter or large 11×17 Tabloid vector PDFs.',
    tags: '#1inchgraphpaper #dndmaps #tabletoprpg #battlemap #elementarymath #freeprintables',
  },
  {
    file: 'pin-06-31-day-habit-tracker.png',
    url: 'https://mmgrid.com/habit-tracker-template',
    badge: 'CLEAN PRINTABLE TABLE',
    title: '31-Day Monthly',
    highlight: 'Habit Tracker PDF',
    subtitle: 'Weekly Bold Dividers · Landscape & Portrait · Letter, A4 & A5',
    accent: '#059669',
    bgTop: '#ECFDF5',
    bgBot: '#D1FAE5',
    pills: ['31-Day Matrix', '7 Color Themes', '100% Free Vector'],
    sceneConfig: {
      styleId: 'habit',
      sizeMm: 6.35,
      paper: 'letter',
      orient: 'p',
      color: '#86C9A0',
      weight: 1.05,
      major: true,
      header: false,
    },
    pinTitle: 'Free Printable 31-Day Monthly Habit Tracker PDF (Minimalist Routine Table)',
    board: 'Free Printable Planners, Trackers & Schedules',
    alt: 'Minimalist printable 31-day monthly habit tracker grid table PDF with weekly dividers from mmgrid.com',
    desc: 'Stay consistent with a crisp, minimalist 31-day monthly habit tracker PDF. Features bold weekly dividers every 7 days, generous Habit/Goal rows, 7 calm color themes, and Letter/A4/A5 export. Free to download and print with zero sign-up.',
    tags: '#habittracker #freeprintableplanner #monthlytracker #productivity #bulletjournal #dailyhabits',
  },
];

let copyMd = `# MMGrid Pinterest Pin Pack (6 Ready-to-Post Vertical Pins · 1000×1500)\n\n`;
copyMd += `All PNG images are saved in \`marketing/pinterest/\`. Upload each PNG to Pinterest and paste the matching Title, Description, Alt Text, Board, and Destination URL below.\n\n`;

for (const pin of PINS) {
  const scene = buildGridScene(pin.sceneConfig);
  const svg = renderSceneToSvgDocument(scene, 680, Math.round((680 * scene.heightMm) / scene.widthMm));

  const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1000px;
    height: 1500px;
    overflow: hidden;
    font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    background: linear-gradient(180deg, ${pin.bgTop} 0%, ${pin.bgBot} 100%);
    color: #0F172A;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 58px 60px 48px;
    position: relative;
  }
  .badge {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    background: #FFFFFF;
    border: 2px solid rgba(15, 23, 42, 0.08);
    color: ${pin.accent};
    font-size: 23px;
    font-weight: 800;
    letter-spacing: 0.08em;
    padding: 12px 26px;
    border-radius: 999px;
    box-shadow: 0 8px 24px -10px rgba(15, 23, 42, 0.16);
  }
  h1 {
    margin-top: 28px;
    font-size: 74px;
    line-height: 1.06;
    font-weight: 900;
    letter-spacing: -0.035em;
    text-align: center;
    color: #0F172A;
  }
  h1 span {
    display: block;
    color: ${pin.accent};
    margin-top: 6px;
  }
  .sub {
    margin-top: 18px;
    font-size: 27px;
    line-height: 1.38;
    font-weight: 600;
    color: #475569;
    text-align: center;
    max-width: 860px;
  }
  .pills {
    margin-top: 24px;
    display: flex;
    gap: 14px;
    flex-wrap: wrap;
    justify-content: center;
  }
  .pill {
    background: rgba(255, 255, 255, 0.92);
    border: 1.5px solid rgba(15, 23, 42, 0.1);
    border-radius: 999px;
    padding: 9px 20px;
    font-size: 21px;
    font-weight: 700;
    color: #1E293B;
  }
  .sheet-wrap {
    margin-top: 36px;
    background: #FFFFFF;
    border-radius: 18px;
    padding: 12px;
    box-shadow: 0 28px 60px -18px rgba(15, 23, 42, 0.32), 0 0 0 1px rgba(15, 23, 42, 0.08);
    overflow: hidden;
    flex: 1;
    display: flex;
    align-items: flex-start;
    justify-content: center;
    width: 720px;
  }
  .sheet-wrap svg {
    width: 100%;
    height: auto;
    display: block;
    border-radius: 8px;
  }
  .footer {
    margin-top: 28px;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: #0F172A;
    color: #FFFFFF;
    padding: 20px 34px;
    border-radius: 18px;
    box-shadow: 0 12px 30px -12px rgba(15, 23, 42, 0.45);
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 14px;
    font-size: 32px;
    font-weight: 900;
    letter-spacing: -0.02em;
  }
  .logo {
    width: 42px;
    height: 42px;
    border-radius: 10px;
    background: ${pin.accent};
    display: grid;
    place-items: center;
  }
  .cta {
    font-size: 24px;
    font-weight: 700;
    color: #93C5FD;
  }
</style>
</head>
<body>
  <div class="badge">${pin.badge}</div>
  <h1>${pin.title}<span>${pin.highlight}</span></h1>
  <p class="sub">${pin.subtitle}</p>
  <div class="pills">${pin.pills.map((p) => `<span class="pill">✓ ${p}</span>`).join('')}</div>
  <div class="sheet-wrap">${svg}</div>
  <div class="footer">
    <div class="brand">
      <span class="logo">
        <svg width="24" height="24" viewBox="0 0 16 16" fill="none" stroke="#fff" stroke-width="1.7">
          <path d="M1 5.5h14M1 10.5h14M5.5 1v14M10.5 1v14" />
        </svg>
      </span>
      mmgrid.com
    </div>
    <div class="cta">Free Vector PDF · No Sign-Up →</div>
  </div>
</body>
</html>`;

  const htmlPath = path.join(tmpHtmlDir, pin.file.replace('.png', '.html'));
  const pngPath = path.join(outDir, pin.file);
  writeFileSync(htmlPath, html);
  execFileSync(CHROME, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--window-size=1000,1500',
    `--screenshot=${pngPath}`,
    `file://${htmlPath}`,
  ]);

  copyMd += `## ${pin.file}\n`;
  copyMd += `- **Image**: \`marketing/pinterest/${pin.file}\`\n`;
  copyMd += `- **Destination URL**: ${pin.url}\n`;
  copyMd += `- **Board**: ${pin.board}\n`;
  copyMd += `- **Pin Title**: ${pin.pinTitle}\n`;
  copyMd += `- **Description**: ${pin.desc} ${pin.tags}\n`;
  copyMd += `- **Alt Text**: ${pin.alt}\n\n`;
}

writeFileSync(path.join(outDir, 'pin-copy.md'), copyMd);
rmSync(tmpHtmlDir, { recursive: true, force: true });
console.log(`Rendered ${PINS.length} Pinterest 1000x1500 PNGs and pin-copy.md in ${outDir}`);
