import * as _ot from 'opentype.js';
import { readFileSync } from 'node:fs';
const ot = _ot.default ?? _ot;
function loadF(p) {
  const buf = readFileSync(p);
  return ot.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}
const R = loadF('assets/fonts/Persona5RoyalRegulerFont.ttf');
const H = loadF('assets/fonts/Persona5RoyalHeadlineFont.ttf');

const checks = ['↗','★','●','•','→','»','0','1','A','Z','a','z','!',':','/'];
console.log('Char | Regular cmds | Headline cmds');
for (const ch of checks) {
  const rg = R.charToGlyph(ch);
  const hg = H.charToGlyph(ch);
  const rc = rg?.path?.commands?.length ?? 0;
  const hc = hg?.path?.commands?.length ?? 0;
  console.log(`"${ch}"  R:${rc}  H:${hc}`);
}
