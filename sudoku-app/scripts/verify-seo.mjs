import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve(process.cwd(), 'dist');

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const files = walkHtml(DIST);
if (files.length === 0) throw new Error('No HTML files found in dist/!');

const titles = new Map();
const descs = new Map();
let errors = 0;

for (const file of files) {
  const rel = '/' + path.relative(DIST, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf8');

  const titleMatch = html.match(/<title>([^<]+)<\/title>/);
  const descMatch = html.match(/<meta name="description" content="([^"]+)"/);
  const canonMatch = html.match(/<link rel="canonical" href="([^"]+)"/);
  const h1Count = (html.match(/<h1[\s>]/g) || []).length;
  const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);

  const title = titleMatch?.[1] || '';
  const desc = descMatch?.[1] || '';
  const canon = canonMatch?.[1] || '';

  if (!title) { console.error(`[ERR] Missing title: ${rel}`); errors++; }
  if (!desc) { console.error(`[ERR] Missing description: ${rel}`); errors++; }
  if (!canon) { console.error(`[ERR] Missing canonical: ${rel}`); errors++; }
  if (h1Count !== 1) { console.error(`[ERR] Expected 1 <h1>, got ${h1Count} in ${rel}`); errors++; }

  if (titles.has(title)) { console.error(`[ERR] Duplicate title "${title}" on ${rel} and ${titles.get(title)}`); errors++; }
  else titles.set(title, rel);

  if (descs.has(desc)) { console.error(`[ERR] Duplicate description on ${rel} and ${descs.get(desc)}`); errors++; }
  else descs.set(desc, rel);

  if (!ldMatch) {
    console.error(`[ERR] Missing JSON-LD on ${rel}`);
    errors++;
  } else {
    try {
      const parsed = JSON.parse(ldMatch[1]);
      if (!parsed['@graph'] || !Array.isArray(parsed['@graph'])) {
        console.error(`[ERR] Invalid JSON-LD @graph on ${rel}`);
        errors++;
      }
    } catch (e) {
      console.error(`[ERR] Unparseable JSON-LD on ${rel}: ${e.message}`);
      errors++;
    }
  }

  // Check visible text volume (strip script/style/tags)
  const textOnly = html
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const words = textOnly.split(' ').length;

  // Verify internal /sudoku/* href links resolve cleanly in dist/ (and catch any unprefixed root-relative internal paths!)
  const hrefRe = /href="(\/[^"#?]*)/g;
  let m;
  while ((m = hrefRe.exec(html)) !== null) {
    const rawTarget = m[1];
    if (rawTarget === '/sudoku') continue;
    if (!rawTarget.startsWith('/sudoku/')) {
      console.error(`[ERR] Unprefixed internal link "${rawTarget}" (expected /sudoku/...) found in ${rel}`);
      errors++;
      continue;
    }
    const target = rawTarget.slice('/sudoku'.length);
    const exactFile = path.join(DIST, target);
    const asHtml = path.join(DIST, `${target}.html`);
    const asIndex = path.join(DIST, target, 'index.html');
    if (!fs.existsSync(exactFile) && !fs.existsSync(asHtml) && !fs.existsSync(asIndex)) {
      console.error(`[ERR] Broken internal link "${rawTarget}" found in ${rel}`);
      errors++;
    }
  }

  console.log(`[OK] ${rel.padEnd(42)} | words=${String(words).padStart(4)} | title=${title.slice(0, 52)}`);
}

// Confirm sitemap
if (!fs.existsSync(path.join(DIST, 'sitemap-index.xml'))) { console.error('[ERR] Missing sitemap-index.xml'); errors++; }

if (errors > 0) {
  console.error(`\nSEO audit FAILED with ${errors} error(s).`);
  process.exit(1);
}
console.log(`\nSEO audit PASSED across all ${files.length} pages (0 broken links, 0 duplicate titles/descriptions, valid JSON-LD + sitemap).`);
