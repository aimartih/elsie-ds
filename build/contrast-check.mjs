// Contrast gate — fails the build if any semantic text/background pair falls
// below WCAG 2.2 AA. Resolves DTCG aliases itself, so it does not depend on
// the Style Dictionary build. Latest WCAG 2 version at time of writing: 2.2.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = ['primitive', 'semantic', 'component']
  .map(n => JSON.parse(fs.readFileSync(path.join(ROOT, 'tokens', `${n}.tokens.json`), 'utf8')));

// Flatten DTCG into path -> raw $value (ignoring $-meta keys).
const flat = {};
function walk(node, prefix) {
  for (const [k, v] of Object.entries(node)) {
    if (k.startsWith('$')) continue;
    if (v && typeof v === 'object' && '$value' in v) flat[`${prefix}${k}`] = v.$value;
    else if (v && typeof v === 'object') walk(v, `${prefix}${k}.`);
  }
}
for (const f of files) walk(f, '');

// Resolve {alias} chains to a concrete hex.
function resolve(val, seen = 0) {
  if (seen > 20) throw new Error('alias cycle');
  const m = typeof val === 'string' && val.match(/^\{(.+)\}$/);
  return m ? resolve(flat[m[1]], seen + 1) : val;
}

// --- WCAG relative luminance + contrast ratio ---
function lum(hex) {
  const c = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16) / 255)
    .map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function ratio(fg, bg) {
  const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

// Semantic pairs that must pass, with the AA threshold that applies.
// 4.5 = normal text; 3.0 = large text / UI components & graphical objects.
const PAIRS = [
  ['color.text.default',   'color.background.surface', 4.5, 'Body text on surface'],
  ['color.text.default',   'color.background.canvas',  4.5, 'Body text on canvas'],
  ['color.text.muted',     'color.background.surface', 4.5, 'Muted text on surface'],
  ['color.text.subtle',    'color.background.surface', 4.5, 'Subtle text on surface'],
  ['color.text.link',      'color.background.surface', 4.5, 'Link on surface'],
  ['color.text.inverse',   'color.background.inverse', 4.5, 'Inverse text on inverse bg'],
  ['color.action.primary.text',   'color.action.primary.bg',   4.5, 'Primary button label'],
  ['color.action.danger.text',    'color.action.danger.bg',    4.5, 'Danger button label'],
  ['color.action.secondary.text', 'color.action.secondary.bg', 4.5, 'Secondary button label'],
  ['color.feedback.success-fg', 'color.feedback.success-bg', 4.5, 'Success feedback'],
  ['color.feedback.error-fg',   'color.feedback.error-bg',   4.5, 'Error feedback'],
  ['color.feedback.warning-fg', 'color.feedback.warning-bg', 4.5, 'Warning feedback'],
  ['color.feedback.info-fg',    'color.feedback.info-bg',    4.5, 'Info feedback'],
  ['color.text.default', 'chip.violet-bg', 4.5, 'Chip violet text'],
  ['color.text.default', 'chip.green-bg',  4.5, 'Chip green text'],
  ['color.text.default', 'chip.red-bg',    4.5, 'Chip red text'],
  ['color.text.default', 'chip.blue-bg',   4.5, 'Chip blue text'],
  ['color.text.default', 'chip.yellow-bg', 4.5, 'Chip yellow text'],
  ['color.text.muted',   'color.background.subtle', 4.5, 'Pagination item on bar'],
  ['color.text.default', 'color.background.subtle', 4.5, 'Pagination active on bar'],
  ['color.border.strong', 'color.background.surface', 3.0, 'Strong/input border (UI)'],
  ['color.border.focus',   'color.background.surface', 3.0, 'Focus ring (UI)'],
  ['tooltip.text',    'tooltip.surface', 4.5, 'Tooltip text'],
  ['tooltip.divider', 'tooltip.surface', 3.0, 'Tooltip rule (UI)']
];

let failed = 0;
const rows = PAIRS.map(([fgK, bgK, min, label]) => {
  const fg = resolve(flat[fgK]), bg = resolve(flat[bgK]);
  const r = ratio(fg, bg);
  const pass = r >= min;
  if (!pass) failed++;
  return { label, fg, bg, ratio: r.toFixed(2), min, pass };
});

const pad = (s, n) => String(s).padEnd(n);
console.log(pad('PAIR', 28), pad('FG', 9), pad('BG', 9), pad('RATIO', 7), pad('MIN', 5), 'RESULT');
console.log('-'.repeat(72));
for (const r of rows) {
  console.log(pad(r.label, 28), pad(r.fg, 9), pad(r.bg, 9), pad(r.ratio, 7), pad(r.min, 5),
    r.pass ? 'PASS' : 'FAIL ✗');
}
console.log('-'.repeat(72));
console.log(`${rows.length - failed}/${rows.length} pairs pass WCAG 2.2 AA`);

if (process.argv.includes('--json')) {
  fs.writeFileSync(path.join(ROOT, 'dist', 'contrast-report.json'), JSON.stringify(rows, null, 2));
}
if (failed > 0) {
  console.error(`\n✗ ${failed} pair(s) below AA — build fails.`);
  process.exit(1);
}
console.log('✔ All semantic pairs meet WCAG 2.2 AA.');
