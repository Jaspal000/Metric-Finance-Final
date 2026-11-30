/**
 * Build-time prerenderer.
 *
 * Renders every route from src/prerender-routes.ts (via the SSR bundle in
 * dist-server/) into dist/<route>/index.html using the client build's
 * dist/index.html as the shell template, injecting each route's own
 * title/meta/canonical/OG/JSON-LD head. Also writes sitemap.xml,
 * robots.txt and a 404.html SPA fallback for GitHub Pages.
 *
 * Run as part of `npm run build` (after both vite builds).
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

const { render, prerenderRoutes, SITE_URL } = await import(join(root, 'dist-server', 'entry-server.js'));

const template = readFileSync(join(dist, 'index.html'), 'utf8');

// Strip the shell's generic head tags; each route injects its own.
const shell = template
  .replace(/<title>[\s\S]*?<\/title>/, '')
  .replace(/<meta name="description"[^>]*>/, '')
  .replace(/<meta property="og:[^>]*>/g, '')
  .replace(/<meta name="twitter:[^>]*>/g, '')
  .replace(/<link rel="canonical"[^>]*>/, '');

if (!shell.includes('<div id="root"></div>')) {
  throw new Error('Template does not contain an empty <div id="root"></div> to hydrate into.');
}

let homeHtml = null;
for (const route of prerenderRoutes) {
  const appHtml = await render(route.path);
  if (!appHtml || appHtml.length < 200) {
    throw new Error(`Route ${route.path} rendered suspiciously little HTML (${appHtml?.length ?? 0} chars).`);
  }
  const page = shell
    .replace('</head>', `${route.headHtml}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);

  const outFile = route.path === '/' ? join(dist, 'index.html') : join(dist, route.path, 'index.html');
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, page);
  if (route.path === '/') homeHtml = page;
  console.log(`prerendered ${route.path} -> ${outFile.replace(dist, 'dist')} (${page.length} bytes)`);
}

// SPA fallback for non-prerendered routes (e.g. /blog/:slug) on GitHub Pages.
writeFileSync(join(dist, '404.html'), homeHtml);

// sitemap.xml
const today = new Date().toISOString().slice(0, 10);
const urls = prerenderRoutes
  .map((r) => `  <url>\n    <loc>${r.canonical}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`)
  .join('\n');
writeFileSync(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
);

// robots.txt
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

console.log(`\nPrerendered ${prerenderRoutes.length} routes; wrote sitemap.xml, robots.txt, 404.html`);
