import fs from 'node:fs';
import path from 'node:path';

const ASSETS_DIR = path.resolve(process.cwd(), 'assets');
const FONTS_DIR = path.join(ASSETS_DIR, 'fonts');
const ICONS_DIR = path.join(ASSETS_DIR, 'icons');
const P5_DIR = path.join(ASSETS_DIR, 'p5');

export function esc(s) {
  return String(s || '').replace(/[&<>"]/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
  }[c]));
}

export function loadFontBase64(filename) {
  const filePath = path.join(FONTS_DIR, filename);
  return fs.readFileSync(filePath).toString('base64');
}

export function loadIconDataUri(filename) {
  const filePath = path.join(ICONS_DIR, filename);
  const b64 = fs.readFileSync(filePath).toString('base64');
  return `data:image/png;base64,${b64}`;
}

export function loadP5DataUri(filename) {
  const filePath = path.join(P5_DIR, filename);
  const b64 = fs.readFileSync(filePath).toString('base64');
  return `data:image/png;base64,${b64}`;
}

export function loadAssetDataUri(filename) {
  const filePath = path.join(ASSETS_DIR, filename);
  const b64 = fs.readFileSync(filePath).toString('base64');
  return `data:image/png;base64,${b64}`;
}

export function getP5Defs() {
  const headlineB64 = loadFontBase64('Persona5RoyalHeadlineFont.ttf');
  const regularB64 = loadFontBase64('Persona5RoyalRegulerFont.ttf');

  return `<defs>
    <style>
      @font-face {
        font-family: 'P5Headline';
        src: url(data:font/ttf;base64,${headlineB64}) format('truetype');
        font-weight: normal;
        font-style: normal;
      }
      @font-face {
        font-family: 'P5Regular';
        src: url(data:font/ttf;base64,${regularB64}) format('truetype');
        font-weight: normal;
        font-style: normal;
      }
      @keyframes p5-float {
        0%, 100% { transform: translateY(0px) rotate(0deg); }
        50% { transform: translateY(-4px) rotate(1.5deg); }
      }
      @keyframes p5-row-pulse {
        0%, 100% { transform: translateX(0px); }
        50% { transform: translateX(5px); }
      }
      @keyframes p5-glow {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.78; }
      }
      @keyframes p5-ring-pulse {
        0%, 100% { stroke-width: 5; opacity: 1; }
        50% { stroke-width: 8; opacity: 0.75; }
      }
      @keyframes p5-bar-grow {
        0% { transform: scaleX(0.15); }
        100% { transform: scaleX(1); }
      }
      @keyframes p5-shimmer {
        0%, 100% { opacity: 0.18; }
        50% { opacity: 0.34; }
      }
      .p5-float { animation: p5-float 3.2s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
      .p5-row-active { animation: p5-row-pulse 2.6s ease-in-out infinite; }
      .p5-glow { animation: p5-glow 2s ease-in-out infinite; }
      .p5-ring { animation: p5-ring-pulse 2.2s ease-in-out infinite; }
      .p5-bar { animation: p5-bar-grow 1.1s cubic-bezier(0.22, 1, 0.36, 1) forwards; transform-box: fill-box; transform-origin: left center; }
      .p5-shimmer { animation: p5-shimmer 3.5s ease-in-out infinite; }
    </style>
    <pattern id="p5-halftone" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)">
      <circle cx="3.5" cy="3.5" r="1.8" fill="#E60012" opacity="0.22"/>
    </pattern>
    <pattern id="p5-halftone-gold" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(22)">
      <circle cx="4" cy="4" r="1.6" fill="#FFE600" opacity="0.16"/>
    </pattern>
    <pattern id="p5-stripes" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)">
      <rect width="8" height="16" fill="#FFFFFF" opacity="0.035"/>
    </pattern>
    <pattern id="p5-stripes-red" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(18)">
      <rect width="10" height="22" fill="#E60012" opacity="0.12"/>
    </pattern>
    <pattern id="p5-grid" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)">
      <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#E60012" stroke-width="1" opacity="0.22"/>
    </pattern>
  </defs>`;
}
