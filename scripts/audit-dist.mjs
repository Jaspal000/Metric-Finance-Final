/**
 * Self-audit of the built site in dist/.
 * Checks per route: unique title/meta description, exactly one H1,
 * canonical under the deployment base, OG tags, JSON-LD on calculator
 * pages, howItWorks + FAQ + related-calculator links, placeholder text,
 * and base-prefixed asset paths. Run: node scripts/audit-dist.mjs
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const BASE = 'https://jaspal000.github.io/metric-finance';

// Collect route HTML files
const files = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) walk(p);
    else if (entry === 'index.html') files.push(p);
  }
};
walk(dist);
files.sort();

const titles = new Map();
const descriptions = new Map();
const problems = [];
const rows = [];

const stripTags = (s) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

for (const file of files) {
  const rel = file.replace(dist, '').replace(/\\/g, '/');
  const route = rel.replace(/\/index\.html$/, '') || '/';
  const html = readFileSync(file, 'utf8');
  const issues = [];

  const titleMatch = html.match(/<title>([^<]*)<\/title>/g) || [];
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
  if (titleMatch.length !== 1) issues.push(`${titleMatch.length} <title> tags`);
  if (!title) issues.push('empty title');
  if (titles.has(title)) issues.push(`duplicate title (also on ${titles.get(title)})`);
  titles.set(title, route);

  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  const descCount = (html.match(/<meta name="description"/g) || []).length;
  if (descCount !== 1) issues.push(`${descCount} meta descriptions`);
  if (!desc) issues.push('empty meta description');
  if (descriptions.has(desc)) issues.push(`duplicate meta description (also on ${descriptions.get(desc)})`);
  descriptions.set(desc, route);

  const h1s = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => stripTags(m[1]));
  if (h1s.length !== 1) issues.push(`${h1s.length} <h1> tags`);

  const canonical = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1] || '';
  if (!canonical.startsWith(BASE)) issues.push(`canonical not under base: ${canonical || '(missing)'}`);
  const expectedCanonical = route === '/' ? `${BASE}/` : `${BASE}${route}`;
  if (canonical !== expectedCanonical) issues.push(`canonical mismatch: ${canonical} != ${expectedCanonical}`);

  for (const og of ['og:title', 'og:description', 'og:url']) {
    if (!html.includes(`property="${og}"`)) issues.push(`missing ${og}`);
  }

  const isCalculator = /^\/(us|uk|ca|au)\/[^/]+$/.test(route);
  if (isCalculator) {
    if (!html.includes('application/ld+json')) issues.push('no JSON-LD');
    if (!html.includes('"WebApplication"')) issues.push('no WebApplication schema');
    if (!html.includes('"FAQPage"')) issues.push('no FAQPage schema');
    if (!html.includes('How the ')) issues.push('no howItWorks section');
    if (!html.includes('Related Calculators')) issues.push('no Related Calculators section');
    const relatedLinks = (html.match(/href="\/metric-finance\/(us|uk|ca|au)\/[a-z0-9-]+"/g) || []).length;
    if (relatedLinks < 3) issues.push(`only ${relatedLinks} internal calculator links`);
    // H1 must name the calculator
    if (h1s.length === 1 && h1s[0].length < 3) issues.push('H1 too short');
  }

  if (/ad space available|lorem ipsum/i.test(html)) issues.push('placeholder text found');
  if (route === '/' && !html.includes('src="/metric-finance/assets/')) issues.push('asset paths missing /metric-finance base');

  rows.push({ route, titleLen: title.length, descLen: desc.length, h1: h1s[0] || '', issues });
  if (issues.length) problems.push({ route, issues });
}

console.log(`Audited ${rows.length} prerendered routes\n`);
for (const r of rows) {
  console.log(`${r.issues.length ? 'FAIL' : 'OK  '} ${r.route}  title=${r.titleLen}ch desc=${r.descLen}ch h1="${r.h1.slice(0, 48)}"${r.issues.length ? ' :: ' + r.issues.join('; ') : ''}`);
}
console.log(`\nUnique titles: ${titles.size}/${rows.length}; unique descriptions: ${descriptions.size}/${rows.length}`);
console.log(problems.length ? `\n${problems.length} routes with issues` : '\nALL ROUTES PASS');
process.exit(problems.length ? 1 : 0);
