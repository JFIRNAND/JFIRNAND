import * as _ot from 'opentype.js';
import { readFileSync } from 'node:fs';
const ot = _ot.default ?? _ot;

function loadF(p) {
  const buf = readFileSync(p);
  return ot.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}

const h = loadF('assets/fonts/Persona5RoyalHeadlineFont.ttf');
const r = loadF('assets/fonts/Persona5RoyalRegulerFont.ttf');

// Sample the glyph outline of 'A' to understand the visual style
const testChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
for (const font of [h, r]) {
  let hasGlyph = 0;
  for (const ch of testChars) {
    const g = font.charToGlyph(ch);
    if (g && g.path && g.path.commands && g.path.commands.length > 0) hasGlyph++;
  }
  const name = font === h ? 'Headline' : 'Regular';
  console.log(`${name}: ${hasGlyph}/${testChars.length} chars have outlines, numGlyphs=${font.numGlyphs}`);
}

// Get path data for 'A' from both fonts to compare complexity
const hA = h.getPath('A', 0, 40, 32);
const rA = r.getPath('A', 0, 40, 32);
console.log('Headline A commands:', hA.commands.length);
console.log('Regular  A commands:', rA.commands.length);
