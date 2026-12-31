/**
 * font-paths.mjs
 * Converts text to SVG <path> using the actual P5 Royal font files.
 * Paths render identically in every SVG viewer including GitHub.
 */
import * as _ot from 'opentype.js';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const opentype = _ot.default ?? _ot;
const __dir = path.resolve(fileURLToPath(import.meta.url), '../../..');
const FONTS_DIR = path.join(__dir, 'assets', 'fonts');

function loadFont(filename) {
  const buf = readFileSync(path.join(FONTS_DIR, filename));
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  return opentype.parse(ab);
}

let _headline = null;
let _regular = null;
function getHeadline() { if (!_headline) _headline = loadFont('Persona5RoyalHeadlineFont.ttf'); return _headline; }
function getRegular()  { if (!_regular)  _regular  = loadFont('Persona5RoyalRegulerFont.ttf');  return _regular; }

/**
 * Returns a <path d="…" fill="…"/> string for the given text.
 *
 * @param {string} text
 * @param {{ font?:'headline'|'regular', size?:number, x?:number, y?:number,
 *           fill?:string, anchor?:'left'|'middle'|'right', letterSpacing?:number }} opts
 */
export function textToPath(text, {
  font = 'headline',
  size = 24,
  x = 0,
  y = 0,
  fill = '#FFFFFF',
  anchor = 'left',
  letterSpacing = 0,
} = {}) {
  if (!text || text.length === 0) return '';
  const f = font === 'headline' ? getHeadline() : getRegular();
  const scale = size / f.unitsPerEm;

  // Build combined path with per-glyph letter spacing
  const glyphs = f.stringToGlyphs(text);
  let curX = 0;
  const allCmds = [];
  for (const g of glyphs) {
    const gPath = g.getPath(curX, 0, size);
    allCmds.push(...gPath.commands);
    curX += (g.advanceWidth || 0) * scale + letterSpacing;
  }

  // Bounding box to support anchoring
  let minX = Infinity, maxX = -Infinity;
  for (const c of allCmds) {
    if (c.x !== undefined) { minX = Math.min(minX, c.x); maxX = Math.max(maxX, c.x); }
    if (c.x1 !== undefined) { minX = Math.min(minX, c.x1); maxX = Math.max(maxX, c.x1); }
    if (c.x2 !== undefined) { minX = Math.min(minX, c.x2); maxX = Math.max(maxX, c.x2); }
  }
  const width = maxX - minX;

  let offsetX = x;
  if (anchor === 'middle') offsetX = x - width / 2 - minX;
  else if (anchor === 'right') offsetX = x - width - minX;
  else offsetX = x - minX;

  const shift = (v, axis) => {
    if (axis === 'x') return +(v + offsetX).toFixed(2);
    return +(v + y).toFixed(2);
  };

  const d = allCmds.map(c => {
    switch (c.type) {
      case 'M': return `M${shift(c.x,'x')} ${shift(c.y,'y')}`;
      case 'L': return `L${shift(c.x,'x')} ${shift(c.y,'y')}`;
      case 'C': return `C${shift(c.x1,'x')} ${shift(c.y1,'y')} ${shift(c.x2,'x')} ${shift(c.y2,'y')} ${shift(c.x,'x')} ${shift(c.y,'y')}`;
      case 'Q': return `Q${shift(c.x1,'x')} ${shift(c.y1,'y')} ${shift(c.x,'x')} ${shift(c.y,'y')}`;
      case 'Z': return 'Z';
      default: return '';
    }
  }).join('');

  if (!d) return '';
  return `<path d="${d}" fill="${fill}"/>`;
}

/**
 * Measure advance width of a string in pixels.
 */
export function measureText(text, { font = 'headline', size = 24, letterSpacing = 0 } = {}) {
  if (!text) return 0;
  const f = font === 'headline' ? getHeadline() : getRegular();
  const scale = size / f.unitsPerEm;
  const glyphs = f.stringToGlyphs(text);
  return glyphs.reduce((acc, g) => acc + (g.advanceWidth || 0) * scale + letterSpacing, 0) - letterSpacing;
}

/**
 * Returns joined <path> elements for multiple lines.
 */
export function multilineToPath(lines, {
  font = 'regular',
  size = 14,
  x = 0,
  startY = 0,
  lineHeight = null,
  fill = '#FFFFFF',
  anchor = 'left',
  letterSpacing = 0,
} = {}) {
  const lh = lineHeight ?? Math.round(size * 1.45);
  return lines.map((line, i) =>
    textToPath(line, { font, size, x, y: startY + i * lh, fill, anchor, letterSpacing })
  ).filter(Boolean).join('\n');
}
