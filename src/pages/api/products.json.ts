import type { APIRoute } from 'astro';
import { getAllProducts } from '../../lib/products';
import siteHealth from '../../data/site-health.json';

export const GET: APIRoute = async ({ site }) => {
  const origin = (site?.toString() ?? 'https://rss.ibn5100.de').replace(/\/$/, '');
  const products = await getAllProducts('en');

  const payload = {
    source: origin,
    generatedAt: new Date().toISOString(),
    linkHealth: {
      checkedAt: siteHealth.checkedAt,
      total: siteHealth.total,
      healthy: siteHealth.healthy,
      passRate: siteHealth.passRate,
    },
    count: products.length,
    products: products.map((p) => ({
      slug: p.slug,
      name: p.name,
      url: `${origin}/readers/${p.slug}`,
      zhUrl: `${origin}/zh/readers/${p.slug}`,
      alternativesUrl: `${origin}/alternatives/${p.slug}`,
      website: p.website,
      repo: p.repo ?? null,
      category: p.category,
      tagline: p.tagline,
      taglineZh: p.i18n?.zh?.tagline ?? null,
      platforms: p.platforms,
      native: p.native,
      pricingModel: p.pricingModel,
      priceDetail: p.priceDetail,
      openSource: p.openSource,
      license: p.license ?? null,
      protocols: p.protocols,
      syncBackends: p.syncBackends,
      compatibility: p.compatibility ?? null,
      deployment: p.deployment ?? null,
      features: p.features,
      github: p.github ?? null,
      addedAt: p.addedAt,
    })),
  };

  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
