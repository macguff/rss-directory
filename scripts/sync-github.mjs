#!/usr/bin/env node
/**
 * Syncs live GitHub metadata (stars, forks, last commit, latest release, activity)
 * into src/data/products/*.json using the GitHub REST API.
 *
 * Usage:
 *   GITHUB_TOKEN=ghp_xxx npm run sync:github
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const productsDir = path.resolve(__dirname, '../src/data/products');
const token = process.env.GITHUB_TOKEN;

const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'rss-directory-metadata-sync',
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
};

async function fetchJson(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`${res.status} ${res.statusText} for ${url}`);
  }
  return res.json();
}

function classifyActivity(pushedAtIso) {
  const days = (Date.now() - new Date(pushedAtIso).getTime()) / (1000 * 60 * 60 * 24);
  if (days <= 45) return 'active';
  if (days <= 180) return 'steady';
  return 'maintenance';
}

async function run() {
  const files = fs.readdirSync(productsDir).filter((f) => f.endsWith('.json') && !f.startsWith('_'));
  let updated = 0;

  for (const file of files) {
    const filePath = path.join(productsDir, file);
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (!data.repo) continue;

    try {
      const repo = await fetchJson(`https://api.github.com/repos/${data.repo}`);
      let latestRelease = data.github?.latestRelease;
      try {
        const rel = await fetchJson(`https://api.github.com/repos/${data.repo}/releases/latest`);
        if (rel?.tag_name) latestRelease = rel.tag_name;
      } catch {
        // Repos without GitHub Releases are fine
      }

      const prevStars = data.github?.stars ?? repo.stargazers_count;
      const delta = Math.max(0, repo.stargazers_count - prevStars);

      data.github = {
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        lastCommit: repo.pushed_at.slice(0, 10),
        ...(latestRelease ? { latestRelease } : {}),
        weeklyTrend: delta > 0 ? delta : data.github?.weeklyTrend ?? 0,
        activity: classifyActivity(repo.pushed_at),
      };

      fs.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`);
      console.log(`✓ Updated ${data.name} (${data.repo}): ★ ${repo.stargazers_count}`);
      updated++;
    } catch (err) {
      console.warn(`⚠ Skipped ${data.name} (${data.repo}): ${err.message}`);
    }
  }

  console.log(`Done. Synced ${updated} GitHub repositories.`);
}

run();
