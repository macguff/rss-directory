#!/usr/bin/env node
/**
 * Uploads public/icons/* and public/previews/* to Cloudflare R2 using Wrangler CLI,
 * setting immutable long-lived Cache-Control headers.
 *
 * Prerequisites:
 *   npm install -g wrangler && wrangler login
 *
 * Usage:
 *   R2_BUCKET=rss-directory-media npm run sync:r2 -- --dry-run
 *   R2_BUCKET=rss-directory-media npm run sync:r2
 *
 * Then set PUBLIC_MEDIA_BASE_URL=https://cdn.yourdomain.com in Cloudflare Pages.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const bucket = process.env.R2_BUCKET || 'rss-directory-media';
const dryRun = process.argv.includes('--dry-run');

const MIME = {
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

const targets = ['icons', 'previews'];
let count = 0;

for (const dir of targets) {
  const absDir = path.join(root, 'public', dir);
  if (!fs.existsSync(absDir)) continue;
  const files = fs.readdirSync(absDir).filter((f) => MIME[path.extname(f).toLowerCase()]);

  for (const file of files) {
    const ext = path.extname(file).toLowerCase();
    const localPath = path.join(absDir, file);
    const key = `${dir}/${file}`;
    const args = [
      'r2',
      'object',
      'put',
      `${bucket}/${key}`,
      '--file',
      localPath,
      '--content-type',
      MIME[ext],
      '--cache-control',
      'public, max-age=31536000, immutable',
      '--remote',
    ];

    if (dryRun) {
      console.log(`[dry-run] wrangler ${args.join(' ')}`);
    } else {
      execFileSync('wrangler', args, { stdio: 'inherit' });
    }
    count++;
  }
}

console.log(`\n${dryRun ? 'Dry-run complete' : 'Uploaded'} ${count} assets for bucket "${bucket}".`);
