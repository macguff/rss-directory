#!/usr/bin/env node
/**
 * Captures 1280x800 screenshots of web / self-hosted product homepages using Playwright.
 * Output files are saved to ./screenshots-out/ and can be uploaded directly to Cloudflare R2.
 *
 * Note: For native iOS/macOS/Android apps, prefer official press-kit or App Store screenshots
 * with appropriate usage permission rather than automated web captures.
 *
 * Prerequisites:
 *   npm install -D playwright && npx playwright install chromium
 *
 * Usage:
 *   npm run screenshots
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const productsDir = path.resolve(__dirname, '../src/data/products');
const outDir = path.resolve(__dirname, '../screenshots-out');

async function main() {
  let playwright;
  try {
    playwright = await import('playwright');
  } catch {
    console.error('Playwright is not installed. Run: npm install -D playwright && npx playwright install chromium');
    process.exit(1);
  }

  fs.mkdirSync(outDir, { recursive: true });
  const browser = await playwright.chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });

  const files = fs.readdirSync(productsDir).filter((f) => f.endsWith('.json'));
  for (const file of files) {
    const slug = file.replace(/\.json$/, '');
    const data = JSON.parse(fs.readFileSync(path.join(productsDir, file), 'utf8'));

    // Only auto-capture web / self-hosted sites by default
    if (!data.platforms.includes('Web') && !data.platforms.includes('Self-hosted')) {
      continue;
    }

    try {
      console.log(`Capturing ${data.name} (${data.website})...`);
      await page.goto(data.website, { waitUntil: 'networkidle', timeout: 20000 });
      await page.waitForTimeout(800);
      const target = path.join(outDir, `${slug}.png`);
      await page.screenshot({ path: target, type: 'png' });
      console.log(`  ✓ Saved ${target}`);
    } catch (err) {
      console.warn(`  ⚠ Failed ${data.name}: ${err.message}`);
    }
  }

  await browser.close();
  console.log('\nUpload ./screenshots-out/*.png to Cloudflare R2 and update screenshots[].url in src/data/products/*.json.');
}

main();
