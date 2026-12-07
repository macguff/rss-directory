# RSS Directory

An editorial, App Store-inspired product discovery & decision platform for the **RSS & Open Information Ecosystem** (RSS, Atom, JSON Feed, ActivityPub, AT Protocol).

Built with **Astro 5**, **Tailwind CSS 4**, **Astro Content Collections (Zod-validated JSON)**, **@astrojs/sitemap**, and **Pagefind** bilingual full-text search—ready for zero-database deployment on **Cloudflare Pages** + **Cloudflare R2**.

## Key Features

- **54 Curated Bilingual Products (EN + ZH)**: Covers iOS/macOS native clients, Android open-source apps, Linux/Windows/terminal readers, self-hosted aggregators, hosted services, and open-web utilities (240 static pages total with `hreflang` SEO).
- **Deep Sync Protocol & Client Compatibility Matrix**: Tracks `Google Reader API`, `Fever API`, `Two-way tags`, `Offline full-text`, `iCloud sync`, and `Push alerts` across homepage filters, detail pages, side-by-side `/compare`, and dedicated matrix tables on `/collections/freshrss-clients`, `/collections/miniflux-clients`, `/collections/ios`, `/collections/android`, and `/collections/one-time-purchase`.
- **Complete SEO & GEO (AI Search Optimization)**:
  - Bilingual `sitemap-index.xml` (`@astrojs/sitemap`) & AI-crawler-friendly `robots.txt`.
  - Schema.org JSON-LD (`WebSite`, `SoftwareApplication`, `ItemList`, `BreadcrumbList`, `FAQPage`) + full Open Graph / Twitter Cards.
  - Machine-readable GEO endpoints: `/llms.txt`, `/llms-full.txt`, and `/api/products.json`, plus data-backed Quick Answer / FAQ blocks on collection and alternative pages.
  - Official RSS 2.0 feeds: `/rss.xml` (EN) and `/zh/rss.xml` (ZH) with `<link rel="alternate">` autodiscovery.
- **Privacy-First Analytics & Event Tracking**: Optional zero-cookie **Cloudflare Web Analytics** (`PUBLIC_CF_ANALYTICS_TOKEN`) and **Umami** (`PUBLIC_UMAMI_WEBSITE_ID`) capturing filter queries, smart presets, compared app combos, and outbound clicks.
- **Automated Ops**: Weekly GitHub Actions runs `npm run sync:github` + `npm run check:links` (updating `src/data/site-health.json`) and verifies production builds. Community Issue forms are included under `.github/ISSUE_TEMPLATE/`.

## Commands

```bash
npm install
npm run dev                  # Local dev server
npm run build                # Build 240 static pages, sitemap, RSS, llms.txt & Pagefind indexes
npm run preview              # Preview built dist/ locally
npm run sync:github          # Sync live GitHub stars, releases & activity
npm run check:links          # Verify HTTP health of all product websites -> src/data/site-health.json
npm run sync:r2 -- --dry-run # Preview uploading public/icons & public/previews to Cloudflare R2
```

## Deploying to Cloudflare Pages + R2

1. Copy `.env.example` values into your **Cloudflare Pages** environment variables:
   - `PUBLIC_MEDIA_BASE_URL` (optional): your R2 public custom domain (e.g. `https://cdn.ibn5100.de`) after running `R2_BUCKET=rss-directory-media npm run sync:r2`.
   - `PUBLIC_CF_ANALYTICS_TOKEN` (optional): Cloudflare Web Analytics token.
   - `PUBLIC_UMAMI_WEBSITE_ID` & `PUBLIC_UMAMI_SCRIPT_URL` (optional): Umami tracking for custom filter/compare/outbound events.
2. Configure Cloudflare Pages build settings:
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Node version**: `22`

## Adding Your Own FreshRSS Client (or Any New Product)

1. Rename `src/data/products/_your-freshrss-client.example.json` (remove the leading underscore `_`) and fill in your real app details, icon, and screenshots.
2. Run `npm run build` — Astro automatically generates `/readers/<slug>`, `/zh/readers/<slug>`, `/alternatives/<slug>`, updates matching `/collections/*` and the **FreshRSS Client Compatibility Matrix**, refreshes `/rss.xml`, `/llms.txt`, `/api/products.json`, `sitemap-index.xml`, and indexes both languages in Pagefind.
