// Token-coverage lint — fails the build if a component stylesheet hardcodes a
// value that belongs to the token system. Scope is deliberately the themeable /
// brandable values — colors and shadows — not every structural px (hairline
// borders, focus-ring widths, icon sizes are legitimately literal). Those are
// the values that must trace to a token so a theme swap or a brand change flows
// through one source.
//
// Opt out of a single line with a trailing  /* allow-literal: <reason> */.
//
// Run: node build/lint-tokens.mjs   (exits non-zero on any violation)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const COMPONENTS = path.join(ROOT, 'components');

const cssFiles = fs.readdirSync(COMPONENTS)
  .map(d => path.join(COMPONENTS, d))
  .filter(d => fs.statSync(d).isDirectory())
  .flatMap(d => fs.readdirSync(d).filter(f => f.endsWith('.css')).map(f => path.join(d, f)));

const HEX = /#[0-9a-fA-F]{3,8}\b/;
const COLOR_FN = /\b(rgb|rgba|hsl|hsla)\(/;
const SHADOW = /box-shadow\s*:\s*([^;]+);/i;

const violations = [];

for (const file of cssFiles) {
  const rel = path.relative(ROOT, file);
  const raw = fs.readFileSync(file, 'utf8');
  // Blank out block comments while preserving line numbers, so a hex inside a
  // comment doesn't trip the scanner.
  const scrubbed = raw.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '));
  const rawLines = raw.split('\n');
  scrubbed.split('\n').forEach((line, i) => {
    if (/allow-literal/.test(rawLines[i])) return; // explicit, documented opt-out
    const shadow = line.match(SHADOW);
    if (shadow) {
      const val = shadow[1].trim();
      if (!/var\(/.test(val) && val !== 'none' && val !== 'inherit') {
        violations.push({ file: rel, line: i + 1, rule: 'raw-shadow', text: line.trim() });
      }
      return; // a shadow line is reported once, as a shadow
    }
    if (HEX.test(line) || COLOR_FN.test(line)) {
      violations.push({ file: rel, line: i + 1, rule: 'raw-color', text: line.trim() });
    }
  });
}

if (violations.length) {
  console.error(`✗ token-coverage lint: ${violations.length} hardcoded value(s) that should be tokens\n`);
  for (const v of violations) {
    console.error(`  ${v.file}:${v.line}  [${v.rule}]  ${v.text}`);
  }
  console.error(`\n  Replace each with a token (var(--…)). If a literal is truly intentional,`);
  console.error(`  append  /* allow-literal: <reason> */  to that line.`);
  process.exit(1);
}

console.log(`✔ token-coverage lint: ${cssFiles.length} component stylesheet(s), no hardcoded colors or shadows`);
