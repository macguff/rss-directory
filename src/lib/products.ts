import { getCollection, type CollectionEntry } from 'astro:content';
import { UI, type Locale } from './i18n';
import { mediaUrl } from './media';

export type ProductEntry = CollectionEntry<'products'>;
export type ProductData = ProductEntry['data'];

export interface Product extends ProductData {
  slug: string;
}

export async function getAllProducts(locale: Locale = 'en'): Promise<Product[]> {
  const entries = await getCollection('products');
  return entries
    .map((entry) => localizeProduct({ slug: entry.id, ...entry.data }, locale))
    .sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      const starsDiff = (b.github?.stars ?? 0) - (a.github?.stars ?? 0);
      if (starsDiff !== 0) return starsDiff;
      return a.name.localeCompare(b.name);
    });
}

export function localizeProduct(product: Product, locale: Locale): Product {
  const withMedia: Product = {
    ...product,
    icon: mediaUrl(product.icon),
    screenshots: product.screenshots.map((s) => ({
      ...s,
      url: mediaUrl(s.url),
    })),
  };
  if (locale === 'en') return withMedia;
  const tr = product.i18n?.zh;
  const localizedDeployment = withMedia.deployment
    ? {
        ...withMedia.deployment,
        minRam: withMedia.deployment.minRamZh ?? withMedia.deployment.minRam,
        database: withMedia.deployment.databaseZh ?? withMedia.deployment.database,
        note: withMedia.deployment.noteZh ?? withMedia.deployment.note,
      }
    : undefined;
  if (!tr) {
    return {
      ...withMedia,
      deployment: localizedDeployment,
    };
  }
  return {
    ...withMedia,
    tagline: tr.tagline ?? withMedia.tagline,
    description: tr.description ?? withMedia.description,
    priceDetail: tr.priceDetail ?? withMedia.priceDetail,
    highlights: tr.highlights ?? withMedia.highlights,
    tradeoffs: tr.tradeoffs ?? withMedia.tradeoffs,
    deployment: localizedDeployment,
  };
}

export function formatStars(count?: number): string {
  if (!count) return '—';
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}k`;
  }
  return String(count);
}

export function pricingLabel(model: Product['pricingModel'], locale: Locale = 'en'): string {
  return UI[locale].pricing[model];
}

export function categoryLabel(category: Product['category'], locale: Locale = 'en'): string {
  return UI[locale].category[category];
}

export function activityLabel(
  activity: NonNullable<Product['github']>['activity'],
  locale: Locale = 'en'
): string {
  return UI[locale].activity[activity];
}

export function getAlternativesFor(product: Product, all: Product[]): Product[] {
  const map = new Map(all.map((p) => [p.slug, p]));
  const explicit = product.alternatives
    .map((slug) => map.get(slug))
    .filter((p): p is Product => Boolean(p && p.slug !== product.slug));

  if (explicit.length >= 3) return explicit;

  const fallback = all.filter(
    (p) =>
      p.slug !== product.slug &&
      !explicit.some((e) => e.slug === p.slug) &&
      (p.category === product.category ||
        p.platforms.some((pl) => product.platforms.includes(pl)))
  );

  return [...explicit, ...fallback].slice(0, 6);
}

export function getCompatibleClients(server: Product, all: Product[]): Product[] {
  const backendName = server.name;
  return all.filter(
    (p) =>
      p.slug !== server.slug &&
      p.category === 'reader' &&
      (p.syncBackends.includes(backendName as any) ||
        (server.syncBackends.includes('Fever API') && p.syncBackends.includes('Fever API')) ||
        (server.syncBackends.includes('Google Reader API') &&
          p.syncBackends.includes('Google Reader API')))
  );
}
