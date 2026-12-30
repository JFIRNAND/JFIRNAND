import fs from 'node:fs';
import path from 'node:path';
import { esc, getP5Defs, loadAssetDataUri, loadIconDataUri, loadP5DataUri } from './p5-theme.mjs';

const USERNAME = process.env.GITHUB_USERNAME || 'JFIRNAND';
const ASSETS_DIR = path.resolve(process.cwd(), 'assets');
const HEADERS = {
  'User-Agent': 'JFIRNAND-Profile-Updater',
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};

async function fetchJson(url) {
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

function wrapText(text, maxChars = 32, maxLines = 3) {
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
    if (lines.length === maxLines) break;
  }
  if (line && lines.length < maxLines) lines.push(line.trim());
  if (lines.length === maxLines && words.length > 0) {
    const last = lines[maxLines - 1];
    if (last.length > maxChars - 3) {
      lines[maxLines - 1] = last.slice(0, maxChars - 3) + '...';
    }
  }
  return lines;
}

function buildRecordSvg({ publicRepos, totalStars, totalForks, followers, topLangs }) {
  const defs = getP5Defs();
  const p5rUri = loadIconDataUri('p5r.png');
  const jokerIconUri = loadIconDataUri('jokericon.png');
  const daggerUri = loadAssetDataUri('pngegg.png');
  const lightningUri = loadAssetDataUri('pngegg (4).png');
  const cityUri = loadP5DataUri('city.png');

  const statRows = [
    { tag: 'REPO', num: '01', label: 'PUBLIC REPOSITORIES', val: String(publicRepos), style: 'red' },
    { tag: 'STAR', num: '02', label: 'TOTAL STARS EARNED', val: `★ ${totalStars}`, style: 'dark' },
    { tag: 'FORK', num: '03', label: 'REPOSITORY FORKS', val: String(totalForks), style: 'yellow' },
    { tag: 'CREW', num: '04', label: 'PHANTOM FOLLOWERS', val: String(followers), style: 'alt' },
  ];

  const statRowsSvg = statRows.map((r, i) => {
    const y = 84 + i * 44;
    const isRed = r.style === 'red';
    const isYellow = r.style === 'yellow';
    const isAlt = r.style === 'alt';

    let bg = '';
    let tagBg = '#FFFFFF';
    let tagText = '#080808';
    let numColor = '#FFFFFF';
    let labelColor = '#FFFFFF';
    let valColor = '#FFE600';

    if (isRed) {
      bg = `<polygon points="18,${y - 3} 546,${y - 8} 540,${y + 32} 14,${y + 37}" fill="#E60012"/>`;
      tagBg = '#080808';
      tagText = '#FFFFFF';
      numColor = '#FFE600';
      labelColor = '#FFFFFF';
      valColor = '#FFFFFF';
    } else if (isYellow) {
      bg = `<polygon points="18,${y - 3} 546,${y - 8} 540,${y + 32} 14,${y + 37}" fill="#FFE600"/>`;
      tagBg = '#080808';
      tagText = '#FFE600';
      numColor = '#E60012';
      labelColor = '#080808';
      valColor = '#080808';
    } else {
      bg = `<polygon points="34,${y - 1} 532,${y - 5} 528,${y + 31} 30,${y + 35}" fill="${isAlt ? '#151515' : '#0B0B0B'}"/>
      <line x1="34" y1="${y + 34}" x2="528" y2="${y + 30}" stroke="#2D2D2D" stroke-width="1.5"/>`;
    }

    return `
    <g${isRed || isYellow ? ' class="p5-row-active"' : ''}>
      ${isRed || isYellow ? `<animateTransform attributeName="transform" type="translate" values="0,0; 7,0; 0,0" dur="1.8s" repeatCount="indefinite"/>` : ''}
      ${bg}
      <polygon points="40,${y + 4} 100,${y + 2} 96,${y + 26} 36,${y + 28}" fill="${tagBg}"/>
      <text x="68" y="${y + 20}" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="12" font-weight="900" fill="${tagText}" letter-spacing="0.8">${esc(r.tag)}</text>
      <text x="114" y="${y + 21}" font-family="'Arial Black', Impact, sans-serif" font-size="15" font-weight="900" fill="${numColor}">${esc(r.num)}</text>
      <text x="146" y="${y + 21}" font-family="'P5Regular', 'Segoe UI', Arial, sans-serif" font-size="15" font-weight="700" fill="${labelColor}" letter-spacing="0.4">${esc(r.label)}</text>
      <text x="514" y="${y + 22}" text-anchor="end" font-family="'Arial Black', Impact, sans-serif" font-size="19" font-weight="900" fill="${valColor}">${esc(r.val)}</text>
    </g>`;
  }).join('');

  const maxCount = Math.max(1, ...topLangs.map((l) => l.count));
  const langBarsSvg = topLangs.slice(0, 4).map((l, i) => {
    const y = 86 + i * 44;
    const width = Math.max(36, Math.round((l.count / maxCount) * 215));
    const fill = i === 0 ? '#E60012' : i === 1 ? '#FFE600' : i === 2 ? '#FFFFFF' : '#B00012';
    const countLabel = `${l.count} ${l.count === 1 ? 'REPO' : 'REPOS'}`;

    return `
    <g>
      <polygon points="586,${y - 1} 1064,${y + 3} 1060,${y + 34} 582,${y + 30}" fill="${i % 2 === 0 ? '#0B0B0B' : '#151515'}"/>
      <text x="596" y="${y + 21}" font-family="'Arial Black', sans-serif" font-size="14" font-weight="900" fill="#FFFFFF" letter-spacing="0.6">${esc(l.name.toUpperCase())}</text>
      <polygon points="736,${y + 6} 958,${y + 8} 954,${y + 24} 732,${y + 22}" fill="#080808" stroke="#FFFFFF" stroke-width="1.5"/>
      <polygon points="736,${y + 6} ${736 + width},${y + 8} ${732 + width},${y + 24} 732,${y + 22}" fill="${fill}" class="p5-bar">
        <animate attributeName="opacity" values="0.75;1;0.75" dur="1.6s" repeatCount="indefinite"/>
      </polygon>
      <text x="1052" y="${y + 21}" text-anchor="end" font-family="'Arial Black', sans-serif" font-size="13" font-weight="900" fill="#E0E0E0" letter-spacing="0.6">${esc(countLabel)}</text>
    </g>`;
  }).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 285" width="1100" height="285">
  ${defs}
  <rect width="1100" height="285" fill="#07080B"/>
  <rect width="1100" height="285" fill="url(#p5-grid)"/>
  <image href="${cityUri}" x="0" y="135" width="1100" height="150" preserveAspectRatio="xMidYMax slice" opacity="0.32"/>
  <image href="${lightningUri}" x="420" y="-20" width="260" height="320" preserveAspectRatio="xMidYMid meet" opacity="0.28">
    <animate attributeName="opacity" values="0.18;0.48;0.18" dur="2.1s" repeatCount="indefinite"/>
  </image>
  <polygon points="0,240 1100,195 1100,285 0,285" fill="#E60012">
    <animate attributeName="opacity" values="0.16;0.34;0.16" dur="2.4s" repeatCount="indefinite"/>
  </polygon>

  <!-- Left Table: Phantom Record -->
  <g>
    <polygon points="24,28 538,16 544,72 534,264 20,272 28,140" fill="#FFFFFF"/>
    <polygon points="30,34 532,23 537,74 528,257 26,265 34,140" fill="#080808"/>

    <polygon points="14,10 356,4 346,52 10,58" fill="#FFFFFF"/>
    <polygon points="19,15 350,9 341,47 15,52" fill="#080808"/>
    <polygon points="23,19 162,16 156,43 19,46" fill="#E60012"/>
    <text x="90" y="37" text-anchor="middle" font-family="'P5Headline', Impact, sans-serif" font-size="18" fill="#FFFFFF" letter-spacing="1.2">RECORD</text>
    <text x="174" y="37" font-family="'Arial Black', Impact, sans-serif" font-size="17" font-weight="900" fill="#FFFFFF" letter-spacing="1.5">${esc(USERNAME)}</text>
    <image href="${jokerIconUri}" x="304" y="11" width="38" height="38" preserveAspectRatio="xMidYMid meet"/>

    ${statRowsSvg}
  </g>

  <!-- Right Table: Arsenal Languages -->
  <g>
    <polygon points="566,18 1076,28 1082,140 1072,272 560,264 570,74" fill="#FFFFFF"/>
    <polygon points="572,25 1070,34 1075,140 1066,265 566,257 576,76" fill="#080808"/>

    <polygon points="560,8 898,14 890,56 554,50" fill="#FFFFFF"/>
    <polygon points="565,13 892,19 885,51 560,45" fill="#080808"/>
    <polygon points="569,17 726,19 720,44 565,42" fill="#E60012"/>
    <text x="646" y="37" text-anchor="middle" font-family="'P5Headline', Impact, sans-serif" font-size="18" fill="#FFFFFF" letter-spacing="1.2">ARSENAL</text>
    <text x="738" y="37" font-family="'Arial Black', Impact, sans-serif" font-size="16" font-weight="900" fill="#FFFFFF" letter-spacing="1.2">LANGUAGES</text>

    <g>
      <animateTransform attributeName="transform" type="translate" values="0,0; -3,-3; 0,0" dur="2.2s" repeatCount="indefinite"/>
      <image href="${daggerUri}" x="944" y="6" width="58" height="58" preserveAspectRatio="xMidYMid meet" transform="rotate(-12 973 35)"/>
    </g>
    <image href="${p5rUri}" x="1014" y="10" width="54" height="54" preserveAspectRatio="xMidYMid meet" class="p5-float">
      <animateTransform attributeName="transform" type="translate" values="0,0; 0,-5; 0,0" dur="2.4s" repeatCount="indefinite"/>
    </image>

    ${langBarsSvg}
  </g>
</svg>`;
}

function buildMissionsSvg(repos) {
  const defs = getP5Defs();
  const p5rUri = loadIconDataUri('p5r.png');
  const featured = repos.slice(0, 5);
  const topRepo = featured[0] || { name: 'NO MISSIONS', description: 'No public repositories found.', language: 'CODE', stargazers_count: 0, homepage: '' };

  const rowsSvg = featured.map((repo, idx) => {
    const y = 96 + idx * 54;
    const isActive = idx === 0;
    const isAlt = idx % 2 === 1;
    const num = String(idx + 1).padStart(2, '0');
    const lang = (repo.language || 'CODE').toUpperCase().slice(0, 10);
    const title = repo.name.toUpperCase().slice(0, 22);
    const stars = repo.stargazers_count || 0;
    const hasDemo = Boolean(repo.homepage);

    let bg = '';
    let pillBg = '#E60012';
    let pillText = '#FFFFFF';
    let numColor = '#FFFFFF';
    let dotColor = '#E60012';
    let titleColor = '#FFFFFF';
    let starColor = '#FFE600';

    if (isActive) {
      bg = `<polygon points="18,${y - 4} 758,${y - 10} 750,${y + 40} 12,${y + 46}" fill="#E60012"/>`;
      pillBg = '#080808';
      pillText = '#FFFFFF';
      numColor = '#FFE600';
      dotColor = '#FFE600';
      titleColor = '#FFFFFF';
      starColor = '#FFFFFF';
    } else {
      bg = `<polygon points="42,${y - 2} 738,${y - 6} 734,${y + 39} 38,${y + 43}" fill="${isAlt ? '#151515' : '#0B0B0B'}"/>
      <line x1="42" y1="${y + 42}" x2="734" y2="${y + 38}" stroke="#2D2D2D" stroke-width="1.5"/>`;
    }

    return `
    <g${isActive ? ' class="p5-row-active"' : ''}>
      ${bg}
      <polygon points="48,${y + 5} 152,${y + 3} 147,${y + 32} 44,${y + 34}" fill="${pillBg}"/>
      <text x="98" y="${y + 23}" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="12" font-weight="900" fill="${pillText}" letter-spacing="0.6">${esc(lang)}</text>
      <text x="168" y="${y + 25}" font-family="'Arial Black', Impact, sans-serif" font-size="17" font-weight="900" fill="${numColor}">${num}</text>
      <circle cx="204" cy="${y + 19}" r="3" fill="${dotColor}"/>
      <text x="220" y="${y + 25}" font-family="'Arial Black', 'Segoe UI', Arial, sans-serif" font-size="17" font-weight="900" fill="${titleColor}" letter-spacing="0.6">${esc(title)}</text>
      ${hasDemo ? `<polygon points="562,${y + 6} 648,${y + 5} 644,${y + 31} 558,${y + 32}" fill="${isActive ? '#FFFFFF' : '#080808'}" stroke="${isActive ? '#FFFFFF' : '#E60012'}" stroke-width="1.5"/><text x="603" y="${y + 23}" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="11" font-weight="900" fill="${isActive ? '#080808' : '#FFFFFF'}" letter-spacing="0.6">LIVE DEMO</text>` : ''}
      <text x="720" y="${y + 25}" text-anchor="end" font-family="'Arial Black', Impact, sans-serif" font-size="17" font-weight="900" fill="${starColor}">★ ${stars}</text>
    </g>`;
  }).join('');

  const descLines = wrapText(topRepo.description, 32, 3);
  const descSvg = descLines.map((line, i) =>
    `<text x="790" y="${236 + i * 22}" font-family="'P5Regular', Arial, sans-serif" font-size="13.5" fill="#E0E0E0">${esc(line)}</text>`
  ).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 400" width="1100" height="400">
  ${defs}
  <rect width="1100" height="400" fill="#080808"/>
  <rect width="1100" height="400" fill="url(#p5-halftone)"/>
  <rect width="1100" height="400" fill="url(#p5-stripes)"/>
  <polygon points="0,0 1100,52 1100,0" fill="#E60012" opacity="0.35"/>
  <polygon points="0,400 1100,342 1100,400" fill="#E60012" opacity="0.28"/>

  <!-- Left Main Compendium-Style Missions Table -->
  <g>
    <polygon points="28,34 746,18 754,84 744,376 22,386 32,180" fill="#FFFFFF"/>
    <polygon points="35,41 739,26 746,86 737,369 29,378 39,180" fill="#080808"/>

    <!-- Top-left Slanted Title -->
    <polygon points="16,12 436,4 424,62 10,68" fill="#FFFFFF"/>
    <polygon points="22,18 428,10 418,56 16,62" fill="#080808"/>
    <polygon points="26,22 194,19 188,52 22,55" fill="#E60012"/>
    <text x="108" y="43" text-anchor="middle" font-family="'P5Headline', Impact, sans-serif" font-size="21" fill="#FFFFFF" letter-spacing="1.4">MISSIONS</text>
    <text x="208" y="44" font-family="'Arial Black', Impact, sans-serif" font-size="20" font-weight="900" fill="#FFFFFF" letter-spacing="1.5">COMPENDIUM</text>

    <!-- Top-right Count Badge -->
    <polygon points="546,14 756,8 750,52 540,56" fill="#FFFFFF"/>
    <polygon points="552,19 750,13 745,47 546,51" fill="#080808"/>
    <text x="648" y="38" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="14" font-weight="900" fill="#FFE600" letter-spacing="1.2">TARGETS: ${repos.length}</text>

    ${rowsSvg}
  </g>

  <!-- Right Side: Target Info / Result Panel -->
  <g>
    <polygon points="774,38 1078,24 1070,376 766,386" fill="#FFFFFF"/>
    <polygon points="780,45 1070,32 1063,369 773,379" fill="#080808"/>

    <!-- Result/Info Header -->
    <polygon points="764,20 960,12 952,56 758,62" fill="#E60012"/>
    <text x="858" y="44" text-anchor="middle" font-family="'P5Headline', Impact, sans-serif" font-size="21" fill="#FFFFFF" letter-spacing="1.6">TARGET</text>

    <image href="${p5rUri}" x="978" y="44" width="72" height="72" preserveAspectRatio="xMidYMid meet"/>

    <text x="790" y="102" font-family="'Arial Black', sans-serif" font-size="13" font-weight="900" fill="#E60012" letter-spacing="1.2">FEATURED // 01</text>
    <text x="790" y="132" font-family="'Arial Black', Impact, sans-serif" font-size="21" font-weight="900" fill="#FFFFFF" letter-spacing="0.8">${esc(topRepo.name.toUpperCase().slice(0, 18))}</text>

    <polygon points="790,148 912,145 908,173 786,176" fill="#FFE600"/>
    <text x="849" y="165" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="13" font-weight="900" fill="#080808" letter-spacing="0.8">${esc((topRepo.language || 'CODE').toUpperCase())}</text>

    <polygon points="922,145 1044,142 1040,170 918,173" fill="#171717" stroke="#FFFFFF" stroke-width="1.5"/>
    <text x="981" y="162" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="13" font-weight="900" fill="#FFFFFF" letter-spacing="0.8">★ ${topRepo.stargazers_count || 0} STARS</text>

    <line x1="790" y1="198" x2="1048" y2="192" stroke="#E60012" stroke-width="2"/>
    ${descSvg}

    <polygon points="790,324 1048,314 1044,352 786,360" fill="${topRepo.homepage ? '#E60012' : '#171717'}" stroke="#FFFFFF" stroke-width="1.5"/>
    <text x="917" y="341" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="13" font-weight="900" fill="#FFFFFF" letter-spacing="1.2">${topRepo.homepage ? 'STATUS // LIVE DEPLOYED' : 'STATUS // ACTIVE REPO'}</text>
  </g>
</svg>`;
}

function formatShortDate(iso, withYear = true) {
  if (!iso) return '-';
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const m = months[d.getUTCMonth()];
  const day = d.getUTCDate();
  return withYear ? `${m} ${day}, ${d.getUTCFullYear()}` : `${m} ${day}`;
}

function formatRange(start, end) {
  if (!start && !end) return 'NO ACTIVE STREAK';
  if (start === end) return formatShortDate(start, true);
  return `${formatShortDate(start, true)} - ${formatShortDate(end, true)}`;
}

function buildStreakSvg(streak) {
  const defs = getP5Defs();
  const cityUri = loadP5DataUri('city.png');
  const sparkleUri = loadP5DataUri('sparkle.png');
  const jokerSilhouetteUri = loadAssetDataUri('pngegg (1).png');
  const lightningUri = loadAssetDataUri('pngegg (4).png');
  const jokerIconUri = loadIconDataUri('jokericon.png');
  const total = streak.totalContributions ?? 0;
  const firstDate = streak.firstContribution ? `${formatShortDate(streak.firstContribution, true)} - PRESENT` : 'ALL TIME';
  const currLen = streak.currentStreak?.length ?? 0;
  const currRange = currLen > 0 ? formatRange(streak.currentStreak.start, streak.currentStreak.end) : 'NO STREAK TODAY';
  const longLen = streak.longestStreak?.length ?? 0;
  const longRange = longLen > 0 ? formatRange(streak.longestStreak.start, streak.longestStreak.end) : 'NO STREAK RECORDED';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 250" width="1100" height="250">
  ${defs}
  <rect width="1100" height="250" fill="#0E0507"/>
  <rect width="1100" height="250" fill="url(#p5-halftone-gold)"/>
  <rect width="1100" height="250" fill="url(#p5-stripes)"/>
  <image href="${cityUri}" x="0" y="110" width="1100" height="140" preserveAspectRatio="xMidYMax slice" opacity="0.32"/>
  <image href="${jokerSilhouetteUri}" x="40" y="26" width="440" height="210" preserveAspectRatio="xMidYMid meet" opacity="0.22">
    <animate attributeName="opacity" values="0.16;0.34;0.16" dur="2.8s" repeatCount="indefinite"/>
  </image>
  <image href="${lightningUri}" x="420" y="0" width="260" height="250" preserveAspectRatio="xMidYMid meet" opacity="0.3">
    <animate attributeName="opacity" values="0.2;0.5;0.2" dur="2.0s" repeatCount="indefinite"/>
  </image>
  <image href="${sparkleUri}" x="380" y="10" width="340" height="230" preserveAspectRatio="xMidYMid meet" opacity="0.28">
    <animate attributeName="opacity" values="0.18;0.52;0.18" dur="2.6s" repeatCount="indefinite"/>
  </image>
  <polygon points="0,205 1100,165 1100,250 0,250" fill="#E60012">
    <animate attributeName="opacity" values="0.16;0.34;0.16" dur="2.4s" repeatCount="indefinite"/>
  </polygon>

  <!-- Main Outer Jagged Frame -->
  <polygon points="24,34 1076,22 1082,125 1072,232 20,238 28,125" fill="#FFFFFF"/>
  <polygon points="31,41 1069,29 1074,125 1065,225 27,231 35,125" fill="#080808"/>

  <!-- Top-left Slanted Title Banner -->
  <polygon points="14,10 402,4 392,52 10,58" fill="#FFFFFF"/>
  <polygon points="19,15 396,9 387,47 15,52" fill="#080808"/>
  <polygon points="23,19 162,16 156,43 19,46" fill="#E60012"/>
  <text x="90" y="37" text-anchor="middle" font-family="'P5Headline', Impact, sans-serif" font-size="18" fill="#FFFFFF" letter-spacing="1.2">STREAK</text>
  <text x="174" y="37" font-family="'Arial Black', Impact, sans-serif" font-size="16" font-weight="900" fill="#FFFFFF" letter-spacing="1.4">CONTRIBUTION</text>
  <image href="${jokerIconUri}" x="350" y="11" width="38" height="38" preserveAspectRatio="xMidYMid meet"/>

  <!-- Panel 1: Total Contributions -->
  <g>
    <polygon points="50,74 366,68 360,210 44,214" fill="#141414" stroke="#FFFFFF" stroke-width="2"/>
    <polygon points="58,64 166,62 162,88 54,90" fill="#FFFFFF"/>
    <text x="110" y="81" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="12" font-weight="900" fill="#080808" letter-spacing="1">TOTAL</text>
    <text x="205" y="142" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="48" font-weight="900" fill="#FFFFFF">${esc(total)}</text>
    <text x="205" y="170" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="13" font-weight="900" fill="#E0E0E0" letter-spacing="1">TOTAL CONTRIBUTIONS</text>
    <text x="205" y="194" text-anchor="middle" font-family="'P5Regular', Arial, sans-serif" font-size="12" fill="#A8A8A8">${esc(firstDate)}</text>
  </g>

  <!-- Panel 2: Current Streak (Highlighted Red P5R Centerpiece) -->
  <g>
    <polygon points="384,56 716,52 710,216 378,220" fill="#E60012"/>
    <polygon points="392,64 708,60 702,208 386,212" fill="#080808" stroke="#FFFFFF" stroke-width="2.5"/>
    <polygon points="468,48 632,46 626,76 462,78" fill="#FFE600"/>
    <text x="547" y="67" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="13" font-weight="900" fill="#080808" letter-spacing="1.2">CURRENT STREAK</text>

    <!-- Stylized P5R Star/Ring behind number -->
    <circle cx="547" cy="126" r="34" fill="none" stroke="#E60012" stroke-width="5" class="p5-ring">
      <animate attributeName="r" values="32;37;32" dur="1.6s" repeatCount="indefinite"/>
      <animate attributeName="stroke-width" values="4;7;4" dur="1.6s" repeatCount="indefinite"/>
    </circle>
    <text x="547" y="141" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="42" font-weight="900" fill="#FFE600" class="p5-glow">
      <animate attributeName="opacity" values="1;0.6;1" dur="1.6s" repeatCount="indefinite"/>
      ${esc(currLen)}
    </text>
    <text x="547" y="178" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="12" font-weight="900" fill="#FFFFFF" letter-spacing="1">DAY STREAK</text>
    <text x="547" y="198" text-anchor="middle" font-family="'P5Regular', Arial, sans-serif" font-size="12" fill="#D4D4D4">${esc(currRange)}</text>
  </g>

  <!-- Panel 3: Longest Streak -->
  <g>
    <polygon points="734,68 1052,64 1046,208 728,212" fill="#141414" stroke="#FFFFFF" stroke-width="2"/>
    <polygon points="932,56 1042,54 1038,80 928,82" fill="#FFE600"/>
    <text x="985" y="73" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="12" font-weight="900" fill="#080808" letter-spacing="1">RECORD</text>
    <text x="890" y="142" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="48" font-weight="900" fill="#FFFFFF">${esc(longLen)}</text>
    <text x="890" y="170" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="13" font-weight="900" fill="#E0E0E0" letter-spacing="1">LONGEST STREAK</text>
    <text x="890" y="194" text-anchor="middle" font-family="'P5Regular', Arial, sans-serif" font-size="12" fill="#A8A8A8">${esc(longRange)}</text>
  </g>
</svg>`;
}

function shortDesc(text, max = 72) {
  const s = String(text || 'No description provided yet.').replace(/\s+/g, ' ').trim();
  return s.length > max ? `${s.slice(0, max - 3)}...` : s;
}

function makeP5PillSvg({ leftText, rightText, leftBg = '#E60012', rightBg = '#080808', border = '#FFFFFF', leftColor = '#FFFFFF', rightColor = '#FFFFFF', height = 22 }) {
  const charW = 7.4;
  const lw = leftText ? Math.max(26, Math.round(leftText.length * charW + 14)) : 0;
  const rw = rightText ? Math.max(36, Math.round(rightText.length * charW + 16)) : 0;
  const w = lw + rw + 10;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${height}" width="${w}" height="${height}">
  <polygon points="4,1 ${w - 1},0 ${w - 4},${height - 1} 1,${height}" fill="${border}"/>
  <polygon points="6,3 ${w - 3},2 ${w - 6},${height - 3} 3,${height - 2}" fill="${rightBg}"/>
  ${leftText ? `<polygon points="6,3 ${lw + 4},2 ${lw + 1},${height - 3} 3,${height - 2}" fill="${leftBg}"/>
  <text x="${Math.round(lw / 2) + 3}" y="${height - 7}" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="10" font-weight="900" fill="${leftColor}">${esc(leftText)}</text>` : ''}
  ${rightText ? `<text x="${lw + Math.round(rw / 2) + 5}" y="${height - 7}" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="10" font-weight="900" fill="${rightColor}" letter-spacing="0.4">${esc(rightText)}</text>` : ''}
</svg>`;
}

function updateReadmeMissions(repos) {
  const readmePath = path.resolve(process.cwd(), 'README.md');
  if (!fs.existsSync(readmePath)) return;
  const content = fs.readFileSync(readmePath, 'utf8');
  const startMarker = '<!-- MISSIONS:START -->';
  const endMarker = '<!-- MISSIONS:END -->';
  if (!content.includes(startMarker) || !content.includes(endMarker)) return;

  const defs = getP5Defs();
  const p5rUri = loadIconDataUri('p5r.png');
  const daggerUri = loadAssetDataUri('pngegg.png');
  const jokerIconUri = loadIconDataUri('jokericon.png');
  const featured = repos.slice(0, 5);

  const topSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 64" width="1100" height="64">
  ${defs}
  <rect width="1100" height="64" fill="#0B0708"/>
  <rect width="1100" height="64" fill="url(#p5-stripes-red)"/>
  <polygon points="0,42 1100,16 1100,64 0,64" fill="#E60012">
    <animate attributeName="opacity" values="0.14;0.32;0.14" dur="2.2s" repeatCount="indefinite"/>
  </polygon>
  <polygon points="14,10 464,4 452,56 10,60" fill="#FFFFFF"/>
  <polygon points="19,15 456,9 446,51 15,55" fill="#080808"/>
  <polygon points="23,19 194,16 188,48 19,50" fill="#E60012"/>
  <text x="107" y="39" text-anchor="middle" font-family="'P5Headline', Impact, sans-serif" font-size="20" fill="#FFFFFF" letter-spacing="1.4">MISSIONS</text>
  <text x="208" y="40" font-family="'P5Regular', 'Arial Black', sans-serif" font-size="20" font-weight="900" fill="#FFFFFF" letter-spacing="1.4">COMPENDIUM</text>
  <image href="${jokerIconUri}" x="404" y="10" width="40" height="40" preserveAspectRatio="xMidYMid meet"/>
  <g>
    <animateTransform attributeName="transform" type="translate" values="0,0; -3,-3; 0,0" dur="2.2s" repeatCount="indefinite"/>
    <image href="${daggerUri}" x="688" y="6" width="52" height="52" preserveAspectRatio="xMidYMid meet" transform="rotate(-14 714 32)"/>
  </g>
  <polygon points="754,12 996,6 990,50 748,54" fill="#FFFFFF"/>
  <polygon points="760,17 990,11 985,45 754,49" fill="#080808"/>
  <text x="872" y="36" text-anchor="middle" font-family="'P5Regular', 'Arial Black', sans-serif" font-size="15" font-weight="900" fill="#FFE600" letter-spacing="1.2">TARGETS: ${repos.length}</text>
  <image href="${p5rUri}" x="1014" y="6" width="52" height="52" preserveAspectRatio="xMidYMid meet" class="p5-float">
    <animateTransform attributeName="transform" type="translate" values="0,0; 0,-5; 0,0" dur="2.2s" repeatCount="indefinite"/>
  </image>
</svg>`;
  fs.writeFileSync(path.join(ASSETS_DIR, 'missions-top.svg'), topSvg, 'utf8');

  const rowLines = featured.map((repo, idx) => {
    const num = String(idx + 1).padStart(2, '0');
    const name = repo.name.toUpperCase().slice(0, 22);
    const desc = esc(shortDesc(repo.description, 58));
    const lang = (repo.language || 'CODE').toUpperCase().slice(0, 10);
    const stars = repo.stargazers_count || 0;
    const hasDemo = Boolean(repo.homepage);
    const isFirst = idx === 0;

    const border = isFirst ? '#FFE600' : '#FFFFFF';
    const bg = isFirst ? '#E60012' : '#0B0B0B';
    const pillBg = isFirst ? '#080808' : '#E60012';
    const numColor = isFirst ? '#FFE600' : '#FFFFFF';
    const dotColor = isFirst ? '#FFE600' : '#E60012';
    const descColor = isFirst ? '#FFE8EA' : '#BDBDBD';
    const starColor = isFirst ? '#FFFFFF' : '#FFE600';

    const repoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 825 58" width="825" height="58" preserveAspectRatio="none">
  ${defs}
  <rect width="825" height="58" fill="#0B0708"/>
  <rect width="825" height="58" fill="url(#p5-stripes-red)"/>
  <polygon points="16,4 825,2 825,54 10,56" fill="${border}">
    ${isFirst ? `<animate attributeName="opacity" values="1;0.55;1" dur="1.4s" repeatCount="indefinite"/>` : ''}
  </polygon>
  <polygon points="20,7 825,5 825,51 14,53" fill="${bg}"/>
  <polygon points="34,14 140,12 135,44 30,46" fill="${pillBg}"/>
  <text x="85" y="34" text-anchor="middle" font-family="'P5Regular', 'Arial Black', sans-serif" font-size="12" font-weight="900" fill="#FFFFFF" letter-spacing="0.6">${esc(lang)}</text>
  <text x="156" y="29" font-family="'P5Regular', 'Arial Black', sans-serif" font-size="17" font-weight="900" fill="${numColor}">${num}</text>
  <circle cx="190" cy="23" r="3" fill="${dotColor}"/>
  <text x="204" y="29" font-family="'P5Regular', 'Arial Black', sans-serif" font-size="17" font-weight="900" fill="#FFFFFF" letter-spacing="0.6">${esc(name)}</text>
  <text x="204" y="45" font-family="'P5Regular', Arial, sans-serif" font-size="11.5" fill="${descColor}">${desc}</text>
  <text x="802" y="35" text-anchor="end" font-family="'P5Regular', 'Arial Black', sans-serif" font-size="17" font-weight="900" fill="${starColor}">★ ${stars}</text>
</svg>`;

    const actionSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 275 58" width="275" height="58" preserveAspectRatio="none">
  ${defs}
  <rect width="275" height="58" fill="#0B0708"/>
  <rect width="275" height="58" fill="url(#p5-stripes-red)"/>
  <polygon points="0,2 262,0 256,52 0,54" fill="${border}"/>
  <polygon points="0,5 258,3 252,49 0,51" fill="${bg}"/>
  ${hasDemo
    ? `<polygon points="18,12 238,10 233,44 14,46" fill="${isFirst ? '#FFE600' : '#E60012'}" stroke="#FFFFFF" stroke-width="1.5"${isFirst ? ' class="p5-glow"' : ''}>
         <animate attributeName="opacity" values="1;0.65;1" dur="1.4s" repeatCount="indefinite"/>
       </polygon>
       <text x="126" y="33" text-anchor="middle" font-family="'P5Regular', 'Arial Black', sans-serif" font-size="13" font-weight="900" fill="${isFirst ? '#080808' : '#FFFFFF'}" letter-spacing="0.8">LIVE DEMO ↗</text>`
    : `<polygon points="18,12 238,10 233,44 14,46" fill="#171717" stroke="#FFFFFF" stroke-width="1.5"/>
       <text x="126" y="33" text-anchor="middle" font-family="'P5Regular', 'Arial Black', sans-serif" font-size="13" font-weight="900" fill="#FFFFFF" letter-spacing="0.8">VIEW REPO ↗</text>`}
</svg>`;

    fs.writeFileSync(path.join(ASSETS_DIR, `mission-${num}-repo.svg`), repoSvg, 'utf8');
    fs.writeFileSync(path.join(ASSETS_DIR, `mission-${num}-action.svg`), actionSvg, 'utf8');

    const actionUrl = hasDemo ? repo.homepage : repo.html_url;
    const actionAlt = hasDemo ? 'Live Demo' : 'View Repo';

    return `<a href="${repo.html_url}"><img src="./assets/mission-${num}-repo.svg" width="75%" alt="${esc(name)}" /></a><a href="${actionUrl}"><img src="./assets/mission-${num}-action.svg" width="25%" alt="${actionAlt}" /></a>`;
  }).join('<br/>\n  ');

  const block = `${startMarker}
<p align="center">
  <a href="#_"><img src="./assets/missions-top.svg" width="100%" alt="Phantom Missions Compendium" /></a><br/>
  ${rowLines}
</p>
${endMarker}`;

  const updated = content.replace(new RegExp(`${startMarker}[\\s\\S]*?${endMarker}`), block);
  fs.writeFileSync(readmePath, updated, 'utf8');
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

  updateReadmeMissions(featured);

  let streakData = { totalContributions: 0, firstContribution: '', currentStreak: { length: 0 }, longestStreak: { length: 0 } };
  try {
    streakData = await fetchJson(`https://streak-stats.demolab.com/?user=${USERNAME}&type=json`);
  } catch (err) {
    console.warn(`Warning: failed to fetch streak stats (${err.message}), using fallback.`);
  }
  fs.writeFileSync(path.join(ASSETS_DIR, 'card-streak.svg'), buildStreakSvg(streakData), 'utf8');

  console.log(`Updated profile SVGs for ${USERNAME}: ${user.public_repos} repos, ${totalStars} stars, ${totalForks} forks, ${streakData.totalContributions} contributions.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
