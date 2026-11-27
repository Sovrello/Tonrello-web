import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const routesPath = path.join(rootDir, 'src/core/routes.json');

const config = JSON.parse(fs.readFileSync(routesPath, 'utf8'));
const origin = (process.env.VITE_CANONICAL_ORIGIN || config.defaultOrigin || 'https://tonrello.pages.dev').replace(/\/+$/, '');

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

export function buildRouteHead(route, siteConfig, baseOrigin) {
  const canonical = `${baseOrigin}${route.path === '/' ? '/' : route.path}`;
  const ogImage = `${baseOrigin}/pwa-512x512.png`;

  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: `${siteConfig.brand} — ${route.h1}`,
        url: canonical,
        applicationCategory: 'HealthApplication',
        operatingSystem: 'Any (Modern Web Browser)',
        browserRequirements: 'Requires Web Audio API and AudioWorklet support',
        isAccessibleForFree: true,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        description: route.description,
      },
      {
        '@type': 'FAQPage',
        mainEntity: (route.faqs || []).map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.a,
          },
        })),
      },
    ],
  };

  return [
    `<title>${escapeHtml(route.title)}</title>`,
    `<meta name="description" content="${escapeHtml(route.description)}" />`,
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${escapeHtml(siteConfig.brand)}" />`,
    `<meta property="og:title" content="${escapeHtml(route.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(route.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta property="og:image" content="${escapeHtml(ogImage)}" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="twitter:title" content="${escapeHtml(route.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(route.description)}" />`,
    `<script type="application/ld+json">${escapeJsonLd(graph)}</script>`,
  ].join('\n    ');
}

export function buildRouteBodyShell(route, siteConfig) {
  const navLinks = siteConfig.routes
    .map((r) => `<a href="${escapeHtml(r.path)}">${escapeHtml(r.h1)}</a>`)
    .join(' · ');

  const faqHtml = (route.faqs || [])
    .map(
      (faq) =>
        `<details><summary><strong>${escapeHtml(faq.q)}</strong></summary><p>${escapeHtml(faq.a)}</p></details>`
    )
    .join('\n      ');

  return `<main id="seo-prerender" style="max-width:46rem;margin:2rem auto;padding:1.25rem;font-family:system-ui,-apple-system,sans-serif;line-height:1.6;">
      <p><small>${escapeHtml(siteConfig.brand)} · 100% On-Device Web Audio · Free Forever</small></p>
      <h1>${escapeHtml(route.h1)}</h1>
      <p>${escapeHtml(route.subtitle)}</p>
      <section aria-label="Quick summary">
        <h2>Summary</h2>
        <p>${escapeHtml(route.capsule)}</p>
        <p><strong>Replaces free:</strong> ${escapeHtml(route.replaces)}</p>
      </section>
      <section aria-label="Frequently asked questions">
        <h2>Frequently Asked Questions</h2>
        ${faqHtml}
      </section>
      <nav aria-label="Tonrello tools" style="margin-top:1.5rem;">
        <p>${navLinks}</p>
        <p>
          <a href="${escapeHtml(siteConfig.channels.soverello.url)}" rel="noopener noreferrer">Soverello Focus (YouTube)</a> ·
          <a href="${escapeHtml(siteConfig.channels.nelvello.url)}" rel="noopener noreferrer">Nelvello Sleep (YouTube)</a> ·
          <a href="${escapeHtml(siteConfig.docsUrl)}" rel="noopener noreferrer">Tonrello DSP &amp; Science Docs</a>
        </p>
      </nav>
    </main>`;
}

const isCliRun = Boolean(process.argv[1]) && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));

if (isCliRun) {
  const templatePath = path.join(distDir, 'index.html');
  if (!fs.existsSync(templatePath)) {
    throw new Error('dist/index.html not found. Run vite build first.');
  }

  const baseHtml = fs.readFileSync(templatePath, 'utf8');
  const today = new Date().toISOString().slice(0, 10);

  let generatedCount = 0;
  for (const route of config.routes) {
    if (route.path === '/') {
      continue;
    }

    const headBlock = buildRouteHead(route, config, origin);
    const bodyBlock = buildRouteBodyShell(route, config);

    let routeHtml = baseHtml.replace(
      /<!--TONRELLO_HEAD_START-->[\s\S]*?<!--TONRELLO_HEAD_END-->/,
      `<!--TONRELLO_HEAD_START-->\n    ${headBlock}\n    <!--TONRELLO_HEAD_END-->`
    );

    routeHtml = routeHtml.replace(
      /<!--TONRELLO_BODY_START-->[\s\S]*?<!--TONRELLO_BODY_END-->/,
      `<!--TONRELLO_BODY_START-->\n    ${bodyBlock}\n    <!--TONRELLO_BODY_END-->`
    );

    const relSlug = route.path.replace(/^\/+/, '');
    const outDir = path.join(distDir, relSlug);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), routeHtml, 'utf8');
    generatedCount += 1;
  }

  const sitemapEntries = config.routes
    .map((r) => {
      const loc = `${origin}${r.path === '/' ? '/' : r.path}`;
      return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${r.priority || '0.8'}</priority>\n  </url>`;
    })
    .join('\n');

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries}\n</urlset>\n`;
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');

  const robotsTxt = `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`;
  fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf8');

  const llmsLines = [
    `# ${config.brand}`,
    '',
    `> Free, zero-account, 100% on-device Web Audio sanctuary for 3rd-Order Ambisonics nature soundscapes, neural entrainment, speech masking, ADHD focus timing, HRV breathing, and 90-minute circadian sleep calculation.`,
    '',
    `- Web App: ${origin}/`,
    `- DSP & Science Docs: ${config.docsUrl}`,
    `- Soverello (Focus YouTube): ${config.channels.soverello.url}`,
    `- Nelvello (Sleep & NSDR YouTube): ${config.channels.nelvello.url}`,
    '',
    '## Tools & Routes',
    ...config.routes.map((r) => `- [${r.h1}](${origin}${r.path === '/' ? '/' : r.path}): ${r.capsule}`),
    '',
  ].join('\n');
  fs.writeFileSync(path.join(distDir, 'llms.txt'), llmsLines, 'utf8');

  console.log(`Tonrello SEO prerender complete: 1 root + ${generatedCount} static routes, sitemap.xml, robots.txt, llms.txt (${origin}).`);
}
