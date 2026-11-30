// Generates public/og.png (1200×630), favicon.svg, favicon-32.png and apple-touch-icon.png.
// Text is converted to vector paths with opentype.js so output never depends on system fonts.
// Run: npm run og
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import opentype from 'opentype.js';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pub = join(root, 'public');
const fontDir = join(root, 'node_modules/@fontsource/instrument-serif/files');
const toAB = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
const serif = opentype.parse(toAB(readFileSync(join(fontDir, 'instrument-serif-latin-400-normal.woff'))));
const serifIt = opentype.parse(toAB(readFileSync(join(fontDir, 'instrument-serif-latin-400-italic.woff'))));

const INK = '#15120F', PAPER = '#EFE9DF', VERM = '#FF4A1C', ACID = '#D7FF3A';
// Glyph-by-glyph layout (avoids opentype.js GSUB features it can't parse).
const layout = (font, text, size, cb) => {
  const scale = size / font.unitsPerEm;
  let x = 0, prev = null;
  for (const ch of text) {
    const g = font.charToGlyph(ch);
    if (prev) x += (Number(font.getKerningValue(prev, g)) || 0) * scale;
    cb?.(g, x);
    x += g.advanceWidth * scale;
    prev = g;
  }
  return x;
};
const n = (v) => (Math.round(v * 100) / 100).toString();
const toD = (cmds) =>
  cmds
    .map((c) =>
      c.type === 'Z' ? 'Z'
      : c.type === 'Q' ? `Q ${n(c.x1)} ${n(c.y1)} ${n(c.x)} ${n(c.y)}`
      : c.type === 'C' ? `C ${n(c.x1)} ${n(c.y1)} ${n(c.x2)} ${n(c.y2)} ${n(c.x)} ${n(c.y)}`
      : `${c.type} ${n(c.x)} ${n(c.y)}`)
    .join(' ');
const path = (font, text, x, y, size, fill) => {
  const parts = [];
  layout(font, text, size, (g, gx) => parts.push(`<path d="${toD(g.getPath(x + gx, y, size).commands)}"/>`));
  return `<g fill="${fill}">${parts.join('')}</g>`;
};
const width = (font, text, size) => layout(font, text, size);

// ---------------- OG image
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${INK}"/>
  ${Array.from({ length: 140 }, (_, i) => {
    const r = (n) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
    return `<circle cx="${(r(1) * 1200).toFixed(1)}" cy="${(r(2) * 630).toFixed(1)}" r="${(1 + r(3) * 1.8).toFixed(1)}" fill="${PAPER}" fill-opacity="${(0.15 + r(4) * 0.35).toFixed(2)}"/>`;
  }).join('')}
  <rect x="72" y="72" width="14" height="14" rx="7" fill="${VERM}"/>
  ${path(serif, 'AI/ML ENGINEER · MUMBAI', 100, 85, 22, PAPER)}
  ${path(serif, 'Kavya', 66, 330, 230, PAPER)}
  ${path(serifIt, 'Chetwani', 190, 520, 230, PAPER)}
  ${path(serifIt, '.', 190 + width(serifIt, 'Chetwani', 230), 520, 230, VERM)}
  <rect x="72" y="560" width="1056" height="1" fill="${PAPER}" fill-opacity="0.2"/>
  ${path(serif, 'I build AI agents that actually ship.', 72, 600, 30, PAPER)}
  <rect x="940" y="576" width="188" height="32" rx="16" fill="${ACID}"/>
  ${path(serif, 'Rank #90 · Amazon ML', 956, 598, 19, INK)}
</svg>`;
await sharp(Buffer.from(og)).png().toFile(join(pub, 'og.png'));

// ---------------- Favicon (KC monogram)
const kcSize = 44;
const kcW = width(serif, 'KC', kcSize);
const fav = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="${INK}"/>
  ${path(serif, 'KC', (64 - kcW) / 2, 47, kcSize, PAPER)}
  <circle cx="51" cy="15" r="4" fill="${VERM}"/>
</svg>`;
writeFileSync(join(pub, 'favicon.svg'), fav);
await sharp(Buffer.from(fav)).resize(32, 32).png().toFile(join(pub, 'favicon-32.png'));
await sharp(Buffer.from(fav.replace('rx="14"', 'rx="0"'))).resize(180, 180).png().toFile(join(pub, 'apple-touch-icon.png'));
console.log('✓ og.png, favicon.svg, favicon-32.png, apple-touch-icon.png');
