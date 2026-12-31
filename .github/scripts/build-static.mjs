/**
 * build-static.mjs
 * Generates static SVG assets that never change:
 *   - header-arsenal.svg
 *   - header-activity.svg
 *   - footer.svg
 *
 * All text uses actual Persona5Royal font paths — zero woff2 embeds, zero system fonts.
 * Sticker letters: each letter backed by a rotated rect, letterform from P5Regular paths.
 * Run: node .github/scripts/build-static.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { textToPath, measureText } from './font-paths.mjs';
import { getP5Defs } from './p5-theme.mjs';

const ASSETS_DIR = path.resolve(process.cwd(), 'assets');

// ─── Sticker-letter helper — P5Regular font paths inside each backing rect ─
const FILLS = ['#080808','#E60012','#FFFFFF','#080808','#FFFFFF','#E60012','#080808','#FFFFFF','#080808','#E60012','#FFFFFF','#080808'];
const ROTS  = [-6.9,-5.6, 0.2,-0.4, 4.0, 6.1,-4.4,-1.3, 3.5,-7.5, 3.0,-5.0];

function stickerLetters(text, {
  startX = 25, baseY = 65, fontSize = 40,
  charWidth = 38, charHeight = 51,
  letterSpacing = 2,
} = {}) {
  let x = startX;
  const parts = [];

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === ' ') { x += Math.round(charWidth * 0.42); continue; }

    const rot   = ROTS[i % ROTS.length];
    const fill  = FILLS[i % FILLS.length];
    const cx    = x + charWidth / 2;
    const cy    = baseY - fontSize * 0.28;

    // Outer white backing rect (creates sticker white outline via feMorphology)
    const r1 = `<rect x="${x.toFixed(1)}" y="${(baseY - charHeight * 0.72).toFixed(1)}" width="${charWidth}" height="${charHeight}" fill="#FFFFFF" transform="rotate(${rot} ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`;
    // Inner coloured fill rect
    const r2 = `<rect x="${(x + 2).toFixed(1)}" y="${(baseY - charHeight * 0.72 + 2).toFixed(1)}" width="${charWidth - 4}" height="${charHeight - 4}" fill="${fill}" transform="rotate(${rot} ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`;

    // Letterform: P5Regular font path, centered in backing, rotated to match
    const tf = fill === '#FFFFFF' ? '#080808' : '#FFFFFF';
    // textToPath renders at (cx, baseY) then we apply same rotation via SVG transform
    const letterPath = textToPath(ch, {
      font: 'regular', size: fontSize,
      x: cx, y: baseY,
      fill: tf, anchor: 'middle',
    });
    // Wrap the path in a group with the sticker rotation
    const t = letterPath
      ? `<g transform="rotate(${(rot * 0.6).toFixed(2)} ${cx.toFixed(1)} ${cy.toFixed(1)})">${letterPath}</g>`
      : '';

    parts.push(r1, r2, t);
    x += charWidth + letterSpacing;
  }

  return `<g filter="url(#p5-sticker)">\n    ${parts.filter(Boolean).join('')}\n  </g>`;
}

// ─── header-arsenal.svg ────────────────────────────────────────────────────
function buildHeaderArsenal() {
  const defs = `<defs>
  <filter id="p5-sticker" x="-10%" y="-20%" width="120%" height="140%">
    <feMorphology in="SourceAlpha" operator="dilate" radius="4" result="d"/>
    <feFlood flood-color="#FFFFFF" result="c"/>
    <feComposite in="c" in2="d" operator="in" result="o"/>
    <feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
</defs>`;

  const letters = stickerLetters('MY ARSENAL', {
    startX: 25, baseY: 65, fontSize: 40,
    charWidth: 36, charHeight: 50,
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 100" width="1000" height="100">
  ${defs}
  <!-- Left-aligned section → diagonal leans bottom-right -->
  <polygon points="10,64 990,76 990,88 10,76" fill="#E60012"/>
  ${letters}
</svg>`;
}

// ─── header-activity.svg ───────────────────────────────────────────────────
function buildHeaderActivity() {
  const defs = `<defs>
  <filter id="p5-sticker" x="-10%" y="-20%" width="120%" height="140%">
    <feMorphology in="SourceAlpha" operator="dilate" radius="4" result="d"/>
    <feFlood flood-color="#FFFFFF" result="c"/>
    <feComposite in="c" in2="d" operator="in" result="o"/>
    <feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
</defs>`;

  const letters = stickerLetters('PHANTOM ACTIVITY', {
    startX: 25, baseY: 65, fontSize: 38,
    charWidth: 34, charHeight: 48,
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 100" width="1000" height="100">
  ${defs}
  <polygon points="10,64 990,76 990,88 10,76" fill="#E60012"/>
  ${letters}
</svg>`;
}

// ─── footer.svg ────────────────────────────────────────────────────────────
// The footer is the "TAKE YOUR HEART" scene-transition card.
// It uses the existing footer-pt.svg Phantom Thieves image (already committed)
// plus a rebuilt text treatment — no woff2 embeds.
function buildFooter() {
  const defs = `<defs>
  <filter id="p5-sticker" x="-10%" y="-20%" width="120%" height="140%">
    <feMorphology in="SourceAlpha" operator="dilate" radius="4" result="d"/>
    <feFlood flood-color="#FFFFFF" result="c"/>
    <feComposite in="c" in2="d" operator="in" result="o"/>
    <feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
</defs>`;

  // "TAKE YOUR HEART" sticker block — left side
  const takeYour = stickerLetters('TAKE YOUR', {
    startX: 60, baseY: 150, fontSize: 56,
    charWidth: 52, charHeight: 70,
    letterSpacing: 3,
  });
  const heart = stickerLetters('HEART', {
    startX: 60, baseY: 232, fontSize: 60,
    charWidth: 56, charHeight: 76,
    letterSpacing: 4,
  });

  const subtitleLeft = 'PERSONA 5 ROYAL  ';
  const subtitleRight = '  JFIRNAND';
  const subtitleSize = 16;
  const subtitleSpacing = 3;
  const subtitleY = 294;
  const subtitleFill = '#BDBDBD';
  const separatorWidth = 16;
  const separatorX = 60 + measureText(subtitleLeft, {
    font: 'regular', size: subtitleSize, letterSpacing: subtitleSpacing,
  }) + subtitleSpacing;
  const sub = `${textToPath(subtitleLeft, {
    font: 'regular', size: subtitleSize, x: 60, y: subtitleY,
    fill: subtitleFill, letterSpacing: subtitleSpacing,
  })}
  <path d="M${separatorX.toFixed(2)} ${subtitleY - 5} H${(separatorX + separatorWidth).toFixed(2)}" fill="none" stroke="${subtitleFill}" stroke-width="2"/>
  ${textToPath(subtitleRight, {
    font: 'regular', size: subtitleSize, x: separatorX + separatorWidth + subtitleSpacing,
    y: subtitleY, fill: subtitleFill, letterSpacing: subtitleSpacing,
  })}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 320" width="1200" height="320">
  ${defs}

  <rect width="1200" height="320" fill="#000000"/>

  <!-- Crimson diagonal slash (right side) -->
  <polygon points="880,0 1200,0 1200,320 790,320" fill="#E60012"/>
  <polygon points="862,0 874,0 784,320 772,320" fill="#FFFFFF"/>

  <!-- Bottom red accent line -->
  <rect x="0" y="312" width="1200" height="8" fill="#E60012"/>

  <!-- P5R Star emblem (right panel) -->
  <g transform="translate(1035,160) rotate(-12)">
    <polygon points="0,-78 19,-23 76,-20 31,13 47,70 0,35 -47,70 -31,13 -76,-20 -19,-23" fill="#000000" stroke="#FFFFFF" stroke-width="4"/>
    <polygon points="0,-38 9,-11 37,-10 15,6 23,34 0,17 -23,34 -15,6 -37,-10 -9,-11" fill="#E60012"/>
  </g>

  <!-- Sticker text -->
  ${takeYour}
  ${heart}

  <!-- Subtitle in P5Regular font path -->
  ${sub}
</svg>`;
}

// ─── Write files ────────────────────────────────────────────────────────────
fs.writeFileSync(path.join(ASSETS_DIR, 'header-arsenal.svg'),  buildHeaderArsenal(),  'utf8');
fs.writeFileSync(path.join(ASSETS_DIR, 'header-activity.svg'), buildHeaderActivity(), 'utf8');
fs.writeFileSync(path.join(ASSETS_DIR, 'footer.svg'),          buildFooter(),         'utf8');

console.log('Generated header-arsenal.svg, header-activity.svg, footer.svg');
