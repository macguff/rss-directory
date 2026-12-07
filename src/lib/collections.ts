import type { Product } from './products';
import type { Locale } from './i18n';

export interface CuratedCollection {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  seoDescription: string;
  badge: string;
  accent: string;
  zh: {
    title: string;
    shortTitle: string;
    description: string;
    seoDescription: string;
    badge: string;
  };
  filter: (p: Product) => boolean;
}

export interface LocalizedCollection {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  seoDescription: string;
  badge: string;
  accent: string;
  filter: (p: Product) => boolean;
}

export const CURATED_COLLECTIONS: CuratedCollection[] = [
  {
    slug: 'ios',
    title: 'Best RSS Readers for iOS',
    shortTitle: 'iOS Readers',
    description:
      'Native and cross-platform RSS readers for iPhone and iPad—from serene minimalists to power-user offline readers.',
    seoDescription:
      'Compare the best RSS readers for iOS and iPadOS by FreshRSS sync, pricing model, native performance, and open-source status.',
    badge: 'Platform',
    accent: '#2563EB',
    zh: {
      title: '精选 iOS RSS 阅读器',
      shortTitle: 'iOS 阅读器',
      description: '适用于 iPhone 与 iPad 的原生与跨平台 RSS 客户端，涵盖极简阅读、全文离线缓存与自托管同步。',
      seoDescription: '按 FreshRSS 同步、一次性买断、原生体验与开源状态对比最佳 iOS / iPadOS RSS 阅读器。',
      badge: '平台精选',
    },
    filter: (p) => p.platforms.includes('iOS'),
  },
  {
    slug: 'android',
    title: 'Best RSS Readers for Android',
    shortTitle: 'Android Readers',
    description:
      'Material You native clients and cross-platform apps built for fast, distraction-free reading on Android.',
    seoDescription:
      'Discover open-source and native Android RSS readers with FreshRSS, Miniflux, and Feedbin support.',
    badge: 'Platform',
    accent: '#10B981',
    zh: {
      title: '精选 Android RSS 阅读器',
      shortTitle: 'Android 阅读器',
      description: '采用 Material You 设计的高颜值原生开源客户端与跨平台应用，轻松同步自托管服务端。',
      seoDescription: '发现支持 FreshRSS、Miniflux 与 Feedbin 的开源原生 Android RSS 阅读器。',
      badge: '平台精选',
    },
    filter: (p) => p.platforms.includes('Android'),
  },
  {
    slug: 'self-hosted',
    title: 'Self-Hosted RSS Servers & Tools',
    shortTitle: 'Self-Hosted',
    description:
      'Own your subscriptions, reading history, and feed scraping pipelines on your own server or Raspberry Pi.',
    seoDescription:
      'Compare the best self-hosted RSS aggregators including FreshRSS, Miniflux, CommaFeed, Tiny Tiny RSS, and RSSHub.',
    badge: 'Self-Hosted',
    accent: '#0284C7',
    zh: {
      title: '自托管 RSS 服务端与工具',
      shortTitle: '自托管服务端',
      description: '把订阅源、阅读记录与网页抓取流水线完全掌握在自己的服务器、NAS 或树莓派上。',
      seoDescription: '横向对比 FreshRSS、Miniflux、CommaFeed、Tiny Tiny RSS 与 RSSHub 等主流自托管 RSS 项目。',
      badge: '自托管生态',
    },
    filter: (p) => p.platforms.includes('Self-hosted'),
  },
  {
    slug: 'open-source',
    title: 'Open Source RSS Ecosystem',
    shortTitle: 'Open Source',
    description:
      'Transparent, community-driven readers, self-hosted aggregators, and feed generators with public source code.',
    seoDescription:
      'Explore open-source RSS readers and tools with live GitHub stars, licenses, and release activity.',
    badge: 'Open Source',
    accent: '#16A34A',
    zh: {
      title: '开源 RSS 生态精选',
      shortTitle: '开源项目',
      description: '代码公开透明、由社区持续维护的开源阅读器、自托管聚合器与订阅源生成工具。',
      seoDescription: '按 GitHub Stars、开源协议与更新活跃度浏览精选开源 RSS 阅读器与工具。',
      badge: '开源生态',
    },
    filter: (p) => p.openSource,
  },
  {
    slug: 'freshrss-clients',
    title: 'Best Clients for FreshRSS',
    shortTitle: 'FreshRSS Clients',
    description:
      'Native iOS, macOS, Android, and desktop apps that sync seamlessly with your self-hosted FreshRSS server.',
    seoDescription:
      'Find the best FreshRSS clients across iOS, Android, macOS, and Windows—filter by native UI, one-time purchase, and open source.',
    badge: 'Sync Ecosystem',
    accent: '#0284C7',
    zh: {
      title: 'FreshRSS 客户端精选',
      shortTitle: 'FreshRSS 客户端',
      description: '精选支持 FreshRSS（Google Reader API / Fever API）无缝同步的 iOS、macOS、Android 与桌面原生客户端。',
      seoDescription: '按平台、原生界面、一次性买断与开源状态筛选最佳 FreshRSS 客户端。',
      badge: '同步生态',
    },
    filter: (p) => p.category === 'reader' && p.syncBackends.includes('FreshRSS'),
  },
  {
    slug: 'miniflux-clients',
    title: 'Best Clients for Miniflux',
    shortTitle: 'Miniflux Clients',
    description:
      'Fast, reliable RSS apps with first-class Miniflux, Fever API, or Google Reader API synchronization.',
    seoDescription:
      'Compare native mobile and desktop RSS clients compatible with Miniflux servers.',
    badge: 'Sync Ecosystem',
    accent: '#16A34A',
    zh: {
      title: 'Miniflux 客户端精选',
      shortTitle: 'Miniflux 客户端',
      description: '原生兼容 Miniflux、Fever API 或 Google Reader API 的轻量高速移动端与桌面阅读器。',
      seoDescription: '对比兼容 Miniflux 自托管服务端的原生 iOS、macOS 与 Android RSS 阅读器。',
      badge: '同步生态',
    },
    filter: (p) => p.category === 'reader' && p.syncBackends.includes('Miniflux'),
  },
  {
    slug: 'one-time-purchase',
    title: 'One-Time Purchase RSS Apps',
    shortTitle: 'One-Time Buy',
    description:
      'No recurring subscription fatigue—pay once or read free with high-craft native RSS applications.',
    seoDescription:
      'Discover RSS readers available as a one-time purchase without ongoing subscription fees.',
    badge: 'Pricing',
    accent: '#7C3AED',
    zh: {
      title: '一次性买断制 RSS 阅读器',
      shortTitle: '一次性买断',
      description: '拒绝持续订阅焦虑——一次付费即可长期使用的高品质原生 RSS 客户端。',
      seoDescription: '精选支持一次性买断（无需按月订阅）的原生 RSS 阅读器。',
      badge: '定价模式',
    },
    filter: (p) => p.pricingModel === 'one-time',
  },
  {
    slug: 'open-web',
    title: 'Open Web & Multi-Protocol Readers',
    shortTitle: 'Open Web',
    description:
      'Next-generation tools bridging RSS, Atom, JSON Feed, ActivityPub (Mastodon), AT Protocol (Bluesky), and newsletters.',
    seoDescription:
      'Explore open information ecosystem tools supporting RSS alongside ActivityPub, AT Protocol, and WebSub.',
    badge: 'Open Web',
    accent: '#F59E0B',
    zh: {
      title: '开放网络与多协议工具',
      shortTitle: '开放网络',
      description: '打通 RSS、Atom、JSON Feed、ActivityPub（Mastodon）、AT Protocol（Bluesky）与邮件通讯的新一代信息工具。',
      seoDescription: '探索同时支持 RSS、ActivityPub、AT Protocol 与 WebSub 的开放信息生态产品。',
      badge: '开放协议',
    },
    filter: (p) =>
      p.ecosystem === 'Open Web' ||
      p.protocols.includes('ActivityPub') ||
      p.protocols.includes('AT Protocol'),
  },
  {
    slug: 'feed-tools',
    title: 'Feed Generators, Discovery & Ecosystem Tools',
    shortTitle: 'Feed Tools',
    description:
      'Turn any website, social profile, or newsletter into RSS—plus browser feed-detection extensions and self-hosted automation pipelines.',
    seoDescription:
      'Discover RSS feed generators, newsletter-to-RSS bridges, browser discovery extensions (RSSHub Radar), and scraping pipelines.',
    badge: 'Utilities',
    accent: '#EA580C',
    zh: {
      title: '抓源生成、嗅探与生态工具',
      shortTitle: '抓源与工具',
      description: '把无源网页、社媒主页与 Newsletter 变成标准 RSS，涵盖浏览器嗅探扩展、CLI 抓源器与自动化洗源工具。',
      seoDescription: '精选 RSS 抓源生成器、Newsletter 转 RSS 工具、RSSHub Radar 嗅探扩展与自托管洗源流水线。',
      badge: '生态工具',
    },
    filter: (p) => p.category === 'tool',
  },
];

export function getLocalizedCollections(locale: Locale = 'en'): LocalizedCollection[] {
  return CURATED_COLLECTIONS.map((c) => {
    if (locale === 'zh') {
      return {
        slug: c.slug,
        title: c.zh.title,
        shortTitle: c.zh.shortTitle,
        description: c.zh.description,
        seoDescription: c.zh.seoDescription,
        badge: c.zh.badge,
        accent: c.accent,
        filter: c.filter,
      };
    }
    return {
      slug: c.slug,
      title: c.title,
      shortTitle: c.shortTitle,
      description: c.description,
      seoDescription: c.seoDescription,
      badge: c.badge,
      accent: c.accent,
      filter: c.filter,
    };
  });
}
