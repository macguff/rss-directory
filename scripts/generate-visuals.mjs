import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const productsDir = path.join(root, 'src/data/products');
const iconsDir = path.join(root, 'public/icons');
const previewsDir = path.join(root, 'public/previews');

fs.mkdirSync(iconsDir, { recursive: true });
fs.mkdirSync(previewsDir, { recursive: true });

function escapeXml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function generateIcon(slug, p) {
  const accent = p.accentColor || '#C2410C';
  const letter = p.name.slice(0, 1).toUpperCase();

  let symbol = `<text x="64" y="84" text-anchor="middle" fill="#FAFBF9" font-family="Fira Sans Condensed, Arial Narrow, sans-serif" font-size="64" font-weight="800">${escapeXml(letter)}</text>`;

  if (['reeder', 'freshrss', 'rsshub', 'feedly'].includes(slug)) {
    symbol = `
      <circle cx="40" cy="88" r="9" fill="#FAFBF9"/>
      <path d="M31 62 A35 35 0 0 1 66 97" fill="none" stroke="#FAFBF9" stroke-width="9" stroke-linecap="butt"/>
      <path d="M31 36 A61 61 0 0 1 92 97" fill="none" stroke="#FAFBF9" stroke-width="9" stroke-linecap="butt"/>
    `;
  } else if (slug === 'netnewswire') {
    symbol = `
      <rect x="28" y="34" width="72" height="60" rx="3" fill="none" stroke="#FAFBF9" stroke-width="7"/>
      <line x1="42" y1="53" x2="86" y2="53" stroke="#FAFBF9" stroke-width="6"/>
      <line x1="42" y1="71" x2="72" y2="71" stroke="#FAFBF9" stroke-width="6"/>
    `;
  } else if (slug === 'miniflux') {
    symbol = `
      <path d="M30 90 V38 L64 70 L98 38 V90" fill="none" stroke="#FAFBF9" stroke-width="10" stroke-linejoin="miter"/>
    `;
  } else if (slug === 'folo') {
    symbol = `
      <circle cx="64" cy="64" r="28" fill="none" stroke="#FAFBF9" stroke-width="9"/>
      <circle cx="64" cy="64" r="9" fill="#FAFBF9"/>
      <path d="M84 44 L98 30" stroke="#FAFBF9" stroke-width="8"/>
    `;
  } else if (slug === 'feeeed') {
    symbol = `
      <rect x="30" y="30" width="30" height="30" rx="2" fill="#FAFBF9"/>
      <rect x="68" y="30" width="30" height="44" rx="2" fill="#FAFBF9" opacity="0.82"/>
      <rect x="30" y="68" width="30" height="28" rx="2" fill="#FAFBF9" opacity="0.72"/>
      <rect x="68" y="82" width="30" height="14" rx="2" fill="#FAFBF9"/>
    `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
  <rect width="128" height="128" rx="12" fill="${accent}"/>
  ${symbol}
</svg>`;
}

function generatePreview(slug, p) {
  const accent = p.accentColor || '#C84B28';
  const name = escapeXml(p.name);
  const device = p.screenshots?.[0]?.device || 'desktop';
  const isDarkUi = ['unread', 'folo', 'fluent-reader'].includes(slug);
  const isMinimalList = ['miniflux', 'commafeed', 'tt-rss'].includes(slug);
  const isMobile = ['feeeed', 'readyou', 'capy-reader', 'lire', 'unread'].includes(slug) && device === 'mobile';

  // Restrained architectural paper & charcoal surfaces (zero neon blobs or heavy glows)
  const backdrop = isDarkUi ? '#161C1B' : '#EAEFED';
  const surface = isDarkUi ? '#1E2524' : '#FAFBF9';
  const sidebarBg = isDarkUi ? '#19201F' : '#F1F4F2';
  const border = isDarkUi ? '#323E3C' : '#CFD7D4';
  const strongBorder = isDarkUi ? '#465451' : '#9EAAA6';
  const ink = isDarkUi ? '#EBF0EE' : '#1F2A27';
  const muted = isDarkUi ? '#9AA8A4' : '#5F6E6A';
  const subtle = isDarkUi ? '#262F2E' : '#EFF3F1';

  if (isMobile) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
  <rect width="800" height="500" fill="${backdrop}"/>
  <!-- Subtle architectural grid lines -->
  <line x1="0" y1="499.5" x2="800" y2="499.5" stroke="${border}" stroke-width="1"/>

  <!-- Left Device: Feed Index -->
  <g transform="translate(128, 34)">
    <rect x="0" y="0" width="248" height="432" rx="22" fill="${surface}" stroke="${strongBorder}" stroke-width="2"/>
    <rect x="92" y="14" width="64" height="6" rx="3" fill="${border}"/>

    <text x="20" y="54" font-family="Fira Sans Condensed, Arial Narrow, sans-serif" font-size="20" font-weight="800" fill="${ink}">TODAY</text>
    <text x="228" y="52" text-anchor="end" font-family="Fira Sans, sans-serif" font-size="10.5" font-weight="600" fill="${accent}">18 UNREAD</text>
    <line x1="20" y1="64" x2="228" y2="64" stroke="${ink}" stroke-width="2"/>

    <!-- Featured Story -->
    <rect x="20" y="76" width="208" height="96" rx="2" fill="${subtle}" stroke="${border}" stroke-width="1"/>
    <rect x="20" y="76" width="4" height="96" fill="${accent}"/>
    <text x="34" y="96" font-family="Fira Sans, sans-serif" font-size="8.5" font-weight="700" letter-spacing="0.8" fill="${accent}">OPEN WEB</text>
    <text x="34" y="116" font-family="Fira Sans Condensed, Arial Narrow, sans-serif" font-size="14" font-weight="700" fill="${ink}">The quiet return of</text>
    <text x="34" y="133" font-family="Fira Sans Condensed, Arial Narrow, sans-serif" font-size="14" font-weight="700" fill="${ink}">independent blogs</text>
    <text x="34" y="156" font-family="Fira Sans, sans-serif" font-size="9.5" fill="${muted}">Daring Fireball · 4 min</text>

    <!-- List rows separated by hairlines -->
    ${[
      ['Why RSS still wins in 2026', 'Stratechery · 14m'],
      ['Self-hosting FreshRSS 1.25', 'Selfh.st · 1h'],
      ['Open protocols & ATProto', 'IndieWeb · 3h'],
      ['Calm reading typography', 'Craig Mod · 5h'],
    ]
      .map(
        ([title, meta], idx) => `
      <g transform="translate(20, ${188 + idx * 54})">
        <text x="0" y="16" font-family="Fira Sans, sans-serif" font-size="11.5" font-weight="600" fill="${ink}">${escapeXml(title)}</text>
        <text x="0" y="32" font-family="Fira Sans, sans-serif" font-size="9.5" fill="${muted}">${escapeXml(meta)}</text>
        <line x1="0" y1="44" x2="208" y2="44" stroke="${border}" stroke-width="1"/>
      </g>`
      )
      .join('')}
  </g>

  <!-- Right Device: Editorial Reader View -->
  <g transform="translate(424, 54)">
    <rect x="0" y="0" width="248" height="412" rx="22" fill="${surface}" stroke="${strongBorder}" stroke-width="2"/>
    <rect x="92" y="14" width="64" height="6" rx="3" fill="${border}"/>

    <text x="20" y="48" font-family="Fira Sans, sans-serif" font-size="9" font-weight="700" letter-spacing="0.8" fill="${accent}">${name.toUpperCase()} · FULL TEXT</text>
    <text x="20" y="74" font-family="Georgia, serif" font-size="17" font-weight="700" fill="${ink}">Owning Your</text>
    <text x="20" y="95" font-family="Georgia, serif" font-size="17" font-weight="700" fill="${ink}">Information Diet</text>
    <text x="20" y="114" font-family="Fira Sans, sans-serif" font-size="9.5" fill="${muted}">Open Web Journal · Offline cached</text>
    <line x1="20" y1="126" x2="228" y2="126" stroke="${border}" stroke-width="1"/>

    <!-- Minimal figure placeholder -->
    <rect x="20" y="140" width="208" height="72" rx="2" fill="${subtle}" stroke="${border}"/>
    <line x1="34" y1="186" x2="214" y2="186" stroke="${accent}" stroke-width="2" opacity="0.65"/>
    <rect x="34" y="156" width="76" height="6" fill="${ink}" opacity="0.28"/>
    <rect x="34" y="168" width="120" height="5" fill="${muted}" opacity="0.32"/>

    <!-- Clean text lines -->
    <rect x="20" y="228" width="206" height="6" fill="${ink}" opacity="0.72"/>
    <rect x="20" y="242" width="192" height="6" fill="${muted}" opacity="0.5"/>
    <rect x="20" y="256" width="200" height="6" fill="${muted}" opacity="0.5"/>
    <rect x="20" y="270" width="146" height="6" fill="${muted}" opacity="0.5"/>

    <rect x="20" y="294" width="204" height="6" fill="${muted}" opacity="0.4"/>
    <rect x="20" y="308" width="188" height="6" fill="${muted}" opacity="0.4"/>
    <rect x="20" y="322" width="174" height="6" fill="${muted}" opacity="0.4"/>

    <!-- Bottom bar -->
    <line x1="20" y1="364" x2="228" y2="364" stroke="${border}" stroke-width="1"/>
    <text x="20" y="384" font-family="Fira Sans, sans-serif" font-size="9" font-weight="600" fill="${muted}">Aa  ·  READER  ·  SAVE  ·  SHARE</text>
  </g>
</svg>`;
  }

  if (isMinimalList) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
  <rect width="800" height="500" fill="${backdrop}"/>

  <g transform="translate(36, 30)">
    <rect width="728" height="440" rx="3" fill="${surface}" stroke="${strongBorder}" stroke-width="1.5"/>

    <!-- Minimal Browser Bar -->
    <rect width="728" height="34" fill="${sidebarBg}"/>
    <line x1="0" y1="34" x2="728" y2="34" stroke="${border}" stroke-width="1"/>
    <circle cx="18" cy="17" r="4" fill="${muted}" opacity="0.45"/>
    <circle cx="32" cy="17" r="4" fill="${muted}" opacity="0.45"/>
    <circle cx="46" cy="17" r="4" fill="${muted}" opacity="0.45"/>
    <text x="364" y="21" text-anchor="middle" font-family="ui-monospace, monospace" font-size="10.5" fill="${muted}">rss.homelab.local/${slug}</text>

    <!-- Editorial Header Bar -->
    <rect x="24" y="50" width="680" height="3" fill="${ink}"/>
    <text x="24" y="76" font-family="Fira Sans Condensed, Arial Narrow, sans-serif" font-size="18" font-weight="800" fill="${ink}">${name.toUpperCase()}</text>
    <text x="165" y="76" font-family="Fira Sans, sans-serif" font-size="11" font-weight="700" fill="${accent}">UNREAD (42)</text>
    <text x="255" y="76" font-family="Fira Sans, sans-serif" font-size="11" fill="${muted}">STARRED</text>
    <text x="328" y="76" font-family="Fira Sans, sans-serif" font-size="11" fill="${muted}">FEEDS</text>
    <text x="385" y="76" font-family="Fira Sans, sans-serif" font-size="11" fill="${muted}">CATEGORIES</text>
    <text x="704" y="76" text-anchor="end" font-family="ui-monospace, monospace" font-size="10" font-weight="600" fill="${muted}">FEVER / GREADER API</text>
    <line x1="24" y1="88" x2="704" y2="88" stroke="${border}" stroke-width="1"/>

    <!-- Compact Index Rows -->
    ${[
      ['Building resilient local-first sync engines', 'Ink & Switch', '12m', true],
      ['PostgreSQL 18 indexing tips for feed aggregators', 'Postgres Weekly', '38m', true],
      ['Why open web standards outlast social silos', 'W3C Blog', '2h', false],
      ['Raspberry Pi 5 power draw for 24/7 self-hosting', 'Selfh.st', '4h', false],
      ['Designing keyboard-first reading workflows', 'Hacker News Digest', '6h', false],
    ]
      .map(
        ([title, src, time, active], idx) => `
      <g transform="translate(24, ${102 + idx * 62})">
        <rect width="680" height="54" fill="${active ? subtle : 'transparent'}"/>
        <rect x="0" y="0" width="3" height="54" fill="${active ? accent : 'transparent'}"/>
        <text x="14" y="23" font-family="Fira Sans, sans-serif" font-size="13" font-weight="${active ? '700' : '500'}" fill="${ink}">${escapeXml(title)}</text>
        <text x="14" y="40" font-family="Fira Sans, sans-serif" font-size="10.5" fill="${muted}">${escapeXml(src)} · ${escapeXml(time)} ago</text>
        <text x="668" y="31" text-anchor="end" font-family="ui-monospace, monospace" font-size="9.5" fill="${muted}">j / k</text>
        <line x1="0" y1="54" x2="680" y2="54" stroke="${border}" stroke-width="1"/>
      </g>`
      )
      .join('')}
  </g>
</svg>`;
  }

  // Default: Crisp 3-pane desktop reader / dashboard
  const col1 = 148;
  const col2 = 216;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
  <rect width="800" height="500" fill="${backdrop}"/>

  <g transform="translate(36, 30)">
    <rect width="728" height="440" rx="3" fill="${surface}" stroke="${strongBorder}" stroke-width="1.5"/>

    <!-- Window Bar -->
    <rect width="728" height="32" fill="${sidebarBg}"/>
    <line x1="0" y1="32" x2="728" y2="32" stroke="${border}" stroke-width="1"/>
    <circle cx="18" cy="16" r="4" fill="${muted}" opacity="0.45"/>
    <circle cx="32" cy="16" r="4" fill="${muted}" opacity="0.45"/>
    <circle cx="46" cy="16" r="4" fill="${muted}" opacity="0.45"/>
    <text x="364" y="20" text-anchor="middle" font-family="Fira Sans, sans-serif" font-size="10.5" font-weight="600" letter-spacing="0.4" fill="${muted}">${name.toUpperCase()}</text>

    <!-- Pane 1: Sidebar -->
    <rect x="0" y="32" width="${col1}" height="408" fill="${sidebarBg}"/>
    <line x1="${col1}" y1="32" x2="${col1}" y2="440" stroke="${border}" stroke-width="1"/>

    <rect x="14" y="48" width="${col1 - 28}" height="2" fill="${ink}"/>
    <text x="14" y="68" font-family="Fira Sans, sans-serif" font-size="11" font-weight="700" fill="${accent}">Today</text>
    <text x="${col1 - 14}" y="68" text-anchor="end" font-family="ui-monospace, monospace" font-size="10.5" font-weight="700" fill="${accent}">24</text>
    <line x1="14" y1="78" x2="${col1 - 14}" y2="78" stroke="${border}" stroke-width="1"/>

    ${['All Unread', 'Starred', 'Tech & Dev', 'Design', 'Self-Hosted', 'Open Web']
      .map(
        (label, i) => `
      <text x="14" y="${102 + i * 28}" font-family="Fira Sans, sans-serif" font-size="10.5" fill="${muted}">${escapeXml(label)}</text>
      <line x1="14" y1="${110 + i * 28}" x2="${col1 - 14}" y2="${110 + i * 28}" stroke="${border}" stroke-width="0.7" opacity="0.6"/>`
      )
      .join('')}

    <text x="14" y="418" font-family="ui-monospace, monospace" font-size="9" fill="${muted}">SYNCED · JUST NOW</text>

    <!-- Pane 2: Article List -->
    <line x1="${col1 + col2}" y1="32" x2="${col1 + col2}" y2="440" stroke="${border}" stroke-width="1"/>
    ${[
      ['The Future of Open RSS', 'Stratechery · 8m', true],
      ['SwiftUI Performance Notes', 'NSHipster · 25m', false],
      ['Self-Hosting FreshRSS 1.25', 'Selfh.st · 1h', false],
      ['JSON Feed & ActivityPub', 'IndieWeb · 3h', false],
      ['Calm Reading Environments', 'Craig Mod · 5h', false],
    ]
      .map(
        ([title, meta, selected], i) => `
      <g transform="translate(${col1}, ${36 + i * 78})">
        <rect width="${col2}" height="76" fill="${selected ? subtle : 'transparent'}"/>
        <rect width="3" height="76" fill="${selected ? accent : 'transparent'}"/>
        <text x="14" y="26" font-family="Fira Sans, sans-serif" font-size="11.5" font-weight="${selected ? '700' : '600'}" fill="${ink}">${escapeXml(title)}</text>
        <text x="14" y="44" font-family="Fira Sans, sans-serif" font-size="9.5" fill="${selected ? accent : muted}">${escapeXml(meta)}</text>
        <rect x="14" y="54" width="136" height="4" fill="${muted}" opacity="0.25"/>
        <line x1="14" y1="76" x2="${col2 - 14}" y2="76" stroke="${border}" stroke-width="1"/>
      </g>`
      )
      .join('')}

    <!-- Pane 3: Reader Article -->
    <g transform="translate(${col1 + col2 + 24}, 54)">
      <text x="0" y="10" font-family="Fira Sans, sans-serif" font-size="9" font-weight="700" letter-spacing="0.9" fill="${accent}">FULL TEXT · ${name.toUpperCase()}</text>
      <text x="0" y="38" font-family="Fira Sans Condensed, Arial Narrow, sans-serif" font-size="22" font-weight="800" fill="${ink}">THE FUTURE OF OPEN RSS</text>
      <text x="0" y="56" font-family="Fira Sans, sans-serif" font-size="10" fill="${muted}">Published today · 5 min read · Zero algorithmic noise</text>
      <line x1="0" y1="68" x2="314" y2="68" stroke="${border}" stroke-width="1"/>

      <!-- Editorial Figure Block -->
      <rect x="0" y="82" width="314" height="96" rx="2" fill="${subtle}" stroke="${border}"/>
      <rect x="16" y="100" width="126" height="8" fill="${ink}" opacity="0.28"/>
      <rect x="16" y="116" width="184" height="6" fill="${muted}" opacity="0.28"/>
      <rect x="16" y="148" width="282" height="3" fill="${accent}" opacity="0.65"/>

      <!-- Clean Paragraphs -->
      <rect x="0" y="198" width="312" height="6.5" fill="${ink}" opacity="0.72"/>
      <rect x="0" y="213" width="296" height="6.5" fill="${muted}" opacity="0.48"/>
      <rect x="0" y="228" width="304" height="6.5" fill="${muted}" opacity="0.48"/>
      <rect x="0" y="243" width="228" height="6.5" fill="${muted}" opacity="0.48"/>

      <rect x="0" y="268" width="308" height="6.5" fill="${muted}" opacity="0.38"/>
      <rect x="0" y="283" width="288" height="6.5" fill="${muted}" opacity="0.38"/>
      <rect x="0" y="298" width="256" height="6.5" fill="${muted}" opacity="0.38"/>

      <!-- Pull-quote callout -->
      <line x1="0" y1="326" x2="314" y2="326" stroke="${ink}" stroke-width="1"/>
      <text x="0" y="346" font-family="Fira Sans, sans-serif" font-size="10" fill="${muted}">Subscribe directly via RSS, Atom, JSON Feed, or FreshRSS.</text>
      <line x1="0" y1="358" x2="314" y2="358" stroke="${ink}" stroke-width="1"/>
    </g>
  </g>
</svg>`;
}

const files = fs.readdirSync(productsDir).filter((f) => f.endsWith('.json'));
for (const file of files) {
  const slug = file.replace(/\.json$/, '');
  const data = JSON.parse(fs.readFileSync(path.join(productsDir, file), 'utf8'));
  fs.writeFileSync(path.join(iconsDir, `${slug}.svg`), generateIcon(slug, data));
  fs.writeFileSync(path.join(previewsDir, `${slug}.svg`), generatePreview(slug, data));
}

console.log(`Generated ${files.length} editorial app icons and ${files.length} editorial UI previews.`);
