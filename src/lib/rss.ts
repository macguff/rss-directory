import { getAllProducts, pricingLabel, categoryLabel } from './products';
import { localePath, type Locale } from './i18n';

function escapeXml(str: string): string {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export async function buildRssFeed(locale: Locale, siteOrigin: string): Promise<string> {
  const products = await getAllProducts(locale);
  const sorted = [...products]
    .sort((a, b) => b.addedAt.localeCompare(a.addedAt))
    .slice(0, 30);

  const origin = siteOrigin.replace(/\/$/, '');
  const feedUrl = `${origin}${locale === 'zh' ? '/zh/rss.xml' : '/rss.xml'}`;
  const homeUrl = `${origin}${localePath('/', locale)}`;

  const title =
    locale === 'zh'
      ? 'RSS Directory — 近期收录与生态动态'
      : 'RSS Directory — New Readers, Servers & Open-Web Tools';
  const description =
    locale === 'zh'
      ? '独立维护的 RSS 阅读器、自托管服务端与开放协议工具目录，持续追踪最新收录与同步兼容性。'
      : 'Curated directory of RSS readers, self-hosted aggregators, and open-web tools with structured sync compatibility specs.';

  const lastBuildDate = new Date().toUTCString();

  const itemsXml = sorted
    .map((p) => {
      const link = `${origin}${localePath(`/readers/${p.slug}`, locale)}`;
      const pubDate = new Date(`${p.addedAt}T08:00:00Z`).toUTCString();
      const compatBits = [
        p.compatibility?.googleReaderApi ? 'Google Reader API' : null,
        p.compatibility?.feverApi ? 'Fever API' : null,
        p.compatibility?.twoWayTags ? (locale === 'zh' ? '双向标签' : 'Two-way tags') : null,
        p.compatibility?.offlineFullText ? (locale === 'zh' ? '离线全文' : 'Offline full-text') : null,
      ]
        .filter(Boolean)
        .join(' · ');

      const summary = [
        p.tagline,
        `${locale === 'zh' ? '平台' : 'Platforms'}: ${p.platforms.join(', ')}`,
        `${locale === 'zh' ? '定价' : 'Pricing'}: ${pricingLabel(p.pricingModel, locale)} (${p.priceDetail})`,
        compatBits ? `${locale === 'zh' ? '同步与能力' : 'Capabilities'}: ${compatBits}` : null,
      ]
        .filter(Boolean)
        .join(' | ');

      return `    <item>
      <title>${escapeXml(`${p.name} — ${p.tagline}`)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <category>${escapeXml(categoryLabel(p.category, locale))}</category>
      <description>${escapeXml(summary)}</description>
    </item>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${escapeXml(homeUrl)}</link>
    <description>${escapeXml(description)}</description>
    <language>${locale === 'zh' ? 'zh-cn' : 'en-us'}</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>
`;
}
