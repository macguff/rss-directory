import type { Product } from './products';
import { localePath, type Locale } from './i18n';
import { absoluteAssetUrl } from './media';

export function buildWebsiteJsonLd(origin: string, locale: Locale) {
  const base = origin.replace(/\/$/, '');
  const home = `${base}${localePath('/', locale)}`;
  const search = `${base}${localePath('/search', locale)}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'RSS Directory',
    url: home,
    inLanguage: locale === 'zh' ? 'zh-CN' : 'en-US',
    description:
      locale === 'zh'
        ? '面向 RSS 阅读器、自托管服务端与开放协议工具的结构化产品发现与对比平台。'
        : 'Structured product discovery and comparison directory for RSS readers, self-hosted aggregators, and open-web tools.',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${search}?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; url: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildSoftwareApplicationJsonLd(
  product: Product,
  origin: string,
  locale: Locale
) {
  const base = origin.replace(/\/$/, '');
  const pageUrl = `${base}${localePath(`/readers/${product.slug}`, locale)}`;
  const preview = product.screenshots[0]?.url
    ? absoluteAssetUrl(product.screenshots[0].url, base)
    : undefined;

  const isFree = product.pricingModel === 'free' || product.pricingModel === 'freemium';
  const priceMatch = product.priceDetail.match(/\$(\d+(?:\.\d+)?)/);

  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: product.name,
    description: product.description,
    url: pageUrl,
    sameAs: [
      product.website,
      ...(product.repo ? [`https://github.com/${product.repo}`] : []),
    ],
    applicationCategory:
      product.category === 'self-hosted'
        ? 'ServerApplication'
        : product.category === 'tool'
          ? 'UtilitiesApplication'
          : 'NewsApplication',
    operatingSystem: product.platforms.join(', '),
    isAccessibleForFree: isFree,
    ...(preview ? { image: preview } : {}),
    ...(product.github?.latestRelease ? { softwareVersion: product.github.latestRelease } : {}),
    ...(product.license ? { license: product.license } : {}),
    featureList: [
      ...product.features,
      ...(product.compatibility?.googleReaderApi ? ['Google Reader API'] : []),
      ...(product.compatibility?.feverApi ? ['Fever API'] : []),
      ...(product.compatibility?.twoWayTags ? ['Two-way tag sync'] : []),
      ...(product.compatibility?.offlineFullText ? ['Offline full-text reading'] : []),
    ],
    offers: {
      '@type': 'Offer',
      price: product.pricingModel === 'free' ? '0' : priceMatch ? priceMatch[1] : '0',
      priceCurrency: 'USD',
      description: product.priceDetail,
      availability: 'https://schema.org/InStock',
    },
  };
}

export function buildItemListJsonLd(
  name: string,
  products: Product[],
  origin: string,
  locale: Locale
) {
  const base = origin.replace(/\/$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    numberOfItems: products.length,
    itemListElement: products.slice(0, 20).map((p, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: p.name,
      url: `${base}${localePath(`/readers/${p.slug}`, locale)}`,
    })),
  };
}

export function buildFaqJsonLd(faqs: Array<{ question: string; answer: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}
