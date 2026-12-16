import StyleDictionary from 'style-dictionary';

// Composite DTCG shadow -> CSS box-shadow shorthand. Runs after alias
// resolution (transitive) so {elevation.*} aliases resolve first. Supports a
// single shadow or an array of layered shadows.
StyleDictionary.registerTransform({
  name: 'shadow/css/shorthand',
  type: 'value',
  transitive: true,
  filter: (token) => (token.$type ?? token.type) === 'shadow',
  transform: (token) => {
    const toStr = (s) =>
      typeof s === 'string'
        ? s
        : [s.offsetX ?? '0', s.offsetY ?? '0', s.blur ?? '0', s.spread ?? '0', s.color]
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim();
    const val = token.$value ?? token.value;
    return Array.isArray(val) ? val.map(toStr).join(', ') : toStr(val);
  }
});

const cssTransforms = [...StyleDictionary.hooks.transformGroups.css, 'shadow/css/shorthand'];

// Builds the DTCG token source into: CSS custom properties (with references,
// good for theming), a typed TS module, and a resolved flat JSON.
const sd = new StyleDictionary({
  source: ['tokens/**/*.tokens.json'],
  usesDtcg: true,
  // Group-level $type is intentionally repeated across tiers (needed by
  // Tokens Studio to categorize alias tokens); mute SD's harmless collision warning.
  log: { warnings: 'disabled' },
  platforms: {
    css: {
      transforms: cssTransforms,
      buildPath: 'dist/',
      files: [{
        destination: 'variables.css',
        format: 'css/variables',
        options: { outputReferences: true }
      }]
    },
    ts: {
      transformGroup: 'js',
      buildPath: 'dist/',
      files: [{ destination: 'tokens.ts', format: 'javascript/es6' }]
    },
    json: {
      transformGroup: 'js',
      buildPath: 'dist/',
      files: [{ destination: 'tokens.flat.json', format: 'json/flat' }]
    }
  }
});

await sd.hasInitialized;
await sd.buildAllPlatforms();
console.log('✔ Built dist/variables.css, dist/tokens.ts, dist/tokens.flat.json');
