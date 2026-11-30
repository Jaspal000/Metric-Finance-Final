/**
 * Build-time prerender route table.
 *
 * Single source of truth for every public route that ships as static HTML:
 * its canonical URL, <title>, meta description, Open Graph tags and JSON-LD.
 * The values mirror the SEO props each page passes to the <SEO> component,
 * with canonicals rooted at the GitHub Pages deployment base.
 */
import { calculators, regions } from './data/regions';
import { blogPosts } from './data/blog';
import type { Region } from './types';
import {
  SITE_URL,
  generateMetaTags,
  generateBreadcrumbSchema,
  generateCalculatorSchema,
  generateOrganizationSchema,
} from './utils/seo';
import type { SEOData } from './types';

export interface PrerenderRoute {
  /** Route path without the deployment base, e.g. '/us/dividend-calculator' */
  path: string;
  /** Absolute canonical URL */
  canonical: string;
  /** Fully built <head> tags for this route */
  headHtml: string;
}

const schemaScript = (schema: object): string =>
  `<script type="application/ld+json">${JSON.stringify(schema)}</script>`;

function buildRoute(path: string, seo: SEOData, schemas: object[] = []): PrerenderRoute {
  return {
    path,
    canonical: seo.canonical,
    headHtml: [generateMetaTags(seo), ...schemas.map(schemaScript)].join('\n'),
  };
}

function pageSEO(path: string, title: string, description: string): SEOData {
  return {
    title,
    description,
    canonical: path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`,
    ogType: 'website',
    twitterCard: 'summary_large_image',
  };
}

const routes: PrerenderRoute[] = [];

// Home
routes.push(
  buildRoute(
    '/',
    pageSEO(
      '/',
      'Metric Finance | Free Financial Calculators for Smarter Decisions',
      'Plan mortgages, taxes, retirement, and investments with accurate, instant financial calculators. 100% free, no signup required. Available for US, UK, Canada, and Australia.'
    ),
    [generateOrganizationSchema()]
  )
);

// Region index pages
for (const regionCode of Object.keys(regions) as Region[]) {
  const regionConfig = regions[regionCode];
  routes.push(
    buildRoute(
      `/${regionCode}`,
      pageSEO(
        `/${regionCode}`,
        `Financial Calculators for ${regionConfig.name} | Metric Finance`,
        `Free financial calculators for ${regionConfig.name}. Calculate mortgages, taxes, retirement, and more with accurate, instant tools.`
      ),
      [
        generateBreadcrumbSchema([
          { name: 'Home', url: `${SITE_URL}/` },
          { name: regionConfig.name, url: `${SITE_URL}/${regionCode}` },
        ]),
      ]
    )
  );
}

// Calculator pages (driven by the registry — every registered calculator)
for (const calc of calculators) {
  const path = `/${calc.region}/${calc.slug}`;
  const canonical = `${SITE_URL}${path}`;
  routes.push(
    buildRoute(
      path,
      {
        title: calc.metaTitle,
        description: calc.metaDescription,
        canonical,
        ogType: 'website',
        twitterCard: 'summary_large_image',
      },
      [
        generateBreadcrumbSchema([
          { name: 'Home', url: `${SITE_URL}/` },
          { name: calc.region.toUpperCase(), url: `${SITE_URL}/${calc.region}` },
          { name: calc.name, url: canonical },
        ]),
        generateCalculatorSchema(calc.name, calc.metaDescription, canonical),
      ]
    )
  );
}

// Blog index
routes.push(
  buildRoute(
    '/blog',
    pageSEO(
      '/blog',
      'Financial Insights & Guides | Metric Finance Blog',
      'Expert articles on mortgages, retirement planning, taxes, and personal finance. Make smarter financial decisions with Metric Finance.'
    ),
    [
      generateBreadcrumbSchema([
        { name: 'Home', url: `${SITE_URL}/` },
        { name: 'Blog', url: `${SITE_URL}/blog` },
      ]),
    ]
  )
);

// Individual blog posts — prerendered with the same SEO + Article schema
// the BlogPost page sets client-side, so crawlers get full static HTML.
for (const post of blogPosts) {
  const path = `/blog/${post.slug}`;
  const canonical = `${SITE_URL}${path}`;
  routes.push(
    buildRoute(
      path,
      {
        title: `${post.title} | Metric Finance Blog`,
        description: post.excerpt,
        canonical,
        ogType: 'article',
        twitterCard: 'summary_large_image',
      },
      [
        generateBreadcrumbSchema([
          { name: 'Home', url: `${SITE_URL}/` },
          { name: 'Blog', url: `${SITE_URL}/blog` },
          { name: post.title, url: canonical },
        ]),
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: post.title,
          description: post.excerpt,
          author: { '@type': 'Organization', name: post.author },
          datePublished: post.publishedAt,
          dateModified: post.publishedAt,
          publisher: {
            '@type': 'Organization',
            name: 'Metric Finance',
            logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.png` },
          },
        },
      ]
    )
  );
}

// Static pages
routes.push(
  buildRoute(
    '/about',
    pageSEO(
      '/about',
      'About Metric Finance | Our Mission & Values',
      "Learn about Metric Finance's mission to provide precision-driven financial decision tools. Discover our story, values, and commitment to accuracy."
    )
  ),
  buildRoute(
    '/contact',
    pageSEO(
      '/contact',
      'Contact Us | Metric Finance',
      "Get in touch with the Metric Finance team. We're here to help with questions, feedback, and partnership inquiries."
    )
  ),
  buildRoute(
    '/privacy',
    pageSEO(
      '/privacy',
      'Privacy Policy | Metric Finance',
      'Metric Finance is committed to protecting your privacy. Learn how we handle your data.'
    )
  ),
  buildRoute(
    '/terms',
    pageSEO(
      '/terms',
      'Terms of Use | Metric Finance',
      'Read the Terms of Use for Metric Finance. By using our website, you agree to these terms.'
    )
  ),
  buildRoute(
    '/disclaimer',
    pageSEO(
      '/disclaimer',
      'Financial Disclaimer | Metric Finance',
      'Important disclaimers regarding the use of Metric Finance calculators and information.'
    )
  )
);

export const prerenderRoutes: PrerenderRoute[] = routes;
export { SITE_URL };
