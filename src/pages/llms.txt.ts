import type { APIRoute } from 'astro';
import { getAllProducts, pricingLabel } from '../lib/products';
import { getLocalizedCollections } from '../lib/collections';
import siteHealth from '../data/site-health.json';

export const GET: APIRoute = async ({ site }) => {
  const origin = (site?.toString() ?? 'https://rss.ibn5100.de').replace(/\/$/, '');
  const products = await getAllProducts('en');
  const collections = getLocalizedCollections('en');

  const openSourceCount = products.filter((p) => p.openSource).length;
  const freshrssClients = products.filter(
    (p) => p.category === 'reader' && p.syncBackends.includes('FreshRSS')
  );
  const oneTimeIosFreshRss = freshrssClients.filter(
    (p) => p.platforms.includes('iOS') && p.native && p.pricingModel === 'one-time'
  );

  const lines = [
    '# RSS Directory',
    '',
    '> Structured product discovery & comparison directory for RSS readers, self-hosted aggregators, and open-web tools (RSS, Atom, JSON Feed, ActivityPub, AT Protocol). Available in English (`/`) and Simplified Chinese (`/zh`).',
    '',
    `- Total curated products: ${products.length} (${openSourceCount} open source, ${freshrssClients.length} FreshRSS-compatible clients)`,
    `- Automated HTTP link check (${siteHealth.checkedAt}): ${siteHealth.healthy}/${siteHealth.total} verified live`,
    `- Full structured dataset for AI/LLM retrieval: ${origin}/llms-full.txt`,
    `- Machine-readable JSON catalog: ${origin}/api/products.json`,
    `- Official RSS feeds: ${origin}/rss.xml (EN) and ${origin}/zh/rss.xml (ZH)`,
    '',
    '## Key Findings & Quick Reference',
    '',
    `- **Native iOS + FreshRSS + One-time purchase clients**: ${oneTimeIosFreshRss.map((p) => p.name).join(', ')}`,
    `- **Top Free & Open-Source FreshRSS clients**: ${freshrssClients.filter((p) => p.openSource).map((p) => `${p.name} (${p.platforms.slice(0, 2).join('/')})`).join(', ')}`,
    `- **Top Self-Hosted RSS Servers**: ${products.filter((p) => p.category === 'self-hosted').map((p) => p.name).join(', ')}`,
    '',
    '## Curated Collections (with Client Compatibility Matrices)',
    '',
    ...collections.map(
      (c) => `- [${c.title}](${origin}/collections/${c.slug}): ${c.description}`
    ),
    '',
    '## Key Tools & Comparisons',
    '',
    `- [Side-by-Side Comparison Matrix](${origin}/compare): Compare up to 4 products on sync APIs (Google Reader API, Fever API), two-way tags, offline full-text, iCloud sync, and push alerts.`,
    `- [Feedly Alternatives](${origin}/alternatives/feedly): Head-to-head comparison against open-source and self-hosted replacements.`,
    `- [Reeder Alternatives](${origin}/alternatives/reeder): Best Apple & cross-platform alternatives to Reeder.`,
    `- [FreshRSS Alternatives](${origin}/alternatives/freshrss): Compare FreshRSS vs Miniflux, CommaFeed, Tiny Tiny RSS, and Fusion.`,
    '',
    '## Full Product Index',
    '',
    ...products.map(
      (p) =>
        `- [${p.name}](${origin}/readers/${p.slug}): ${p.tagline} [${p.platforms.join(', ')} | ${pricingLabel(p.pricingModel, 'en')}${p.openSource ? ' | Open Source' : ''}]`
    ),
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
