# GridPaper — Free Printable Graph Paper Generator

Free online printable graph paper generator with **31 paper & table styles**, live SVG preview, and **true-to-scale vector PDF** export (`pdf-lib`), built with Next.js static export (`output: 'export'`) for Cloudflare Pages.

## Features

- **31 Styles Across 5 Categories**:
  - **Math & Science (8)**: Square Grid, Engineering, Coordinate Plane, 1st Quadrant, Multi Coordinate, Polar, Semi-Log, Log-Log
  - **Drawing & Design (7)**: Dot Grid, Isometric, Isometric Dot, Triangle, Hexagon, Diamond, Perspective
  - **Writing & Notes (7)**: Lined Paper, Cornell Notes, Handwriting, Tian Zi Ge (田字格), Mi Zi Ge (米字格), Calligraphy, Music Staff
  - **Crafts (4)**: Knitting (5:4), Cross Stitch, Pixel Art (8×8), Brick / Beading
  - **Planners & Tables (5)**: Accounting Ledger, Blank Table, Checklist, Monthly Calendar, Storyboard
- **True-to-Scale Vector PDF, PNG, SVG & Print**: Built in the browser using `pdf-lib` (`1 inch = 72 pt = 25.4 mm`) with zero server uploads.
- **38 Static SEO Landing Pages + Guides + Sitemap**: Pre-rendered to static HTML in `out/` for instant global CDN delivery.

## Local Development

```bash
npm install
npm run dev
```

## Build & Verify

```bash
npm run typecheck
npm run build
npm test
```

The static site is exported to `out/`.

## Deploy to Cloudflare Pages

### Option 1: Git Integration (Recommended)
1. Push this repository to GitHub.
2. In **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**, select the repository.
3. Set:
   - **Framework preset**: `Next.js (Static HTML Export)`
   - **Build command**: `npm run build`
   - **Build output directory**: `out`

### Option 2: Wrangler CLI
```bash
npm run build
npx wrangler pages deploy out --project-name=gridpaper
```
