/**
 * Pre-renders template thumbnails to static SVG files in public/thumbs/.
 *
 * Previously ~100 thumbnails were inlined into every page as raw SVG (plus the
 * full scene JSON in the RSC payload), which made the homepage ~2 MB of HTML
 * with ~18,000 DOM nodes. Serving them as cacheable <img> files keeps page HTML
 * small and fast for both users and Googlebot.
 *
 * Run with: npm run thumbs
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { STYLES, getAllPresetPages, buildGridScene, renderSceneToSvgDocument } = require('../.tmp-test/index.js');

const outDir = path.join(process.cwd(), 'public', 'thumbs');
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

let count = 0;
const write = (name, scene) => {
  writeFileSync(path.join(outDir, name), renderSceneToSvgDocument(scene));
  count += 1;
};

for (const st of STYLES) {
  const thumbSize = st.id === 'millimeter' ? 2 : Math.min(10, Math.max(5, st.defaultSizeMm ?? 6));
  const base = {
    styleId: st.id,
    sizeMm: thumbSize,
    paper: 'letter',
    orient: 'p',
    color: st.defaultColor ?? '#93C5FD',
    major: true,
    header: false,
    marginMm: 7,
  };
  write(`style-${st.id}-gallery.svg`, buildGridScene({ ...base, weight: 2.25 }));
  write(`style-${st.id}-library.svg`, buildGridScene({ ...base, weight: 1.8 }));
}

for (const rel of getAllPresetPages()) {
  const relSize = rel.config.styleId === 'millimeter' ? 2 : (rel.config.sizeMm ?? 6.35);
  write(
    `related-${rel.slug}.svg`,
    buildGridScene({
      styleId: rel.config.styleId ?? 'square',
      sizeMm: relSize,
      paper: rel.config.paper ?? 'letter',
      orient: 'p',
      color: rel.config.color ?? '#93C5FD',
      weight: 1.8,
      major: rel.config.major ?? true,
      header: false,
      marginMm: 8,
    }),
  );
}

console.log(`Wrote ${count} thumbnails to public/thumbs/`);
