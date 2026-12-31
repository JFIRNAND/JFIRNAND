/**
 * Render a sample word from both fonts to SVG, then inspect the path count
 * per glyph to understand the actual visual character of each font.
 */
import * as _ot from 'opentype.js';
import { readFileSync, writeFileSync } from 'node:fs';

const ot = _ot.default ?? _ot;
function loadF(p) {
  const buf = readFileSync(p);
  return ot.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}

const H = loadF('assets/fonts/Persona5RoyalHeadlineFont.ttf');
const R = loadF('assets/fonts/Persona5RoyalRegulerFont.ttf');

// Count path commands per letter to understand ornamental complexity
const test = 'PHANTOM';
for (const [name, font] of [['Headline', H], ['Regular', R]]) {
  const cmds = test.split('').map(ch => {
    const g = font.charToGlyph(ch);
    return g?.path?.commands?.length ?? 0;
  });
  console.log(`${name}: ${test} → commands per letter: ${cmds.join(', ')} (avg: ${(cmds.reduce((a,b)=>a+b,0)/cmds.length).toFixed(0)})`);
}

// Generate a visual SVG of both fonts at large size for inspection
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 240" width="1200" height="240">
  <rect width="1200" height="240" fill="#080808"/>
  <!-- Headline font -->
  <path d="${H.getPath('PHANTOM', 20, 80, 56).toPathData(1)}" fill="#E60012"/>
  <!-- Regular font -->
  <path d="${R.getPath('PHANTOM', 20, 180, 56).toPathData(1)}" fill="#FFFFFF"/>
  <!-- Labels -->
</svg>`;

writeFileSync('_font-preview.svg', svg);
console.log('\nWrote _font-preview.svg — open to visually compare both fonts');
