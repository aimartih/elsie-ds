// Contract validation — fails the build if a component ships without a complete
// contract, or if its contract references a token that doesn't exist. This is
// what enforces "a contract per component, with the rules for using it": a new
// component can't merge unless it declares its purpose, usage rules, API,
// required states, allowed tokens, and accessibility.
//
// Run: node build/validate-contracts.mjs   (exits non-zero on any error)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { load as yamlLoad } from 'js-yaml';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// --- Build the set of real token paths (dot notation) from the source ---
const tokenPaths = new Set();
for (const name of ['primitive', 'semantic', 'component']) {
  const doc = JSON.parse(fs.readFileSync(path.join(ROOT, 'tokens', `${name}.tokens.json`), 'utf8'));
  (function walk(node, prefix) {
    for (const [k, v] of Object.entries(node)) {
      if (k.startsWith('$')) continue;
      if (v && typeof v === 'object' && '$value' in v) tokenPaths.add(`${prefix}${k}`);
      else if (v && typeof v === 'object') walk(v, `${prefix}${k}.`);
    }
  })(doc, '');
}

// Matches an exact token path, or a trailing wildcard (e.g. color.action.primary.*
// or color.feedback.error-*) against the real token set.
const tokenExists = (ref) => {
  if (ref.endsWith('*')) {
    const prefix = ref.slice(0, -1);
    for (const p of tokenPaths) if (p.startsWith(prefix)) return true;
    return false;
  }
  return tokenPaths.has(ref);
};

// --- Required contract fields ---
const REQUIRED = [
  'name', 'status', 'owner', 'purpose',
  'use_when', 'do_not_use_when', 'api', 'states_required',
  'tokens_allowed', 'accessibility', 'code',
];

const contractFiles = fs.readdirSync(path.join(ROOT, 'components'))
  .map(d => path.join(ROOT, 'components', d))
  .filter(d => fs.statSync(d).isDirectory())
  .map(d => {
    const f = fs.readdirSync(d).find(x => x.endsWith('.contract.yaml'));
    return { dir: path.relative(ROOT, d), file: f ? path.join(d, f) : null };
  });

const errors = [];
const warnings = [];

for (const { dir, file } of contractFiles) {
  if (!file) { errors.push(`${dir}: no .contract.yaml (every component must ship a contract)`); continue; }
  const rel = path.relative(ROOT, file);
  let doc;
  try { doc = yamlLoad(fs.readFileSync(file, 'utf8')); }
  catch (e) { errors.push(`${rel}: YAML parse error — ${e.message}`); continue; }

  for (const key of REQUIRED) {
    const v = doc?.[key];
    if (v === undefined || v === null || (Array.isArray(v) && v.length === 0)) {
      errors.push(`${rel}: missing required field "${key}"`);
    }
  }

  if (typeof doc?.owner === 'string' && /^tbd$/i.test(doc.owner.trim())) {
    warnings.push(`${rel}: owner is still TBD — name an owner before this is relied on (governance)`);
  }

  // Every token the contract claims to allow must actually exist. Entries may
  // list several related tokens compactly with " / ", so check each part.
  if (Array.isArray(doc?.tokens_allowed)) {
    for (const ref of doc.tokens_allowed) {
      if (typeof ref !== 'string') continue;
      for (const part of ref.split('/')) {
        const clean = part.trim();
        if (clean && !tokenExists(clean)) {
          errors.push(`${rel}: tokens_allowed references unknown token "${clean}"`);
        }
      }
    }
  }
}

for (const w of warnings) console.warn(`⚠ ${w}`);

if (errors.length) {
  console.error(`\n✗ contract validation: ${errors.length} error(s)\n`);
  for (const e of errors) console.error(`  ${e}`);
  process.exit(1);
}

console.log(`✔ contract validation: ${contractFiles.length} contract(s) complete, all referenced tokens exist`
  + (warnings.length ? ` (${warnings.length} warning${warnings.length > 1 ? 's' : ''})` : ''));
