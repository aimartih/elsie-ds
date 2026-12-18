// Combines the three DTCG token files into ONE Tokens Studio file whose
// top-level keys are the set names (primitive / semantic / component).
// This is the shape Tokens Studio's "load from file" expects, and it keeps
// your aliases working: `color` stays a GROUP inside `primitive`, so
// {color.blue.600} still resolves.
//
// Run from the repo root:  node build/make-tokens-studio.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = n => JSON.parse(fs.readFileSync(path.join(ROOT, 'tokens', `${n}.tokens.json`), 'utf8'));

const out = {
  primitive: read('primitive'),
  semantic: read('semantic'),
  component: read('component'),
  $themes: [],
  $metadata: { tokenSetOrder: ['primitive', 'semantic', 'component'] }
};

const dest = path.join(ROOT, 'dist', 'elsie.tokens.json');
fs.writeFileSync(dest, JSON.stringify(out, null, 2));
console.log(`✔ wrote ${dest}`);
console.log('  In Tokens Studio: turn DTCG format ON, then load this single file.');
