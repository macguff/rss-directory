#!/usr/bin/env node
/**
 * Downloads real official icons and UI screenshots for all 18 RSS products,
 * processes them into crisp 128x128 .webp icons and 1200x750 (16:10) .webp previews,
 * and updates src/data/products/*.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const productsDir = path.join(root, 'src/data/products');
const iconsDir = path.join(root, 'public/icons');
const previewsDir = path.join(root, 'public/previews');

fs.mkdirSync(iconsDir, { recursive: true });
fs.mkdirSync(previewsDir, { recursive: true });

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  Accept: 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
};

const CANVAS_W = 1200;
const CANVAS_H = 750;
const LIGHT_BG = { r: 234, g: 239, b: 237, alpha: 1 }; // #EAEFED editorial paper backdrop

// Upgrade Apple mzstatic thumbnail sizes to crisp high-res originals
function hiResApple(url, size = '1280x0w') {
  return url.replace(/\/\d+x\d+bb\.(jpg|png)$/, `/${size}.$1`);
}

// Verified official asset manifest for all 18 products
const MANIFEST = {
  reeder: {
    icon: [
      'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/32/cd/16/32cd162d-86f5-65e3-f803-4442bf958886/AppIcon-macOS-0-0-85-220-0-5-0-2x.png/512x512bb.png',
      'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/f1/d3/43/f1d3437b-1e5a-9965-849c-f057c94962af/AppIcon-0-0-1x_U007epad-0-1-85-220.png/512x512bb.jpg',
    ],
    mode: 'landscape',
    previews: [
      hiResApple('https://is1-ssl.mzstatic.com/image/thumb/PurpleSource122/v4/1b/73/97/1b739775-4ccc-579d-1f24-1ff043f053d0/5fc1aa73-1024-4b63-9891-091b4e4a2872_full-light.png/800x500bb.jpg', '1400x0w'),
      'https://reederapp.com/reboot/screen.png',
    ],
  },
  netnewswire: {
    icon: [
      'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/01/1c/50/011c5092-0384-3a0b-9e0c-5ea829dcd7bc/AppIcon-0-0-1x_U007epad-0-0-0-1-0-0-sRGB-85-220.png/512x512bb.jpg',
    ],
    mode: 'auto',
    previews: [
      'https://assets.feedbin.com/assets-site/images/apps/netnewswire-mac.png',
      hiResApple('https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/f9/2d/0f/f92d0f06-da3b-c318-9b26-db103dda1a53/Screenshot_iPad_Pro_13-inch__U0028M5_U0029_11-16-2026_at_3.40.54_U202fPM.png/360x480bb.jpg', '1200x0w'),
    ],
  },
  feeeed: {
    icon: [
      'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/68/3b/c1/683bc1c6-a9a5-1452-e33a-69a7e3b3edb9/AppIcon-0-0-1x_U007epad-0-1-0-P3-85-220.png/512x512bb.jpg',
    ],
    mode: 'phones',
    previews: [
      hiResApple('https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/e5/c2/d1/e5c2d18d-08d2-cdff-c8e8-05798300f42a/A-Large.jpg/320x480bb.jpg', '700x0w'),
      hiResApple('https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/5d/69/81/5d6981d1-da96-abb9-ee60-1c25de731320/B-Large.jpg/320x480bb.jpg', '700x0w'),
      hiResApple('https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/67/77/cd/6777cd2f-034a-c4ab-d407-ac166ae83fc5/C-Large.jpg/320x480bb.jpg', '700x0w'),
    ],
  },
  freshrss: {
    icon: [
      'https://raw.githubusercontent.com/FreshRSS/FreshRSS/edge/docs/img/FreshRSS-logo.png',
      'https://freshrss.org/images/icon.svg',
    ],
    mode: 'landscape',
    previews: [
      'https://freshrss.org/images/screenshot.webp',
      'https://raw.githubusercontent.com/FreshRSS/FreshRSS/edge/docs/img/FreshRSS-screenshot.png',
    ],
  },
  miniflux: {
    icon: [
      'https://avatars.githubusercontent.com/u/10584991?v=4',
    ],
    mode: 'landscape',
    previews: [
      'https://miniflux.app/images/overview.png',
    ],
  },
  folo: {
    icon: [
      'https://github.com/RSSNext/Folo/raw/refs/heads/dev/apps/desktop/layer/renderer/public/icon.svg',
      'https://avatars.githubusercontent.com/u/95456295?v=4',
    ],
    mode: 'landscape',
    previews: [
      'https://github.com/user-attachments/assets/a08f9437-b24c-4388-8f01-2826e09eeaf2',
      'https://github.com/user-attachments/assets/cd5a6455-0317-43a0-9bbb-9c0a5983fa12',
    ],
  },
  lire: {
    icon: [
      'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/44/13/f1/4413f15e-75fa-d7cd-0cf8-2a466e31743b/AppIcon-0-0-1x_U007epad-0-0-0-1-0-0-sRGB-85-220.png/512x512bb.jpg',
    ],
    mode: 'phones',
    previews: [
      hiResApple('https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/a0/2e/a7/a02ea7e3-b1f8-54c9-0c4e-b31c820e7d49/01.png/320x480bb.jpg', '700x0w'),
      hiResApple('https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/df/54/8a/df548a66-2ea2-f18c-32c1-9551b046b557/02.png/320x480bb.jpg', '700x0w'),
      hiResApple('https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/73/89/f3/7389f36d-c8f5-f283-4d15-ea1a22492568/03.png/320x480bb.jpg', '700x0w'),
    ],
  },
  unread: {
    icon: [
      'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/75/12/c0/7512c04c-ed47-79aa-db7e-7c35ba6b59b8/DefaultIcon_v2-0-0-1x_U007epad-0-1-0-sRGB-0-85-220.png/512x512bb.jpg',
    ],
    mode: 'phones',
    previews: [
      hiResApple('https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/d3/a3/56/d3a356bb-e48b-a546-912a-31e7d9e28b5a/01_-_Article.png/320x480bb.jpg', '700x0w'),
      hiResApple('https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/d1/3a/86/d13a86ae-9eba-d960-c7ed-af081b755c6d/03_-_Article_in_Dusk_Theme.png/320x480bb.jpg', '700x0w'),
      hiResApple('https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/89/5d/2c/895d2c59-b238-3932-8cbf-3cc553288169/06_-_Compact_Article_List.png/320x480bb.jpg', '700x0w'),
    ],
  },
  readyou: {
    icon: [
      'https://raw.githubusercontent.com/ReadYouApp/ReadYou/main/fastlane/metadata/android/en-US/images/icon.png',
    ],
    mode: 'phones',
    previews: [
      'https://raw.githubusercontent.com/ReadYouApp/ReadYou/main/fastlane/metadata/android/en-US/images/phoneScreenshots/feeds.png',
      'https://raw.githubusercontent.com/ReadYouApp/ReadYou/main/fastlane/metadata/android/en-US/images/phoneScreenshots/flow.png',
      'https://raw.githubusercontent.com/ReadYouApp/ReadYou/main/fastlane/metadata/android/en-US/images/phoneScreenshots/read.png',
    ],
  },
  'capy-reader': {
    icon: [
      'https://raw.githubusercontent.com/jocmp/capyreader/main/site/capy.png',
    ],
    mode: 'landscape',
    previews: [
      'https://capyreader.com/_astro/featured-image.DQJVDugY.png',
      'https://capyreader.com/_astro/hero.CznH_bIl_HEQ7k.jpg',
    ],
  },
  feedbin: {
    icon: [
      'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/4e/5c/d5/4e5cd5b5-16fd-ce1c-ff5b-930314eb57e6/AppIcon-0-0-1x_U007epad-0-1-0-85-220.png/512x512bb.jpg',
    ],
    mode: 'landscape',
    previews: [
      'https://assets.feedbin.com/assets-site/images/screenshot-websites.png',
      'https://user-images.githubusercontent.com/133809/192301669-ffc7f86e-ad0a-434d-9b76-219f41b62f4b.png',
    ],
  },
  inoreader: {
    icon: [
      'https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/a5/6e/8d/a56e8d8c-c2f3-d0b4-319a-a5870f3e8502/AppIcon-0-0-1x_U007emarketing-0-8-0-sRGB-85-220.png/512x512bb.jpg',
    ],
    mode: 'landscape',
    previews: [
      hiResApple('https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/07/88/71/078871ee-2060-333e-1716-b9bc9964a0ce/129-0-landscape.png/552x414bb.png', '1400x0w'),
      hiResApple('https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/22/2d/73/222d73f8-f6a8-fc61-9211-db5f3f2b7cb8/479d8c11-ee3b-4326-8d0e-1893231969a7_129-1-landscape.png/552x414bb.png', '1400x0w'),
    ],
  },
  feedly: {
    icon: [
      'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/05/8b/a7/058ba714-0832-732a-1c9f-30d76a63d23f/AppIcon-0-0-1x_U007epad-0-1-85-220.png/512x512bb.jpg',
    ],
    mode: 'phones',
    previews: [
      hiResApple('https://is1-ssl.mzstatic.com/image/thumb/Purple123/v4/e5/14/91/e51491e6-9e43-8cce-76ee-df61e130aaf6/mzl.hpbopbhy.jpg/392x696bb.jpg', '700x0w'),
      hiResApple('https://is1-ssl.mzstatic.com/image/thumb/Purple113/v4/d3/55/e6/d355e633-b3f6-fa2b-1512-7c934003f766/mzl.uhhmugmq.jpg/392x696bb.jpg', '700x0w'),
      hiResApple('https://is1-ssl.mzstatic.com/image/thumb/Purple113/v4/60/19/96/601996a9-45e2-e13f-6410-eb8426dd8b2d/mzl.vczluvjo.jpg/392x696bb.jpg', '700x0w'),
    ],
  },
  'tt-rss': {
    icon: [
      'https://tt-rss.org/favicon.png',
      'https://tt-rss.org/images/favicon.png',
    ],
    mode: 'landscape',
    previews: [
      'https://tt-rss.org/images/tt-rss/25.05/Screenshot_2025-05-10_at_09.22.19.webp',
      'https://tt-rss.org/images/tt-rss/25.05/Screenshot_2025-05-10_at_09.21.21.webp',
    ],
  },
  rsshub: {
    icon: [
      'https://docs.rsshub.app/img/logo.png',
      'https://avatars.githubusercontent.com/u/8266075?v=4',
    ],
    mode: 'landscape',
    previews: [
      'https://github.com/user-attachments/assets/68c66528-8c79-4a8a-8e43-ade7d936ab80',
      'https://github.com/user-attachments/assets/23b68f68-959c-4176-aa6c-ff3b2e4ebfdf',
    ],
  },
  'fluent-reader': {
    icon: [
      'https://hyliu.me/fluent-reader/imgs/icon.png',
      'https://github.com/yang991178/fluent-reader/raw/master/build/icon.png',
    ],
    mode: 'landscape',
    previews: [
      'https://hyliu.me/fluent-reader/imgs/light.png',
      'https://github.com/yang991178/fluent-reader/raw/master/docs/imgs/screenshot.jpg',
    ],
  },
  newsblur: {
    icon: [
      'https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/59/d0/a1/59d0a157-b579-ae07-4747-e717f78bfe62/AppIcon-0-0-1x_U007epad-0-1-0-85-220.png/512x512bb.jpg',
    ],
    mode: 'landscape',
    previews: [
      'https://raw.githubusercontent.com/samuelclay/NewsBlur/main/media/img/welcome/welcome-mac.png',
    ],
  },
  commafeed: {
    icon: [
      'https://www.commafeed.com/favicon.svg',
      'https://avatars.githubusercontent.com/u/1256795?v=4',
    ],
    mode: 'landscape',
    previews: [
      'https://user-images.githubusercontent.com/1256795/184886828-1973f148-58a9-4c6d-9587-ee5e5d3cc2cb.png',
    ],
  },
};

async function downloadBuffer(url) {
  const res = await fetch(url, { headers: HEADERS, redirect: 'follow', signal: AbortSignal.timeout(25000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 300) throw new Error(`Response too small (${buf.length}B) for ${url}`);
  return buf;
}

async function fetchFirstValid(urls) {
  let lastErr;
  for (const url of urls) {
    try {
      const buf = await downloadBuffer(url);
      // Verify Sharp can decode it
      const meta = await sharp(buf).metadata();
      if (!meta.width || !meta.height) throw new Error('Invalid image metadata');
      return { buf, url, meta };
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error('All URLs failed');
}

async function buildLandscapePreview(buf, meta, outPath) {
  const ratio = meta.width / meta.height;
  const targetRatio = CANVAS_W / CANVAS_H; // 1.6

  // If image is reasonably close to 16:10 (between 1.25 and 2.05), fill cleanly anchored at top
  if (ratio >= 1.25 && ratio <= 2.05) {
    await sharp(buf)
      .resize(CANVAS_W, CANVAS_H, { fit: 'cover', position: 'top' })
      .webp({ quality: 88 })
      .toFile(outPath);
    return 'cover-top';
  }

  // Otherwise frame cleanly inside 1200x750 editorial paper canvas with subtle hairline border
  const pad = 28;
  const inner = await sharp(buf)
    .resize(CANVAS_W - pad * 2, CANVAS_H - pad * 2, { fit: 'inside', withoutEnlargement: false })
    .png()
    .toBuffer();
  const innerMeta = await sharp(inner).metadata();
  const left = Math.round((CANVAS_W - innerMeta.width) / 2);
  const top = Math.round((CANVAS_H - innerMeta.height) / 2);

  await sharp({
    create: { width: CANVAS_W, height: CANVAS_H, channels: 4, background: LIGHT_BG },
  })
    .composite([{ input: inner, left, top }])
    .webp({ quality: 88 })
    .toFile(outPath);
  return 'framed-contain';
}

async function buildPhonesComposite(urls, outPath) {
  const downloaded = [];
  for (const u of urls) {
    try {
      const buf = await downloadBuffer(u);
      const meta = await sharp(buf).metadata();
      if (meta.width && meta.height) downloaded.push({ buf, meta, url: u });
    } catch (e) {
      console.warn(`    skip phone shot ${u}: ${e.message}`);
    }
  }

  if (downloaded.length === 0) throw new Error('No phone screenshots downloaded');

  // If the first image is already wide landscape, render it directly
  if (downloaded[0].meta.width / downloaded[0].meta.height >= 1.25) {
    await buildLandscapePreview(downloaded[0].buf, downloaded[0].meta, outPath);
    return 'single-landscape';
  }

  const shots = downloaded.slice(0, 3);
  const gap = 26;
  const padY = 34;
  const targetH = CANVAS_H - padY * 2; // 682px tall phones

  const resized = [];
  for (const s of shots) {
    const scaledW = Math.min(340, Math.round((s.meta.width / s.meta.height) * targetH));
    const roundedMask = Buffer.from(
      `<svg width="${scaledW}" height="${targetH}"><rect x="0" y="0" width="${scaledW}" height="${targetH}" rx="18" ry="18" fill="#fff"/></svg>`
    );
    const frameBorder = Buffer.from(
      `<svg width="${scaledW + 2}" height="${targetH + 2}"><rect x="0.5" y="0.5" width="${scaledW + 1}" height="${targetH + 1}" rx="18.5" ry="18.5" fill="none" stroke="#B7C2BE" stroke-width="1"/></svg>`
    );
    const imgBuf = await sharp(s.buf)
      .resize(scaledW, targetH, { fit: 'cover', position: 'top' })
      .composite([{ input: roundedMask, blend: 'dest-in' }])
      .png()
      .toBuffer();

    resized.push({ imgBuf, frameBorder, w: scaledW, h: targetH });
  }

  const totalW = resized.reduce((acc, r) => acc + r.w, 0) + gap * (resized.length - 1);
  let cursorX = Math.round((CANVAS_W - totalW) / 2);

  const composites = [];
  for (const r of resized) {
    composites.push({ input: r.imgBuf, left: cursorX, top: padY });
    composites.push({ input: r.frameBorder, left: cursorX - 1, top: padY - 1 });
    cursorX += r.w + gap;
  }

  await sharp({
    create: { width: CANVAS_W, height: CANVAS_H, channels: 4, background: LIGHT_BG },
  })
    .composite(composites)
    .webp({ quality: 88 })
    .toFile(outPath);

  return `composite-${resized.length}-phones`;
}

async function run() {
  const report = [];

  for (const [slug, cfg] of Object.entries(MANIFEST)) {
    const jsonPath = path.join(productsDir, `${slug}.json`);
    const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

    // 1. Fetch & save real icon
    let iconPath = data.icon;
    try {
      const { buf, url } = await fetchFirstValid(cfg.icon);
      const outIcon = path.join(iconsDir, `${slug}.webp`);
      await sharp(buf)
        .resize(128, 128, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
        .webp({ quality: 92 })
        .toFile(outIcon);
      iconPath = `/icons/${slug}.webp`;
      console.log(`✓ [icon]    ${slug.padEnd(14)} <- ${url.slice(0, 75)}`);
    } catch (e) {
      console.warn(`⚠ [icon]    ${slug.padEnd(14)} kept existing (${e.message})`);
    }

    // 2. Fetch & save real preview
    let previewPath = data.screenshots?.[0]?.url;
    try {
      const outPreview = path.join(previewsDir, `${slug}.webp`);
      let style = '';
      if (cfg.mode === 'phones') {
        style = await buildPhonesComposite(cfg.previews, outPreview);
      } else {
        const { buf, meta, url } = await fetchFirstValid(cfg.previews);
        if (cfg.mode === 'auto' && meta.height > meta.width) {
          style = await buildPhonesComposite(cfg.previews, outPreview);
        } else {
          style = await buildLandscapePreview(buf, meta, outPreview);
        }
        console.log(`✓ [preview] ${slug.padEnd(14)} (${meta.width}x${meta.height}, ${style}) <- ${url.slice(0, 68)}`);
      }
      if (cfg.mode === 'phones') {
        console.log(`✓ [preview] ${slug.padEnd(14)} (${style})`);
      }
      previewPath = `/previews/${slug}.webp`;
    } catch (e) {
      console.warn(`⚠ [preview] ${slug.padEnd(14)} FAILED (${e.message})`);
    }

    // 3. Update product JSON
    data.icon = iconPath;
    if (data.screenshots && data.screenshots.length > 0 && previewPath) {
      data.screenshots[0].url = previewPath;
    }
    fs.writeFileSync(jsonPath, `${JSON.stringify(data, null, 2)}\n`);
    report.push({ slug, iconPath, previewPath });
  }

  console.log(`\nCompleted real asset sync for ${report.length} products.`);
}

run();
