import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

export const PLATFORMS = [
  'iOS',
  'macOS',
  'iPadOS',
  'Android',
  'Web',
  'Windows',
  'Linux',
  'Self-hosted',
  'CLI',
] as const;

export const PRICING_MODELS = [
  'free',
  'freemium',
  'one-time',
  'subscription',
] as const;

export const PROTOCOLS = [
  'RSS',
  'Atom',
  'JSON Feed',
  'OPML',
  'ActivityPub',
  'AT Protocol',
  'WebSub',
  'Newsletter',
] as const;

export const SYNC_BACKENDS = [
  'FreshRSS',
  'Miniflux',
  'Feedbin',
  'Inoreader',
  'Feedly',
  'Tiny Tiny RSS',
  'Fever API',
  'Google Reader API',
  'iCloud',
  'Local',
  'BazQux',
  'NewsBlur',
  'Nextcloud News',
] as const;

export const CATEGORIES = [
  'reader',
  'self-hosted',
  'service',
  'tool',
] as const;

const compatibilitySchema = z.object({
  googleReaderApi: z.boolean().default(false),
  feverApi: z.boolean().default(false),
  twoWayTags: z.boolean().default(false),
  offlineFullText: z.boolean().default(false),
  iCloudSync: z.boolean().default(false),
  pushNotifications: z.boolean().default(false),
});

const deploymentSchema = z.object({
  minRam: z.string(),
  minRamZh: z.string().optional(),
  minCpu: z.string(),
  database: z.string(),
  databaseZh: z.string().optional(),
  runtime: z.string(),
  docker: z.boolean().default(true),
  arm64: z.boolean().default(true),
  note: z.string().optional(),
  noteZh: z.string().optional(),
});

const products = defineCollection({
  loader: glob({ pattern: ['**/*.json', '!**/_*.json'], base: './src/data/products' }),
  schema: z.object({
    name: z.string(),
    tagline: z.string(),
    description: z.string(),
    category: z.enum(CATEGORIES),
    website: z.string().url(),
    repo: z.string().optional(),
    platforms: z.array(z.enum(PLATFORMS)),
    native: z.boolean(),
    pricingModel: z.enum(PRICING_MODELS),
    priceDetail: z.string(),
    openSource: z.boolean(),
    license: z.string().optional(),
    protocols: z.array(z.enum(PROTOCOLS)),
    syncBackends: z.array(z.enum(SYNC_BACKENDS)),
    compatibility: compatibilitySchema.optional(),
    deployment: deploymentSchema.optional(),
    features: z.array(z.string()),
    highlights: z.array(z.string()),
    tradeoffs: z.array(z.string()).default([]),
    alternatives: z.array(z.string()),
    github: z
      .object({
        stars: z.number(),
        forks: z.number(),
        lastCommit: z.string(),
        latestRelease: z.string().optional(),
        weeklyTrend: z.number().optional(),
        activity: z.enum(['active', 'steady', 'maintenance']),
      })
      .optional(),
    releases: z
      .array(
        z.object({
          version: z.string(),
          date: z.string(),
          summary: z.string(),
        })
      )
      .default([]),
    accentColor: z.string(),
    icon: z.string(),
    screenshots: z.array(
      z.object({
        url: z.string(),
        caption: z.string(),
        captionZh: z.string().optional(),
        label: z.string().optional(),
        labelZh: z.string().optional(),
        theme: z.enum(['light', 'dark', 'mixed']).optional(),
        device: z.enum(['desktop', 'mobile', 'tablet']),
      })
    ),
    featured: z.boolean().default(false),
    ecosystem: z.enum(['RSS', 'Open Web']).default('RSS'),
    addedAt: z.string(),
    i18n: z
      .object({
        zh: z
          .object({
            tagline: z.string(),
            description: z.string(),
            priceDetail: z.string().optional(),
            highlights: z.array(z.string()).optional(),
            tradeoffs: z.array(z.string()).optional(),
          })
          .optional(),
      })
      .optional(),
  }),
});

export const collections = { products };
