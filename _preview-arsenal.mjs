// Quick text content check of the generated SVG
import { readFileSync } from 'node:fs';
const svg = readFileSync('assets/arsenal-panel.svg', 'utf8');

// Extract all text elements to verify typography
const textMatches = [...svg.matchAll(/<text[^>]*>([^<]+)<\/text>/g)];
console.log('=== SVG <text> elements (Impact labels) ===');
textMatches.forEach(m => console.log(' ', m[1]));

// Count path elements (P5Regular category titles)
const pathCount = (svg.match(/<path d=/g) || []).length;
console.log(`\n=== P5Regular font paths: ${pathCount} ===`);

// Verify star polygons
const starCount = (svg.match(/star\|polygon/g) || []).length;
const polyCount = (svg.match(/<polygon /g) || []).length;
console.log(`=== Polygon elements (borders + stars + labels): ${polyCount} ===`);

// Check dimensions
const viewBox = svg.match(/viewBox="([^"]+)"/)?.[1];
console.log(`=== ViewBox: ${viewBox} ===`);
