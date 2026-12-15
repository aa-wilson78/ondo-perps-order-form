// WCAG 2.1 contrast check for the order form's foreground/background pairs.
// Run after build: npm run check   (exits 1 if any pair fails)
// Translucent backgrounds are composited over surface-base first, as they render in the panel.
import { readFile } from 'node:fs/promises';

const { collections } = JSON.parse(await readFile('build/figma/variables.json', 'utf8'));
const all = new Map(Object.entries(collections).flatMap(([c, col]) => col.variables.map((v) => [`${c}:${v.name}`, v])));
const resolve = (c, name) => {
  const v = all.get(`${c}:${name}`);
  if (!v) throw new Error(`unknown variable ${c}:${name}`);
  const val = v.values.Value;
  return val.alias ? resolve(val.alias.collection, val.alias.name) : val;
};
const rgba = (hex) => {
  const h = hex.slice(1);
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  return { r, g, b, a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1 };
};
const over = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 });
const lum = ({ r, g, b }) => [r, g, b].map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)).reduce((s, x, i) => s + x * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

const K = 'Constant', P = 'Component';
const base = rgba(resolve(K, 'surface/base'));
// [foreground, background, minimum]: 4.5 body text, 3.0 large text and UI components
const PAIRS = [
  [[K, 'text/primary'], [K, 'surface/base'], 4.5],
  [[K, 'text/secondary'], [K, 'surface/base'], 4.5],
  [[K, 'text/muted'], [K, 'surface/base'], 4.5],
  [[K, 'text/primary'], [K, 'surface/sunken'], 4.5],
  [[K, 'text/secondary'], [K, 'surface/sunken'], 4.5],
  [[K, 'feedback/warning/text'], [K, 'feedback/warning/background'], 4.5],
  [[K, 'feedback/danger/text'], [K, 'feedback/danger/background'], 4.5],
  [[K, 'feedback/danger/text'], [K, 'surface/base'], 4.5],
  [[K, 'feedback/danger/text'], [K, 'surface/sunken'], 4.5],
  [[P, 'trade-cta/text'], [P, 'trade-cta/long-background'], 4.5],
  [[P, 'trade-cta/text'], [P, 'trade-cta/short-background'], 4.5],
  [[K, 'action/solid/text'], [K, 'action/solid/background'], 4.5],
  [[K, 'action/ghost/text'], [K, 'surface/base'], 4.5],
  [[P, 'chip/promo-text'], [P, 'chip/promo-background'], 4.5],
  [[K, 'market/positive/background'], [K, 'surface/base'], 3.0],
  [[K, 'market/negative/background'], [K, 'surface/base'], 3.0],
];

let fails = 0;
for (const [[fc, fn], [bc, bn], min] of PAIRS) {
  const bg = over(rgba(resolve(bc, bn)), base);
  const fg = over(rgba(resolve(fc, fn)), bg);
  const r = ratio(fg, bg);
  const ok = r >= min;
  if (!ok) fails++;
  console.log(`  ${ok ? 'pass' : 'FAIL'}  ${r.toFixed(2).padStart(5)} (min ${min})  ${fn} on ${bn}`);
}
console.log(fails ? `\n${fails} pair(s) below WCAG AA` : '\nAll pairs meet WCAG AA');
process.exit(fails ? 1 : 0);
