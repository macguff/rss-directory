import type { APIRoute } from 'astro';
import { getAllProducts, pricingLabel, categoryLabel } from '../lib/products';
import siteHealth from '../data/site-health.json';

export const GET: APIRoute = async ({ site }) => {
  const origin = (site?.toString() ?? 'https://rss.ibn5100.de').replace(/\/$/, '');
  const products = await getAllProducts('en');

  const header = [
    '# RSS Directory — Full Structured Knowledge Base (llms-full.txt)',
    '',
    `Source: ${origin}`,
    `Updated: ${siteHealth.checkedAt}`,
    `Total entries: ${products.length}`,
    '',
    '---',
    '',
  ];

  const entries = products.map((p) => {
    const c = p.compatibility;
    const compatLine = c
      ? [
          `Google Reader API: ${c.googleReaderApi ? 'Yes' : 'No'}`,
          `Fever API: ${c.feverApi ? 'Yes' : 'No'}`,
          `Two-way tags: ${c.twoWayTags ? 'Yes' : 'No'}`,
          `Offline full-text: ${c.offlineFullText ? 'Yes' : 'No'}`,
          `iCloud sync: ${c.iCloudSync ? 'Yes' : 'No'}`,
          `Push notifications: ${c.pushNotifications ? 'Yes' : 'No'}`,
        ].join(' | ')
      : 'N/A';

    return [
      `## ${p.name}`,
      `- Directory URL (EN): ${origin}/readers/${p.slug}`,
      `- Directory URL (ZH): ${origin}/zh/readers/${p.slug}`,
      `- Alternatives URL: ${origin}/alternatives/${p.slug}`,
      `- Official Website: ${p.website}`,
      ...(p.repo ? [`- GitHub Repo: https://github.com/${p.repo}${p.github ? ` (★ ${p.github.stars}, last commit ${p.github.lastCommit})` : ''}`] : []),
      `- Category: ${categoryLabel(p.category, 'en')}`,
      `- Platforms: ${p.platforms.join(', ')}`,
      `- Native App: ${p.native ? 'Yes' : 'No'}`,
      `- Pricing: ${pricingLabel(p.pricingModel, 'en')} — ${p.priceDetail}`,
      `- Open Source: ${p.openSource ? `Yes (${p.license ?? 'Open Source'})` : 'No (Proprietary)'}`,
      `- Protocols: ${p.protocols.join(', ')}`,
      `- Sync Backends: ${p.syncBackends.join(', ')}`,
      `- Sync & Reading Matrix: ${compatLine}`,
      ...(p.deployment
        ? [
            `- Self-Hosting Requirements (Full Stack): Min RAM ${p.deployment.minRam} | CPU ${p.deployment.minCpu} | Database: ${p.deployment.database} | Runtime: ${p.deployment.runtime} | Docker: ${p.deployment.docker ? 'Yes' : 'No'} | ARM64: ${p.deployment.arm64 ? 'Yes' : 'No'}${p.deployment.note ? ` — ${p.deployment.note}` : ''}`,
          ]
        : []),
      `- Summary: ${p.description}`,
      `- Strengths: ${p.highlights.join('; ')}`,
      ...(p.tradeoffs.length ? [`- Trade-offs: ${p.tradeoffs.join('; ')}`] : []),
      '',
    ].join('\n');
  });

  return new Response([...header, ...entries].join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
