import fs from 'node:fs';
import path from 'node:path';
import { esc, getP5Defs, loadAssetDataUri, loadIconDataUri, loadP5DataUri } from './p5-theme.mjs';
import { textToPath, measureText, multilineToPath } from './font-paths.mjs';

const ASSETS_DIR = path.resolve(process.cwd(), 'assets');

function buildAboutSvg() {
  const defs = getP5Defs();
  const jokerBustUri = loadAssetDataUri('pngegg (5).png');
  const lightningUri = loadAssetDataUri('pngegg (4).png');
  const daggerUri    = loadAssetDataUri('pngegg.png');
  const slashUri     = loadAssetDataUri('pngegg (3).png');
  const p5BarTopUri  = loadP5DataUri('p5-bar-top.png');
  const p5BarBotUri  = loadP5DataUri('p5-bar-bottom.png');
  const jokerIconUri = loadIconDataUri('jokericon.png');
  const basedInUri   = loadIconDataUri('basedinicon.png');
  const p5rUri       = loadIconDataUri('p5r.png');
  const discordUri   = loadIconDataUri('discordicon.png');
  const cityUri      = loadP5DataUri('city.png');
  const sparkleUri   = loadP5DataUri('sparkle.png');

  const rows = [
    { tag: 'ROLE',  num: '01', label: 'Web Interfaces / UI-UX Explorer', right: 'ACTIVE',   style: 'red'    },
    { tag: 'LEARN', num: '02', label: 'HTML5, CSS3, JS, C, Python',       right: 'CORE',     style: 'dark'   },
    { tag: 'FOCUS', num: '03', label: 'Clean Code / Interactive Web',     right: 'PRIORITY', style: 'yellow' },
    { tag: 'BUILD', num: '04', label: 'Discord Bots (RPG, Economy)',      right: 'ONLINE',   style: 'alt'    },
    { tag: 'STACK', num: '05', label: 'Git, GitHub Pages, Actions',       right: 'SYNCED',   style: 'dark'   },
    { tag: 'GOAL',  num: '06', label: 'Ship Real Public Projects',        right: '100%',     style: 'alt'    },
  ];

  const rowsSvg = rows.map((r, i) => {
    const y = 104 + i * 48;
    const isRed = r.style === 'red';
    const isYellow = r.style === 'yellow';
    const isAlt = r.style === 'alt';

    let bgPoly = '';
    let tagBg = '#FFFFFF'; let tagText = '#080808';
    let numFill = '#FFFFFF'; let dotFill = '#E60012';
    let textFill = '#FFFFFF'; let rightFill = '#E0E0E0';

    if (isRed) {
      bgPoly = `<polygon points="22,${y-4} 756,${y-10} 748,${y+34} 16,${y+40}" fill="#E60012"/>`;
      tagBg = '#080808'; tagText = '#FFFFFF'; numFill = '#FFE600'; dotFill = '#FFE600'; textFill = '#FFFFFF'; rightFill = '#FFFFFF';
    } else if (isYellow) {
      bgPoly = `<polygon points="22,${y-4} 756,${y-10} 748,${y+34} 16,${y+40}" fill="#FFE600"/>`;
      tagBg = '#080808'; tagText = '#FFE600'; numFill = '#080808'; dotFill = '#E60012'; textFill = '#080808'; rightFill = '#080808';
    } else {
      const fill = isAlt ? '#151515' : '#0B0B0B';
      bgPoly = `<polygon points="44,${y-2} 738,${y-6} 734,${y+34} 40,${y+38}" fill="${fill}"/>
      <line x1="44" y1="${y+37}" x2="734" y2="${y+33}" stroke="#2D2D2D" stroke-width="1.5"/>`;
    }

    // TAG label (small, inside pill) — P5Regular
    const tagPath = textToPath(r.tag, { font:'regular', size:12, x:86, y:y+21, fill:tagText, anchor:'middle' });
    // Row number — P5Headline
    const numPath = textToPath(r.num, { font:'regular', size:17, x:144, y:y+22, fill:numFill });
    // Row label — P5Regular
    const labelPath = textToPath(r.label, { font:'regular', size:15, x:194, y:y+22, fill:textFill });
    // Right status — P5Headline
    const rightPath = textToPath(r.right, { font:'regular', size:14, x:720, y:y+22, fill:rightFill, anchor:'right', letterSpacing:0.8 });

    return `
    <g${isRed || isYellow ? ' class="p5-row-active"' : ''}>
      ${isRed || isYellow ? `<animateTransform attributeName="transform" type="translate" values="0,0; 8,0; 0,0" dur="1.8s" repeatCount="indefinite"/>` : ''}
      ${bgPoly}
      <polygon points="50,${y+4} 126,${y+2} 122,${y+28} 46,${y+30}" fill="${tagBg}"/>
      ${tagPath}
      ${numPath}
      <circle cx="178" cy="${y+16}" r="3" fill="${dotFill}"/>
      ${labelPath}
      ${rightPath}
    </g>`;
  }).join('');

  // Title banner text — 3 clear zones, no overlap
  // Zone 1: CONFIDANT pill (kiri, x:16–220)
  const titlePath1 = textToPath('CONFIDANT', {
    font:'regular', size:20, x:120, y:46,
    fill:'#FFFFFF', anchor:'middle', letterSpacing:2,
  });
  // Zone 2: JFIRNAND (tengah, x:240–460)
  const titlePath2 = textToPath('JFIRNAND', {
    font:'regular', size:20, x:342, y:46,
    fill:'#FFFFFF', anchor:'middle', letterSpacing:2,
  });
  // Zone 3: BASE: INDONESIA (kanan, x:490–740)
  const basePath = textToPath('BASE: INDONESIA', {
    font:'regular', size:13, x:620, y:38,
    fill:'#FFFFFF', anchor:'middle', letterSpacing:1.2,
  });
  // Info panel
  const infoTitle = textToPath('INFO',   { font:'regular', size:21, x:826, y:266, fill:'#FFFFFF', anchor:'middle', letterSpacing:2 });
  const infoRole  = textToPath('PHANTOM DEVELOPER', { font:'regular', size:16, x:794, y:304, fill:'#FFE600', letterSpacing:1 });
  const infoLine1 = textToPath('Building web UIs, Discord bots,',  { font:'regular', size:13, x:794, y:330, fill:'#FFFFFF' });
  const infoLine2 = textToPath('and sharpening fundamentals',      { font:'regular', size:13, x:794, y:350, fill:'#D4D4D4' });
  const infoLine3 = textToPath('one commit at a time.',            { font:'regular', size:13, x:794, y:370, fill:'#D4D4D4' });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 430" width="1100" height="430">
  ${defs}
  <defs>
    <clipPath id="joker-cutin-clip">
      <polygon points="784,22 1068,14 1054,230 770,238"/>
    </clipPath>
  </defs>
  <rect width="1100" height="430" fill="#0B0709"/>
  <rect width="1100" height="430" fill="url(#p5-stripes)"/>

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

  <!-- Main table container -->
  <g>
    <polygon points="28,36 746,20 756,82 744,398 22,408 32,190" fill="#FFFFFF"/>
    <polygon points="36,44 738,29 746,84 736,390 30,399 40,190" fill="#080808"/>

    <!-- ── HEADER BANNER: 3 clear zones ── -->
    <!-- Full banner background from P5 bar asset -->
    <image href="${p5BarTopUri}" x="28" y="22" width="720" height="56" preserveAspectRatio="none" opacity="0.85"/>

    <!-- Zone 1: CONFIDANT red pill (left, 28–230) -->
    <polygon points="30,24 232,20 224,70 26,74" fill="#E60012"/>
    <polygon points="30,24 232,20 224,70 26,74" fill="none" stroke="#FFFFFF" stroke-width="1.5"/>
    ${titlePath1}

    <!-- Vertical divider between zones -->
    <polygon points="236,24 242,24 240,70 234,70" fill="#FFFFFF" opacity="0.5"/>

    <!-- Zone 2: JFIRNAND (center, 248–456) -->
    <polygon points="246,24 458,20 452,70 240,74" fill="#080808" opacity="0.6"/>
    ${titlePath2}

    <!-- Vertical divider -->
    <polygon points="460,24 466,24 462,70 456,70" fill="#FFFFFF" opacity="0.5"/>

    <!-- Zone 3: BASE badge (right, 468–742) -->
    <polygon points="468,24 740,20 736,70 464,74" fill="#080808" opacity="0.5"/>
    <image href="${basedInUri}" x="474" y="30" width="26" height="26" preserveAspectRatio="xMidYMid meet"/>
    ${basePath}

    <!-- Joker icon — far right of header, outside the 3 zones -->
    <image href="${jokerIconUri}" x="700" y="22" width="40" height="40" preserveAspectRatio="xMidYMid meet"/>

    ${rowsSvg}
    <image href="${discordUri}" x="615" y="252" width="24" height="24" preserveAspectRatio="xMidYMid meet"/>
  </g>

  <!-- Right cut-in portrait -->
  <g>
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
    <g>
      <animateTransform attributeName="transform" type="translate" values="0,0; -3,-3; 0,0" dur="2.4s" repeatCount="indefinite"/>
      <image href="${daggerUri}" x="1018" y="168" width="66" height="66" preserveAspectRatio="xMidYMid meet" transform="rotate(-14 1051 201)"/>
    </g>

    <!-- Info panel -->
    <polygon points="774,254 1078,242 1070,398 766,408" fill="#FFFFFF"/>
    <polygon points="780,260 1070,249 1063,391 773,401" fill="#080808"/>
    <polygon points="766,242 894,237 886,277 762,281" fill="#E60012"/>
    ${infoTitle}
    ${infoRole}
    ${infoLine1}
    ${infoLine2}
    ${infoLine3}
    <image href="${p5rUri}" x="1004" y="332" width="54" height="54" preserveAspectRatio="xMidYMid meet" class="p5-float">
      <animateTransform attributeName="transform" type="translate" values="0,0; 0,-5; 0,0" dur="2.2s" repeatCount="indefinite"/>
    </image>
  </g>
</svg>`;
}

function buildWhoSvg() {
  const defs = getP5Defs();
  const jokerOnlyUri = loadAssetDataUri('pngegg (5).png');
  const slashUri     = loadAssetDataUri('pngegg (3).png');
  const musicUri     = loadIconDataUri('musicnote.png');
  const movieUri     = loadIconDataUri('movieicon.png');
  const p5rUri       = loadIconDataUri('p5r.png');

  // All text as actual P5 font paths
  // JFIRNAND — P5Regular (clean, readable as shown in screenshot)
  const namePath = textToPath('JFIRNAND', {
    font:'regular', size:19, x:304, y:42,
    fill:'#FFFFFF', anchor:'middle', letterSpacing:1.4,
  });
  // LV.MAX badge
  const lvPath = textToPath('LV.MAX', {
    font:'regular', size:12, x:454, y:42,
    fill:'#FFE600', anchor:'middle', letterSpacing:1.2,
  });
  // Quote bar text
  const quotePath = textToPath(
    '"A developer who keeps learning, building, and turning ideas into real projects."',
    { font:'regular', size:13, x:272, y:94, fill:'#FFFFFF' }
  );
  // Dialogue body lines — P5Regular, starts at x:266
  const line1 = textToPath(
    'Hi, I\'m Jonathan Firnand Firdaus (JFIRNAND), a developer based in Indonesia.',
    { font:'regular', size:14, x:266, y:138, fill:'#FFFFFF' }
  );
  const line2 = textToPath(
    'I focus on web development, UI/UX prototyping, and building Discord bots.',
    { font:'regular', size:13, x:266, y:164, fill:'#D4D4D4' }
  );
  const line3 = textToPath(
    'I like experimenting with new tools and turning ideas into working projects.',
    { font:'regular', size:13, x:266, y:188, fill:'#D4D4D4' }
  );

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

  <polygon points="0,210 1100,162 1100,270 0,270" fill="#E60012">
    <animate attributeName="opacity" values="0.16;0.34;0.16" dur="2.4s" repeatCount="indefinite"/>
  </polygon>
  <polygon points="560,0 1100,0 1100,95 620,62" fill="#E60012">
    <animate attributeName="opacity" values="0.12;0.28;0.12" dur="3.0s" repeatCount="indefinite"/>
  </polygon>
  <image href="${slashUri}" x="640" y="-10" width="460" height="190" preserveAspectRatio="xMidYMid slice" opacity="0.14">
    <animate attributeName="opacity" values="0.10;0.24;0.10" dur="2.6s" repeatCount="indefinite"/>
  </image>

  <!-- Character frame (left panel) -->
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

  <!-- P5R Speech Bubble (outer white + inner black, with single sharp tail) -->
  <g>
    <polygon points="236,42 1082,26 1072,238 228,248 232,158 186,138 234,122" fill="#FFFFFF"/>
    <polygon points="243,48 1075,33 1066,231 235,241 239,153 200,138 241,127" fill="#080808"/>

    <!-- Speaker nameplate -->
    <polygon points="224,14 516,8 504,58 214,64" fill="#FFFFFF"/>
    <polygon points="229,19 510,13 499,53 220,58" fill="#080808"/>
    <polygon points="233,23 380,20 373,49 225,52" fill="#E60012"/>
    ${namePath}
    <polygon points="396,26 401,34 410,35 403,41 405,50 396,45 387,50 389,41 382,35 391,34" fill="#FFE600"/>
    ${lvPath}

    <!-- Quote highlight bar -->
    <polygon points="256,74 1046,64 1042,102 252,112" fill="#E60012"/>
    ${quotePath}

    <!-- Dialogue body — P5Regular paths -->
    ${line1}
    ${line2}
    ${line3}

    <!-- Icons + P5R seal + blinking advance arrow -->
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
fs.writeFileSync(path.join(ASSETS_DIR, 'card-who.svg'),   buildWhoSvg(),   'utf8');
console.log('Generated card-about.svg and card-who.svg');
