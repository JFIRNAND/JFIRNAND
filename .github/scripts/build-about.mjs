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

  // Title banner text as paths — improved proportions and hierarchy
  // CONFIDANT: larger, more prominent red pill that fills the banner properly
  const titlePath1 = textToPath('CONFIDANT', { font:'headline', size:26, x:120, y:50, fill:'#FFFFFF', anchor:'middle', letterSpacing:2.5 });
  // JFIRNAND username: clear separation, larger presence
  const titlePath2 = textToPath('JFIRNAND',  { font:'regular', size:26, x:300, y:50, fill:'#FFFFFF', letterSpacing:3 });
  // BASE: INDONESIA — right badge, cleaner alignment
  const basePath   = textToPath('BASE: INDONESIA', { font:'regular', size:15, x:580, y:40, fill:'#FFFFFF', letterSpacing:1.4 });
  // Info panel
  const infoTitle  = textToPath('INFO',   { font:'headline', size:21, x:826, y:266, fill:'#FFFFFF', anchor:'middle', letterSpacing:2 });
  const infoRole   = textToPath('PHANTOM DEVELOPER', { font:'regular', size:16, x:794, y:304, fill:'#FFE600', letterSpacing:1 });
  const infoLine1  = textToPath('Building web UIs, Discord bots,',  { font:'regular', size:13, x:794, y:330, fill:'#FFFFFF' });
  const infoLine2  = textToPath('and sharpening fundamentals',      { font:'regular', size:13, x:794, y:350, fill:'#D4D4D4' });
  const infoLine3  = textToPath('one commit at a time.',            { font:'regular', size:13, x:794, y:370, fill:'#D4D4D4' });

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

    <!-- Title banner: P5 bar image as texture layer -->
    <image href="${p5BarTopUri}" x="10" y="2" width="760" height="76" preserveAspectRatio="none" opacity="0.9"/>

    <!-- CONFIDANT red pill — wider, more dominant -->
    <polygon points="22,14 254,10 246,62 18,66" fill="#E60012"/>
    <!-- White outline of pill -->
    <polygon points="22,14 254,10 246,62 18,66" fill="none" stroke="#FFFFFF" stroke-width="2"/>
    ${titlePath1}

    <!-- Separator dot between CONFIDANT and JFIRNAND -->
    <circle cx="268" cy="38" r="4" fill="#E60012"/>

    <!-- JFIRNAND — more space, sits cleanly to the right -->
    ${titlePath2}

    <!-- Joker icon — positioned to right of name with breathing room -->
    <image href="${jokerIconUri}" x="468" y="10" width="48" height="48" preserveAspectRatio="xMidYMid meet"/>

    <!-- Base badge — P5 bar image + proper right-side composition -->
    <image href="${p5BarBotUri}" x="526" y="4" width="230" height="62" preserveAspectRatio="none" opacity="0.9"/>
    <polygon points="530,10 750,6 744,60 524,64" fill="none" stroke="#FFFFFF" stroke-width="1.5"/>
    <image href="${basedInUri}" x="538" y="18" width="28" height="28" preserveAspectRatio="xMidYMid meet"/>
    ${basePath}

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
  const sparkleUri   = loadP5DataUri('sparkle.png');
  const cityUri      = loadP5DataUri('city.png');

  // ── All text as P5Regular paths (clean, readable) ──────────────────────
  // Name banner — prominent
  const namePath   = textToPath('JFIRNAND', {
    font:'regular', size:42, x:302, y:88,
    fill:'#FFFFFF', anchor:'middle', letterSpacing:5,
  });
  // Codename label — small accent above name
  const codePath   = textToPath('PHANTOM DEVELOPER', {
    font:'regular', size:14, x:302, y:46,
    fill:'#FFE600', anchor:'middle', letterSpacing:3,
  });
  // Intro line 1 — largest body text
  const line1 = textToPath(
    'Hi, I\'m Jonathan Firnand Firdaus, a developer based in Indonesia.',
    { font:'regular', size:14, x:302, y:142, fill:'#FFFFFF', anchor:'middle' }
  );
  // Intro line 2–3
  const line2 = textToPath(
    'I focus on web development, UI/UX prototyping,',
    { font:'regular', size:13, x:302, y:166, fill:'#D4D4D4', anchor:'middle' }
  );
  const line3 = textToPath(
    'and building Discord bots.',
    { font:'regular', size:13, x:302, y:186, fill:'#D4D4D4', anchor:'middle' }
  );
  // Quote — right side accent panel
  const quoteLine1 = textToPath(
    '"A developer who keeps learning,',
    { font:'regular', size:14, x:720, y:104, fill:'#FFFFFF', anchor:'middle' }
  );
  const quoteLine2 = textToPath(
    'building, and turning ideas',
    { font:'regular', size:14, x:720, y:124, fill:'#FFFFFF', anchor:'middle' }
  );
  const quoteLine3 = textToPath(
    'into real projects."',
    { font:'regular', size:14, x:720, y:144, fill:'#FFFFFF', anchor:'middle' }
  );
  // LV label
  const lvPath = textToPath('LV.MAX', {
    font:'regular', size:12, x:382, y:88,
    fill:'#FFE600', anchor:'middle', letterSpacing:1,
  });

  // ── SVG ──────────────────────────────────────────────────────────────────
  // Layout: full-width character introduction banner
  // Left 1/4: Joker portrait in angled red frame (no speech bubble)
  // Right 3/4: dark panel with name prominent + bio + quote accent strip
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 270" width="1100" height="270">
  ${defs}
  <defs>
    <clipPath id="who-char-clip">
      <polygon points="14,8 218,4 208,262 10,266"/>
    </clipPath>
  </defs>

  <!-- Background -->
  <rect width="1100" height="270" fill="#07080B"/>
  <rect width="1100" height="270" fill="url(#p5-halftone)"/>
  <rect width="1100" height="270" fill="url(#p5-stripes)"/>
  <image href="${cityUri}" x="0" y="150" width="1100" height="120" preserveAspectRatio="xMidYMax slice" opacity="0.28"/>
  <image href="${sparkleUri}" x="850" y="10" width="260" height="200" preserveAspectRatio="xMidYMid meet" opacity="0.22">
    <animate attributeName="opacity" values="0.14;0.38;0.14" dur="2.8s" repeatCount="indefinite"/>
  </image>

  <!-- Bottom crimson flash -->
  <polygon points="0,222 1100,178 1100,270 0,270" fill="#E60012">
    <animate attributeName="opacity" values="0.14;0.30;0.14" dur="2.6s" repeatCount="indefinite"/>
  </polygon>

  <!-- Speed slash accent (top-right) -->
  <image href="${slashUri}" x="680" y="-10" width="430" height="180" preserveAspectRatio="xMidYMid slice" opacity="0.12">
    <animate attributeName="opacity" values="0.08;0.20;0.08" dur="2.6s" repeatCount="indefinite"/>
  </image>

  <!-- ── LEFT PANEL: Character portrait in angled frame ── -->
  <!-- Outer white border (parallelogram) -->
  <polygon points="10,8 218,4 208,262 6,266" fill="#FFFFFF"/>
  <!-- Inner black fill -->
  <polygon points="14,12 213,8 204,258 10,262" fill="#080808"/>
  <!-- Red accent layer -->
  <polygon points="16,14 211,10 202,256 12,260" fill="#E60012"/>
  <!-- Halftone overlay -->
  <polygon points="16,14 211,10 202,256 12,260" fill="url(#p5-halftone)"/>
  <!-- Character image -->
  <g clip-path="url(#who-char-clip)">
    <g>
      <animateTransform attributeName="transform" type="translate" values="0,0; 0,-4; 0,0" dur="3.0s" repeatCount="indefinite"/>
      <image href="${jokerOnlyUri}" x="10" y="10" width="210" height="258" preserveAspectRatio="xMidYMax meet"/>
    </g>
  </g>

  <!-- ── CENTER/RIGHT PANEL: Identity + bio (NO speech bubble) ── -->
  <!-- Main outer frame — sharp parallelogram, not a chat box -->
  <polygon points="234,10 1086,4 1080,260 228,266" fill="#FFFFFF"/>
  <polygon points="239,15 1081,9 1075,254 233,261" fill="#0D0D0D"/>

  <!-- Name display area — dominant red band across top of panel -->
  <polygon points="239,15 1081,9 1077,100 235,106" fill="#E60012"/>

  <!-- Thinner black overlay for text legibility -->
  <polygon points="239,15 1081,9 1077,100 235,106" fill="#000000" opacity="0.42"/>

  <!-- PHANTOM DEVELOPER label above name -->
  <polygon points="262,20 572,16 566,50 256,54" fill="#000000" opacity="0.5"/>
  ${codePath}

  <!-- Name — large, clean, prominent -->
  ${namePath}

  <!-- LV.MAX badge — inline with name -->
  <polygon points="332,68 420,66 416,94 328,96" fill="#000000" opacity="0.6"/>
  ${lvPath}

  <!-- Diagonal separator below name band -->
  <polygon points="239,100 1081,95 1077,112 235,117" fill="#FFFFFF" opacity="0.08"/>

  <!-- Bio text area — clean dark panel -->
  ${line1}
  ${line2}
  ${line3}

  <!-- ── RIGHT ACCENT STRIP: Quote + icons ── -->
  <!-- Vertical divider -->
  <polygon points="590,15 598,15 594,254 586,254" fill="#E60012" opacity="0.6"/>

  <!-- Quote panel background -->
  <polygon points="602,20 1076,14 1071,250 596,256" fill="#000000" opacity="0.3"/>

  <!-- Quote text (centered in right half) -->
  ${quoteLine1}
  ${quoteLine2}
  ${quoteLine3}

  <!-- Interest icons — right panel bottom -->
  <image href="${musicUri}" x="654" y="166" width="26" height="26" preserveAspectRatio="xMidYMid meet" opacity="0.85"/>
  <image href="${movieUri}" x="690" y="166" width="26" height="26" preserveAspectRatio="xMidYMid meet" opacity="0.85"/>

  <!-- P5R seal -->
  <image href="${p5rUri}" x="1016" y="202" width="46" height="46" preserveAspectRatio="xMidYMid meet" class="p5-float">
    <animateTransform attributeName="transform" type="translate" values="0,0; 0,-4; 0,0" dur="2.4s" repeatCount="indefinite"/>
  </image>
</svg>`;
}

fs.mkdirSync(ASSETS_DIR, { recursive: true });
fs.writeFileSync(path.join(ASSETS_DIR, 'card-about.svg'), buildAboutSvg(), 'utf8');
fs.writeFileSync(path.join(ASSETS_DIR, 'card-who.svg'),   buildWhoSvg(),   'utf8');
console.log('Generated card-about.svg and card-who.svg');
