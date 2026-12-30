import fs from 'node:fs';
import path from 'node:path';
import { esc, getP5Defs, loadAssetDataUri, loadIconDataUri, loadP5DataUri } from './p5-theme.mjs';

const ASSETS_DIR = path.resolve(process.cwd(), 'assets');

function buildAboutSvg() {
  const defs = getP5Defs();
  const jokerBustUri = loadAssetDataUri('pngegg (5).png');
  const lightningUri = loadAssetDataUri('pngegg (4).png');
  const daggerUri = loadAssetDataUri('pngegg.png');
  const slashUri = loadAssetDataUri('pngegg (3).png');
  const jokerIconUri = loadIconDataUri('jokericon.png');
  const basedInUri = loadIconDataUri('basedinicon.png');
  const p5rUri = loadIconDataUri('p5r.png');
  const discordUri = loadIconDataUri('discordicon.png');
  const cityUri = loadP5DataUri('city.png');
  const sparkleUri = loadP5DataUri('sparkle.png');

  const rows = [
    { tag: 'ROLE', num: '01', label: 'Web Interfaces / UI-UX Explorer', right: 'ACTIVE', style: 'red' },
    { tag: 'LEARN', num: '02', label: 'HTML5, CSS3, JS, C, Python', right: 'CORE', style: 'dark' },
    { tag: 'FOCUS', num: '03', label: 'Clean Code / Interactive Web', right: 'PRIORITY', style: 'yellow' },
    { tag: 'BUILD', num: '04', label: 'Discord Bots (RPG, Economy)', right: 'ONLINE', style: 'alt' },
    { tag: 'STACK', num: '05', label: 'Git, GitHub Pages, Actions', right: 'SYNCED', style: 'dark' },
    { tag: 'GOAL', num: '06', label: 'Ship Real Public Projects', right: '100%', style: 'alt' },
  ];

  const rowsSvg = rows.map((r, i) => {
    const y = 104 + i * 48;
    const isRed = r.style === 'red';
    const isYellow = r.style === 'yellow';
    const isAlt = r.style === 'alt';

    let bgPoly = '';
    let tagBg = '#FFFFFF';
    let tagText = '#080808';
    let numColor = '#FFFFFF';
    let dotColor = '#E60012';
    let textColor = '#FFFFFF';
    let rightColor = '#E0E0E0';

    if (isRed) {
      bgPoly = `<polygon points="22,${y - 4} 756,${y - 10} 748,${y + 34} 16,${y + 40}" fill="#E60012"/>`;
      tagBg = '#080808';
      tagText = '#FFFFFF';
      numColor = '#FFE600';
      dotColor = '#FFE600';
      textColor = '#FFFFFF';
      rightColor = '#FFFFFF';
    } else if (isYellow) {
      bgPoly = `<polygon points="22,${y - 4} 756,${y - 10} 748,${y + 34} 16,${y + 40}" fill="#FFE600"/>`;
      tagBg = '#080808';
      tagText = '#FFE600';
      numColor = '#080808';
      dotColor = '#E60012';
      textColor = '#080808';
      rightColor = '#080808';
    } else {
      const fill = isAlt ? '#151515' : '#0B0B0B';
      bgPoly = `<polygon points="44,${y - 2} 738,${y - 6} 734,${y + 34} 40,${y + 38}" fill="${fill}"/>
      <line x1="44" y1="${y + 37}" x2="734" y2="${y + 33}" stroke="#2D2D2D" stroke-width="1.5"/>`;
    }

    return `
    <g${isRed || isYellow ? ' class="p5-row-active"' : ''}>
      ${isRed || isYellow ? `<animateTransform attributeName="transform" type="translate" values="0,0; 8,0; 0,0" dur="1.8s" repeatCount="indefinite"/>` : ''}
      ${bgPoly}
      <polygon points="50,${y + 4} 126,${y + 2} 122,${y + 28} 46,${y + 30}" fill="${tagBg}"/>
      <text x="86" y="${y + 21}" text-anchor="middle" font-family="'Arial Black', 'P5Regular', sans-serif" font-size="13" font-weight="900" fill="${tagText}" letter-spacing="0.8">${esc(r.tag)}</text>
      <text x="144" y="${y + 22}" font-family="'Arial Black', Impact, sans-serif" font-size="16" font-weight="900" fill="${numColor}">${esc(r.num)}</text>
      <circle cx="178" cy="${y + 16}" r="3" fill="${dotColor}"/>
      <text x="194" y="${y + 22}" font-family="'P5Regular', 'Segoe UI', Arial, sans-serif" font-size="16" font-weight="700" fill="${textColor}">${esc(r.label)}</text>
      <text x="720" y="${y + 22}" text-anchor="end" font-family="'Arial Black', sans-serif" font-size="14" font-weight="900" fill="${rightColor}" letter-spacing="1">${esc(r.right)}</text>
    </g>`;
  }).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 430" width="1100" height="430">
  ${defs}
  <defs>
    <clipPath id="joker-cutin-clip">
      <polygon points="784,22 1068,14 1054,230 770,238"/>
    </clipPath>
  </defs>
  <rect width="1100" height="430" fill="#0B0709"/>
  <rect width="1100" height="430" fill="url(#p5-stripes)"/>

  <!-- Dynamic background crimson & white shards + P5 City Skyline + Lightning/Slash -->
  <image href="${cityUri}" x="0" y="250" width="1100" height="180" preserveAspectRatio="xMidYMax slice" opacity="0.38"/>
  <image href="${slashUri}" x="540" y="-20" width="560" height="240" preserveAspectRatio="xMidYMid slice" opacity="0.16"/>
  <image href="${sparkleUri}" x="740" y="0" width="360" height="240" preserveAspectRatio="xMidYMid meet" opacity="0.35">
    <animate attributeName="opacity" values="0.2;0.55;0.2" dur="2.8s" repeatCount="indefinite"/>
  </image>
  <polygon points="0,360 1100,290 1100,430 0,430" fill="#E60012" class="p5-shimmer">
    <animate attributeName="opacity" values="0.14;0.38;0.14" dur="2.2s" repeatCount="indefinite"/>
  </polygon>
  <polygon points="680,0 1100,0 1100,210 740,170" fill="#E60012" opacity="0.88"/>
  <polygon points="730,0 1100,0 1100,150 780,120" fill="#080808" opacity="0.38"/>
  <image href="${lightningUri}" x="745" y="-10" width="350" height="270" preserveAspectRatio="xMidYMid meet" opacity="0.9">
    <animate attributeName="opacity" values="0.65;1;0.65" dur="1.9s" repeatCount="indefinite"/>
  </image>

  <!-- Main Jagged P5R Table Container (Left) -->
  <g>
    <polygon points="28,36 746,20 756,82 744,398 22,408 32,190" fill="#FFFFFF"/>
    <polygon points="36,44 738,29 746,84 736,390 30,399 40,190" fill="#080808"/>

    <!-- Top-left Slanted Title Banner -->
    <polygon points="16,12 430,4 418,64 10,70" fill="#FFFFFF"/>
    <polygon points="22,18 422,10 412,58 16,64" fill="#080808"/>
    <polygon points="26,22 204,18 198,54 22,57" fill="#E60012"/>
    <text x="112" y="45" text-anchor="middle" font-family="'P5Headline', Impact, sans-serif" font-size="22" fill="#FFFFFF" letter-spacing="1.5">CONFIDANT</text>
    <text x="218" y="46" font-family="'Arial Black', Impact, sans-serif" font-size="22" font-weight="900" fill="#FFFFFF" letter-spacing="2">JFIRNAND</text>
    <image href="${jokerIconUri}" x="366" y="13" width="44" height="44" preserveAspectRatio="xMidYMid meet"/>

    <!-- Top-right Base Badge -->
    <polygon points="496,14 756,8 750,54 490,58" fill="#FFFFFF"/>
    <polygon points="502,19 750,13 745,49 496,53" fill="#080808"/>
    <image href="${basedInUri}" x="510" y="16" width="30" height="30" preserveAspectRatio="xMidYMid meet"/>
    <text x="548" y="38" font-family="'Arial Black', sans-serif" font-size="14" font-weight="900" fill="#FFFFFF" letter-spacing="1.2">BASE: INDONESIA</text>

    <!-- Table Rows -->
    ${rowsSvg}
    <image href="${discordUri}" x="615" y="252" width="24" height="24" preserveAspectRatio="xMidYMid meet"/>
  </g>

  <!-- Right Side: P5R Phantom Thief Cut-In Portrait + Info Box -->
  <g>
    <!-- Skewed P5R Cut-In Frame -->
    <polygon points="776,16 1076,8 1062,236 762,244" fill="#FFFFFF"/>
    <polygon points="781,20 1071,12 1057,232 767,240" fill="#080808"/>
    <polygon points="784,22 1068,14 1054,230 770,238" fill="#E60012"/>
    <polygon points="784,22 1068,14 1054,230 770,238" fill="url(#p5-halftone)"/>
    <polygon points="784,125 1062,102 1054,230 770,238" fill="#080808" opacity="0.88"/>
    <g clip-path="url(#joker-cutin-clip)">
      <g>
        <animateTransform attributeName="transform" type="translate" values="0,0; 0,-5; 0,0" dur="2.6s" repeatCount="indefinite"/>
        <image href="${jokerBustUri}" x="774" y="14" width="290" height="236" preserveAspectRatio="xMidYMin slice"/>
      </g>
    </g>
    <!-- Dagger Accent -->
    <g>
      <animateTransform attributeName="transform" type="translate" values="0,0; -3,-3; 0,0" dur="2.4s" repeatCount="indefinite"/>
      <image href="${daggerUri}" x="1018" y="168" width="66" height="66" preserveAspectRatio="xMidYMid meet" transform="rotate(-14 1051 201)"/>
    </g>

    <!-- Info Panel -->
    <polygon points="774,254 1078,242 1070,398 766,408" fill="#FFFFFF"/>
    <polygon points="780,260 1070,249 1063,391 773,401" fill="#080808"/>
    <polygon points="766,242 894,237 886,277 762,281" fill="#E60012"/>
    <text x="826" y="266" text-anchor="middle" font-family="'P5Headline', Impact, sans-serif" font-size="21" fill="#FFFFFF" letter-spacing="2">INFO</text>

    <text x="794" y="304" font-family="'Arial Black', Impact, sans-serif" font-size="16" font-weight="900" fill="#FFE600" letter-spacing="1">PHANTOM DEVELOPER</text>
    <text x="794" y="330" font-family="'P5Regular', Arial, sans-serif" font-size="13.5" fill="#FFFFFF">Building web UIs, Discord bots,</text>
    <text x="794" y="350" font-family="'P5Regular', Arial, sans-serif" font-size="13.5" fill="#D4D4D4">and sharpening fundamentals</text>
    <text x="794" y="370" font-family="'P5Regular', Arial, sans-serif" font-size="13.5" fill="#D4D4D4">one commit at a time.</text>

    <image href="${p5rUri}" x="1004" y="332" width="54" height="54" preserveAspectRatio="xMidYMid meet" class="p5-float">
      <animateTransform attributeName="transform" type="translate" values="0,0; 0,-5; 0,0" dur="2.2s" repeatCount="indefinite"/>
    </image>
  </g>
</svg>`;
}

function buildWhoSvg() {
  const defs = getP5Defs();
  const jokerOnlyUri = loadAssetDataUri('pngegg (5).png');
  const slashUri = loadAssetDataUri('pngegg (3).png');
  const musicUri = loadIconDataUri('musicnote.png');
  const movieUri = loadIconDataUri('movieicon.png');
  const p5rUri = loadIconDataUri('p5r.png');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 270" width="1100" height="270">
  ${defs}
  <defs>
    <clipPath id="who-char-clip">
      <polygon points="24,20 200,14 190,248 14,254"/>
    </clipPath>
  </defs>
  <rect width="1100" height="270" fill="#080808"/>
  <rect width="1100" height="270" fill="url(#p5-halftone)"/>
  <rect width="1100" height="270" fill="url(#p5-stripes)"/>

  <!-- Dynamic Crimson Slash & Speed Accent -->
  <polygon points="0,210 1100,162 1100,270 0,270" fill="#E60012">
    <animate attributeName="opacity" values="0.16;0.34;0.16" dur="2.4s" repeatCount="indefinite"/>
  </polygon>
  <polygon points="560,0 1100,0 1100,95 620,62" fill="#E60012">
    <animate attributeName="opacity" values="0.12;0.28;0.12" dur="3.0s" repeatCount="indefinite"/>
  </polygon>
  <image href="${slashUri}" x="640" y="-10" width="460" height="190" preserveAspectRatio="xMidYMid slice" opacity="0.14">
    <animate attributeName="opacity" values="0.10;0.24;0.10" dur="2.6s" repeatCount="indefinite"/>
  </image>

  <!-- Persona 5 Single Character Frame (Left - Full Headroom, No Clipping) -->
  <g>
    <polygon points="18,14 206,8 196,254 8,260" fill="#FFFFFF"/>
    <polygon points="22,18 202,12 192,250 12,256" fill="#080808"/>
    <polygon points="24,20 200,14 190,248 14,254" fill="#E60012"/>
    <polygon points="24,20 200,14 190,248 14,254" fill="url(#p5-halftone)"/>
    <g clip-path="url(#who-char-clip)">
      <g>
        <animateTransform attributeName="transform" type="translate" values="0,0; 0,-3; 0,0" dur="2.8s" repeatCount="indefinite"/>
        <image href="${jokerOnlyUri}" x="14" y="26" width="186" height="226" preserveAspectRatio="xMidYMax meet"/>
      </g>
    </g>
  </g>

  <!-- Authentic P5R Speech Bubble with Single Sharp Tail -->
  <g>
    <!-- Outer White Speech Bubble + Single Tail -->
    <polygon points="236,42 1082,26 1072,238 228,248 232,158 186,138 234,122" fill="#FFFFFF"/>
    <!-- Inner Black Speech Bubble + Single Tail -->
    <polygon points="243,48 1075,33 1066,231 235,241 239,153 200,138 241,127" fill="#080808"/>

    <!-- Speaker Nameplate (Wide Padding, Nothing Clipped) -->
    <polygon points="224,14 516,8 504,58 214,64" fill="#FFFFFF"/>
    <polygon points="229,19 510,13 499,53 220,58" fill="#080808"/>
    <polygon points="233,23 380,20 373,49 225,52" fill="#E60012"/>
    <text x="304" y="42" text-anchor="middle" font-family="'P5Headline', Impact, sans-serif" font-size="19" fill="#FFFFFF" letter-spacing="1.4">JFIRNAND</text>
    <polygon points="396,26 401,34 410,35 403,41 405,50 396,45 387,50 389,41 382,35 391,34" fill="#FFE600"/>
    <text x="454" y="42" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="13" font-weight="900" fill="#FFE600" letter-spacing="1.2">LV.MAX</text>

    <!-- Highlighted Quote Bar -->
    <polygon points="256,74 1046,64 1042,102 252,112" fill="#E60012"/>
    <text x="272" y="95" font-family="'Arial Black', 'P5Regular', sans-serif" font-size="14" font-weight="900" fill="#FFFFFF" letter-spacing="0.4">"A developer who keeps learning, building, and turning ideas into real projects."</text>

    <!-- Dialogue Body -->
    <text x="266" y="138" font-family="'P5Regular', 'Segoe UI', Arial, sans-serif" font-size="15" font-weight="700" fill="#FFFFFF">Hi, I'm Jonathan Firnand Firdaus (JFIRNAND), a developer based in Indonesia.</text>
    <text x="266" y="164" font-family="'P5Regular', 'Segoe UI', Arial, sans-serif" font-size="14.5" fill="#D4D4D4">I focus on web development, UI/UX prototyping, and building Discord bots.</text>
    <text x="266" y="188" font-family="'P5Regular', 'Segoe UI', Arial, sans-serif" font-size="14.5" fill="#D4D4D4">I like experimenting with new tools and turning ideas into working projects.</text>

    <!-- Bottom-Right Interest Icons, P5R Seal & Blinking Dialogue Advance Arrow -->
    <image href="${musicUri}" x="896" y="196" width="26" height="26" preserveAspectRatio="xMidYMid meet" opacity="0.9"/>
    <image href="${movieUri}" x="930" y="196" width="26" height="26" preserveAspectRatio="xMidYMid meet" opacity="0.9"/>
    <image href="${p5rUri}" x="970" y="184" width="44" height="44" preserveAspectRatio="xMidYMid meet" class="p5-float">
      <animateTransform attributeName="transform" type="translate" values="0,0; 0,-4; 0,0" dur="2.2s" repeatCount="indefinite"/>
    </image>
    <polygon points="1028,200 1048,200 1038,216" fill="#FFE600">
      <animate attributeName="opacity" values="1;0.2;1" dur="1s" repeatCount="indefinite"/>
    </polygon>
  </g>
</svg>`;
}

fs.mkdirSync(ASSETS_DIR, { recursive: true });
fs.writeFileSync(path.join(ASSETS_DIR, 'card-about.svg'), buildAboutSvg(), 'utf8');
fs.writeFileSync(path.join(ASSETS_DIR, 'card-who.svg'), buildWhoSvg(), 'utf8');
console.log('Generated assets/card-about.svg and assets/card-who.svg');
