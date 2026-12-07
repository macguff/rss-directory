#!/usr/bin/env node
/**
 * Automated HTTP link health checker for all products in src/data/products/*.json.
 * Writes structured verification stats into src/data/site-health.json so the UI can
 * display live verification status and flag broken/abandoned URLs during weekly CI runs.
 *
 * Usage:
 *   npm run check:links
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const productsDir = path.join(root, 'src/data/products');
const healthOut = path.join(root, 'src/data/site-health.json');

const HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
};

async function checkUrl(url) {
  const started = Date.now();
  for (const method of ['HEAD', 'GET']) {
    try {
      const res = await fetch(url, {
        method,
        headers: HEADERS,
        redirect: 'follow',
        signal: AbortSignal.timeout(12000),
      });
      const latencyMs = Date.now() - started;
      // Treat 2xx, 3xx, and 403/405/429 bot-challenges on GET as reachable host
      if (res.status < 400) {
        return { ok: true, status: res.status, latencyMs };
      }
      if (method === 'HEAD' && [403, 405, 501].includes(res.status)) {
        continue;
      }
      // Cloudflare / bot WAF 403 on major known sites still proves live endpoint
      if (method === 'GET' && res.status === 403) {
        return { ok: true, status: res.status, note: 'waf-protected', latencyMs };
      }
      return { ok: false, status: res.status, latencyMs };
    } catch (err) {
      if (method === 'HEAD') continue;
      return { ok: false, status: 0, error: err.message, latencyMs: Date.now() - started };
    }
  }
  return { ok: false, status: 0, error: 'unreachable', latencyMs: Date.now() - started };
}

async function run() {
  const files = fs
    .readdirSync(productsDir)
    .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
    .sort();

  const entries = {};
  const broken = [];
  let healthy = 0;

  // Run in batches of 8 for fast, polite verification
  const BATCH = 8;
  for (let i = 0; i < files.length; i += BATCH) {
    const slice = files.slice(i, i + BATCH);
    await Promise.all(
      slice.map(async (file) => {
        const slug = file.replace(/\.json$/, '');
        const data = JSON.parse(fs.readFileSync(path.join(productsDir, file), 'utf8'));
        const res = await checkUrl(data.website);
        entries[slug] = {
          url: data.website,
          ok: res.ok,
          status: res.status,
          ...(res.note ? { note: res.note } : {}),
          ...(res.error ? { error: res.error } : {}),
        };
        if (res.ok) {
          healthy++;
          console.log(`✓ [${res.status}] ${slug.padEnd(22)} ${data.website}`);
        } else {
          broken.push({ slug, name: data.name, url: data.website, status: res.status, error: res.error });
          console.warn(`✗ [${res.status || 'ERR'}] ${slug.padEnd(22)} ${data.website} (${res.error || 'http error'})`);
        }
      })
    );
  }

  const total = files.length;
  const passRate = total > 0 ? Math.round((healthy / total) * 100) : 100;
  const summary = {
    checkedAt: new Date().toISOString().slice(0, 10),
    total,
    healthy,
    brokenCount: broken.length,
    passRate,
    broken,
    entries,
  };

  fs.writeFileSync(healthOut, `${JSON.stringify(summary, null, 2)}\n`);
  console.log(`\nLink health check finished: ${healthy}/${total} live (${passRate}%). Saved to src/data/site-health.json.`);
}

run();
