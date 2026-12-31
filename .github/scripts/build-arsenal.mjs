/**
 * build-arsenal.mjs
 * Generates assets/arsenal-panel.svg
 *
 * Typography strategy:
 *   - Category titles (LANGUAGES / FRONTEND / TOOLS):
 *     → textToPath with P5Regular (85 cmd/glyph — clean, reads well)
 *   - Technology labels (JAVASCRIPT, C, PYTHON, etc.):
 *     → SVG <text> with Impact/'Arial Black' — always renders clean on GitHub,
 *       is the actual font Atlus uses for menu UI labels in P5R
 *
 * This matches the real P5R visual: big bold Impact-style labels for data,
 * and the slightly distinctive P5 Regular for section titles.
 */

import fs   from 'node:fs';
import path from 'node:path';
import { textToPath } from './font-paths.mjs';
import { getP5Defs }  from './p5-theme.mjs';

const ASSETS_DIR = path.resolve(process.cwd(), 'assets');

// ── SVG star polygon (no Unicode ★ glyph needed) ──────────────────────────
function star(cx, cy, size, fill) {
  const r1 = size, r2 = size * 0.42;
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const r = i % 2 === 0 ? r1 : r2;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}"/>`;
}

// ── Dimensions ────────────────────────────────────────────────────────────
const W      = 1100;
const ROW_H  = 88;      // row height
const GAP    = 10;      // gap between rows
const H      = GAP + 3 * (ROW_H + GAP); // top-gap + 3 rows + 3 gaps

const CAT_W  = 300;     // category panel width
const SKEW   = 8;       // px: how much right edge is higher than left

// ── Build one row ──────────────────────────────────────────────────────────
function buildRow(idx, { catBg, catFg, starFill, rowBg, borderFill, catLabel, items }) {
  const y = GAP + idx * (ROW_H + GAP);   // top y of this row

  // Outer border parallelogram
  const outPts = `${10},${y + ROW_H}  ${10},${y}  ${W-10},${y - SKEW}  ${W-10},${y + ROW_H - SKEW}`;
  // Inner fill (inset 3px)
  const innPts = `${13},${y + ROW_H - 3}  ${13},${y + 3}  ${W-13},${y - SKEW + 3}  ${W-13},${y + ROW_H - SKEW - 3}`;
  // Category panel (left slab with diagonal right cut)
  const diagOff = 24;   // how much the right edge cuts further diagonally
  const catPts = `${13},${y + ROW_H - 3}  ${13},${y + 3}  ${CAT_W + diagOff},${y - SKEW + 3}  ${CAT_W},${y + ROW_H - SKEW - 3}`;

  // Vertical and horizontal center of category panel
  const catCX  = (13 + CAT_W + diagOff * 0.5) / 2;
  const catCY  = y + ROW_H / 2;
  const starCX = catCX - 50;    // star is left of text
  const textX  = catCX + 2;     // text center x (slight right of star)
  const textY  = catCY + 7;     // baseline (≈ center + cap-height offset)

  // Category title via P5Regular font path (clean but distinctive)
  const catPath = textToPath(catLabel, {
    font: 'regular', size: 19,
    x: textX, y: textY,
    fill: catFg, anchor: 'middle', letterSpacing: 1.8,
  });

  // Tech labels — start after category panel
  const labStartX = CAT_W + diagOff + 28;
  let curX = labStartX;

  const labH    = ROW_H - 26;    // label height
  const labY1   = y + 13;
  const labY2   = y + ROW_H - 13;
  const labSkew = 6;             // label parallelogram lean

  const labSvg = items.map(({ text, bg, fg }) => {
    // Measure approximate width: Impact at 14px ≈ 8.5px per char + 28px padding
    const tw = Math.max(44, Math.round(text.length * 8.5 + 36));

    // Parallelogram points
    const lp = `${curX},${labY2}  ${curX + labSkew},${labY1}  ${curX + tw + labSkew},${labY1}  ${curX + tw},${labY2}`;
    // White outline (2px larger)
    const lo = `${curX-2},${labY2+2}  ${curX+labSkew-2},${labY1-2}  ${curX+tw+labSkew+2},${labY1-2}  ${curX+tw+2},${labY2+2}`;
    const midX = curX + (tw + labSkew) / 2;
    const midY = (labY1 + labY2) / 2 + 5.5;  // visual center baseline

    curX += tw + 14;  // next label x (14px gap between labels)

    // Use SVG <text> with Impact — crisp, clean, matches P5R UI labels
    return `<polygon points="${lo}" fill="#FFFFFF"/>
    <polygon points="${lp}" fill="${bg}"/>
    <text x="${midX.toFixed(1)}" y="${midY.toFixed(1)}" text-anchor="middle"
      font-family="Impact,'Arial Black',sans-serif"
      font-size="14" font-weight="900" fill="${fg}" letter-spacing="0.5">${text}</text>`;
  }).join('\n    ');

  return `
  <!-- Row ${idx+1}: ${catLabel} -->
  <polygon points="${outPts}" fill="${borderFill}"/>
  <polygon points="${innPts}" fill="${rowBg}"/>
  <polygon points="${catPts}" fill="${catBg}"/>
  ${star(starCX, catCY, 8, starFill)}
  ${catPath}
  ${labSvg}`;
}

// ── Row definitions (content unchanged) ───────────────────────────────────
const rows = [
  {
    catBg: '#E60012', catFg: '#FFFFFF', starFill: '#FFFFFF',
    rowBg: '#0A0A0A', borderFill: '#E60012',
    catLabel: 'LANGUAGES',
    items: [
      { text: 'JAVASCRIPT', bg: '#FFFFFF', fg: '#080808' },
      { text: 'C',          bg: '#E60012', fg: '#FFFFFF' },
      { text: 'PYTHON',     bg: '#FFFFFF', fg: '#080808' },
    ],
  },
  {
    catBg: '#FFFFFF', catFg: '#080808', starFill: '#E60012',
    rowBg: '#111111', borderFill: '#FFFFFF',
    catLabel: 'FRONTEND',
    items: [
      { text: 'HTML5', bg: '#E60012', fg: '#FFFFFF' },
      { text: 'CSS3',  bg: '#FFFFFF', fg: '#080808' },
    ],
  },
  {
    catBg: '#E60012', catFg: '#FFFFFF', starFill: '#FFE600',
    rowBg: '#0A0A0A', borderFill: '#E60012',
    catLabel: 'TOOLS',
    items: [
      { text: 'GIT',          bg: '#FFFFFF', fg: '#080808' },
      { text: 'GITHUB',       bg: '#E60012', fg: '#FFFFFF' },
      { text: 'GITHUB PAGES', bg: '#FFFFFF', fg: '#080808' },
      { text: 'DISCORD BOT',  bg: '#E60012', fg: '#FFFFFF' },
    ],
  },
];

// ── Assemble SVG ───────────────────────────────────────────────────────────
function buildArsenal() {
  const defs = getP5Defs();

  const rowsSvg = rows.map((r, i) => buildRow(i, r)).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  ${defs}
  <defs>
    <pattern id="ht" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-15)">
      <circle cx="3" cy="3" r="1.5" fill="#E60012" opacity="0.15"/>
    </pattern>
  </defs>
  <rect width="${W}" height="${H}" fill="#080808"/>
  <rect width="${W}" height="${H}" fill="url(#ht)"/>
  ${rowsSvg}
</svg>`;
}

fs.writeFileSync(path.join(ASSETS_DIR, 'arsenal-panel.svg'), buildArsenal(), 'utf8');
console.log('Generated arsenal-panel.svg');
