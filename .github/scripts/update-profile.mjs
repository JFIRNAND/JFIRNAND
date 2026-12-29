import fs from 'node:fs';
import path from 'node:path';

const USERNAME = process.env.GITHUB_USERNAME || 'JFIRNAND';
const ASSETS_DIR = path.resolve(process.cwd(), 'assets');
const HEADERS = {
  'User-Agent': 'JFIRNAND-Profile-Updater',
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};

function esc(s) {
  return String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

function wrapText(text, maxChars = 60) {
  const words = String(text || 'No description provided yet.').split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > maxChars) {
      if (line) lines.push(line.trim());
      line = w;
    } else {
      line = (line + ' ' + w).trim();
    }
    if (lines.length === 2) break;
  }
  if (line && lines.length < 2) lines.push(line.trim());
  if (lines.length === 2 && lines[1].length > maxChars - 3) {
    lines[1] = lines[1].slice(0, maxChars - 3) + '...';
  }
  return lines;
}

function buildRecordSvg({ publicRepos, totalStars, totalForks, followers, topLangs }) {
  const maxCount = Math.max(1, ...topLangs.map((l) => l.count));
  const bars = topLangs.slice(0, 3).map((l, i) => {
    const y = 92 + i * 32;
    const width = Math.max(40, Math.round((l.count / maxCount) * 300));
    const fill = i === 0 ? '#E60012' : i === 1 ? '#FFFFFF' : '#B00012';
    return `
    <text x="596" y="${y}" font-family="'Arial Black', Arial, sans-serif" font-size="14" font-weight="900" fill="#FFFFFF">${esc(l.name.toUpperCase())}</text>
    <rect x="730" y="${y - 13}" width="310" height="16" fill="#080808" stroke="#FFFFFF" stroke-width="1"/>
    <rect x="730" y="${y - 13}" width="${width}" height="16" fill="${fill}"/>`;
  }).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 220" width="1100" height="220">
  <rect width="1100" height="220" fill="#080808"/>
  <polygon points="0,192 1100,168 1100,220 0,220" fill="#E60012" opacity="0.25"/>
  <g transform="rotate(-1, 275, 110)">
    <polygon points="24,18 536,10 528,198 18,206" fill="#E60012"/>
    <polygon points="30,24 528,17 520,190 24,198" fill="#080808" stroke="#FFFFFF" stroke-width="3"/>
    <text x="50" y="56" font-family="Impact, 'Arial Black', sans-serif" font-size="22" font-style="italic" font-weight="900" fill="#E60012" letter-spacing="2">★ ${esc(USERNAME)} // PHANTOM RECORD</text>
    <text x="52" y="96" font-family="'Arial Black', Arial, sans-serif" font-size="16" font-weight="700" fill="#BDBDBD">PUBLIC REPOS</text>
    <text x="498" y="96" text-anchor="end" font-family="Impact, 'Arial Black', sans-serif" font-size="22" font-weight="900" fill="#FFFFFF">${publicRepos}</text>
    <text x="52" y="128" font-family="'Arial Black', Arial, sans-serif" font-size="16" font-weight="700" fill="#BDBDBD">TOTAL STARS</text>
    <text x="498" y="128" text-anchor="end" font-family="Impact, 'Arial Black', sans-serif" font-size="22" font-weight="900" fill="#E60012">${totalStars}</text>
    <text x="52" y="160" font-family="'Arial Black', Arial, sans-serif" font-size="16" font-weight="700" fill="#BDBDBD">FORKS / FOLLOWERS</text>
    <text x="498" y="160" text-anchor="end" font-family="Impact, 'Arial Black', sans-serif" font-size="22" font-weight="900" fill="#FFFFFF">${totalForks} / ${followers}</text>
  </g>
  <g transform="rotate(1, 825, 110)">
    <polygon points="566,10 1076,18 1082,206 574,198" fill="#FFFFFF"/>
    <polygon points="572,16 1070,24 1075,198 580,190" fill="#171717" stroke="#E60012" stroke-width="3"/>
    <text x="596" y="56" font-family="Impact, 'Arial Black', sans-serif" font-size="22" font-style="italic" font-weight="900" fill="#FFFFFF" letter-spacing="2">★ ARSENAL LANGUAGES</text>
    ${bars}
  </g>
</svg>`;
}

function buildMissionsSvg(repos) {
  const slots = [
    { x: 24, y: 20, rot: -1, cx: 272, cy: 95, outer: '#E60012', bg: '#080808', stroke: '#FFFFFF' },
    { x: 566, y: 12, rot: 1, cx: 825, cy: 95, outer: '#FFFFFF', bg: '#171717', stroke: '#E60012' },
    { x: 22, y: 196, rot: 0.8, cx: 272, cy: 272, outer: '#FFFFFF', bg: '#171717', stroke: '#080808' },
    { x: 568, y: 204, rot: -0.9, cx: 825, cy: 272, outer: '#E60012', bg: '#080808', stroke: '#FFFFFF' },
  ];

  const cards = repos.slice(0, 4).map((repo, idx) => {
    const s = slots[idx];
    const [line1 = '', line2 = ''] = wrapText(repo.description, 56);
    const lang = esc((repo.language || 'CODE').toUpperCase());
    const stars = repo.stargazers_count || 0;
    const hasDemo = Boolean(repo.homepage);
    const num = String(idx + 1).padStart(2, '0');
    const title = esc(repo.name.toUpperCase()).slice(0, 22);
    return `
  <g transform="rotate(${s.rot}, ${s.cx}, ${s.cy})">
    <polygon points="${s.x},${s.y} ${s.x + 510},${s.y - 6} ${s.x + 502},${s.y + 148} ${s.x - 6},${s.y + 154}" fill="${s.outer}"/>
    <polygon points="${s.x + 6},${s.y + 6} ${s.x + 502},${s.y + 1} ${s.x + 494},${s.y + 140} ${s.x},${s.y + 146}" fill="${s.bg}" stroke="${s.stroke}" stroke-width="3"/>
    <text x="${s.x + 24}" y="${s.y + 40}" font-family="Impact, 'Arial Black', sans-serif" font-size="24" font-style="italic" font-weight="900" fill="#FFFFFF" letter-spacing="1.2">MISSION ${num} // ${title}</text>
    <text x="${s.x + 24}" y="${s.y + 72}" font-family="Arial, sans-serif" font-size="14" font-weight="700" fill="#BDBDBD">${esc(line1)}</text>
    <text x="${s.x + 24}" y="${s.y + 92}" font-family="Arial, sans-serif" font-size="14" font-weight="700" fill="#BDBDBD">${esc(line2)}</text>
    <rect x="${s.x + 24}" y="${s.y + 106}" width="102" height="24" fill="#E60012"/>
    <text x="${s.x + 75}" y="${s.y + 123}" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="12" font-weight="900" fill="#FFFFFF">${lang}</text>
    <rect x="${s.x + 136}" y="${s.y + 106}" width="92" height="24" fill="#FFFFFF"/>
    <text x="${s.x + 182}" y="${s.y + 123}" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="12" font-weight="900" fill="#080808">★ ${stars} STARS</text>
    ${hasDemo ? `<rect x="${s.x + 238}" y="${s.y + 106}" width="104" height="24" fill="#080808" stroke="#E60012" stroke-width="2"/><text x="${s.x + 290}" y="${s.y + 123}" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="12" font-weight="900" fill="#FFFFFF">LIVE DEMO</text>` : ''}
  </g>`;
  }).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 370" width="1100" height="370">
  <rect width="1100" height="370" fill="#080808"/>
  <polygon points="0,0 1100,45 1100,0" fill="#E60012" opacity="0.5"/>
  <polygon points="0,370 1100,325 1100,370" fill="#E60012" opacity="0.4"/>
  ${cards}
</svg>`;
}

async function main() {
  const user = await fetchJson(`https://api.github.com/users/${USERNAME}`);
  const allRepos = await fetchJson(`https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=updated`);
  const ownRepos = allRepos.filter((r) => !r.fork);
  const projectRepos = ownRepos.filter((r) => r.name.toLowerCase() !== USERNAME.toLowerCase());

  const totalStars = ownRepos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  const totalForks = ownRepos.reduce((sum, r) => sum + (r.forks_count || 0), 0);

  const langCounts = {};
  for (const r of projectRepos) {
    if (r.language) langCounts[r.language] = (langCounts[r.language] || 0) + 1;
  }
  const topLangs = Object.entries(langCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  const featured = [...projectRepos].sort(
    (a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0) || new Date(b.updated_at) - new Date(a.updated_at),
  );

  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  fs.writeFileSync(
    path.join(ASSETS_DIR, 'card-record.svg'),
    buildRecordSvg({
      publicRepos: user.public_repos,
      totalStars,
      totalForks,
      followers: user.followers,
      topLangs: topLangs.length ? topLangs : [{ name: 'CODE', count: 1 }],
    }),
    'utf8',
  );
  fs.writeFileSync(path.join(ASSETS_DIR, 'card-missions.svg'), buildMissionsSvg(featured), 'utf8');

  console.log(`Updated profile SVGs for ${USERNAME}: ${user.public_repos} repos, ${totalStars} stars, ${totalForks} forks.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
