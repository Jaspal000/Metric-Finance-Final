/**
 * SSR entry for build-time prerendering.
 * Built with `vite build --ssr src/entry-server.tsx` and driven by
 * scripts/prerender.mjs, which renders every route in prerender-routes.ts
 * to static HTML.
 */
import React from 'react';
import { renderToPipeableStream } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { Writable } from 'node:stream';
import { AppRoutes } from './App';

export { prerenderRoutes, SITE_URL } from './prerender-routes';
export type { PrerenderRoute } from './prerender-routes';

/** Render a route (path without the '/metric-finance' base) to full HTML. */
export function render(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    let html = '';
    const writable = new Writable({
      write(chunk, _encoding, callback) {
        html += chunk.toString();
        callback();
      },
    });
    writable.on('finish', () => resolve(html));
    writable.on('error', reject);

    const { pipe } = renderToPipeableStream(
      <React.StrictMode>
        <StaticRouter
          location={url === '/' ? '/metric-finance/' : `/metric-finance${url}`}
          basename="/metric-finance"
        >
          <AppRoutes />
        </StaticRouter>
      </React.StrictMode>,
      {
        // Wait for every Suspense boundary (lazy pages + lazy calculators)
        // so the prerendered HTML contains the real page content.
        onAllReady() {
          pipe(writable);
        },
        onShellError: reject,
        onError(error) {
          reject(error instanceof Error ? error : new Error(String(error)));
        },
      }
    );
  });
}
