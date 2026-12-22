// Generates a standalone visual reference (dist/index.html) from the DTCG
// token source — color ramps, semantic mappings, scales, and live component
// previews. This is the "see the system" output; no Figma, no plugin.
// Run from repo root:  node build/make-reference.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = ['primitive', 'semantic', 'component']
  .map(n => JSON.parse(fs.readFileSync(path.join(ROOT, 'tokens', `${n}.tokens.json`), 'utf8')));

// ---- flatten + resolve DTCG ----
const flat = {};
function walk(node, prefix) {
  for (const [k, v] of Object.entries(node)) {
    if (k.startsWith('$')) continue;
    if (v && typeof v === 'object' && '$value' in v) flat[`${prefix}${k}`] = v.$value;
    else if (v && typeof v === 'object') walk(v, `${prefix}${k}.`);
  }
}
for (const f of files) walk(f, '');
function resolve(val, seen = 0) {
  if (seen > 20) throw new Error('alias cycle at ' + val);
  const m = typeof val === 'string' && val.match(/^\{(.+)\}$/);
  return m ? resolve(flat[m[1]], seen + 1) : val;
}
const resolved = Object.fromEntries(Object.entries(flat).map(([k, v]) => [k, resolve(v)]));
const cssVar = k => '--' + k.replace(/\./g, '-');

// Button component: inline its shared stylesheet and build the gallery.
const buttonCss = fs.readFileSync(path.join(ROOT, 'components', 'button', 'button.css'), 'utf8');
const BV = ['primary', 'secondary', 'danger'], BS = ['sm', 'md', 'lg'];
const vsRows = BV.map(v =>
  `<div class="brow"><span class="vlabel">${v}</span>${BS.map(s => `<button class="btn btn--${v} btn--${s}">${v}</button>`).join('')}</div>`
).join('\n      ');
const stateDefs = [['Default', ''], ['Hover', 'is-hover'], ['Focus', 'is-focus'], ['Active', 'is-active'], ['Disabled', 'is-disabled'], ['Loading', 'is-loading']];
const statesRow = stateDefs.map(([cap, cls]) =>
  `<div class="state"><button class="btn btn--primary btn--md ${cls}" ${cls === 'is-disabled' ? 'disabled' : ''}>Primary</button><span class="cap">${cap}</span></div>`
).join('\n      ');

// Checkbox + Table components: inline their CSS and build galleries.
const checkboxCss = fs.readFileSync(path.join(ROOT, 'components', 'checkbox', 'checkbox.css'), 'utf8');
const tableCss = fs.readFileSync(path.join(ROOT, 'components', 'table', 'table.css'), 'utf8');
const cbCell = (variant, checked, disabled, indet) =>
  `<label class="checkbox ${variant === 'danger' ? 'checkbox--danger' : ''}${indet ? ' is-indeterminate' : ''}"><input class="checkbox__input" type="checkbox"${checked ? ' checked' : ''}${disabled ? ' disabled' : ''}><span class="checkbox__box"><svg viewBox="0 0 16 16"><path d="M3.5 8.5 l3 3 7-7.5"/></svg></span></label>`;
const cbRows = [['default', 'Default'], ['danger', 'Danger']].map(([v, lab]) =>
  `<div class="brow"><span class="vlabel">${lab}</span>${cbCell(v, false, false)}${cbCell(v, true, false)}${cbCell(v, false, true)}${cbCell(v, true, true)}</div>`
).join('\n      ');
// One page of sample data (15 rows = the default page size); first three selected.
const tStatuses = ['FAIL', 'FAIL', 'FAIL', 'CAUTION', 'PASS', 'PASS', 'PASS', 'PASS', 'CAUTION', 'PASS', 'PASS', 'PASS', 'CAUTION', 'PASS', 'PASS'];
const tData = tStatuses.map((s, i) => [`Sample ${String(i + 1).padStart(3, '0')}`, `DCC${String(i + 1).padStart(8, '0')}.dcc`, s, i < 3]);
const tRows = tData.map(([n, f, s, sel]) =>
  `<tr><td class="table__col--select">${cbCell('danger', sel, false)}</td><td>${n}</td><td>${f}</td><td class="table__col--status"><span class="table__status table__status--${s.toLowerCase()}">${s}</span></td></tr>`
).join('\n          ');

// Pagination component
const paginationCss = fs.readFileSync(path.join(ROOT, 'components', 'pagination', 'pagination.css'), 'utf8');
const toolbarCss = fs.readFileSync(path.join(ROOT, 'components', 'toolbar', 'toolbar.css'), 'utf8');
const selectCss = fs.readFileSync(path.join(ROOT, 'components', 'select', 'select.css'), 'utf8');
const tooltipCss = fs.readFileSync(path.join(ROOT, 'components', 'tooltip', 'tooltip.css'), 'utf8');
const tipBlurb = 'Shows the frequency and total count for each sample in the selected time window \u2014 the last 90, 60 or 30 days, or all available data.';
const swatch = (tok, dot) => `<span class="tooltip__swatch${dot ? ' tooltip__swatch--dot' : ''}" style="--tooltip-swatch-color:var(--color-${tok})" aria-hidden="true"></span>`;
const tipRows = (fields, legend = []) => `<dl class="tooltip__rows">${
  fields.map(([l, v]) => `<dt class="tooltip__label">${l}</dt><dd class="tooltip__value">${v}</dd>`).join('')
}${fields.length && legend.length ? '<span class="tooltip__sep"></span>' : ''}${
  legend.map(([c, l, v]) => `${swatch(c)}<dt class="tooltip__legend-label">${l}</dt><dd class="tooltip__legend-value">${v}</dd>`).join('')
}</dl>`;
const tip = (inner, mod = '') => `<div class="tooltip tooltip--top${mod}" role="tooltip">${inner}</div>`;
const tipTitle = (t, tok) => `<div class="tooltip__title">${tok ? swatch(tok, true) : ''}${t}</div>`;
const detailedOptions = [
  'Change background color', 'Change foreground color', 'Replace with new text', 'Replace with image',
].map(label => `<li role="option" class="select__option"><span class="select__option-label">${label}</span><span class="select__option-desc">Lorem ipsum dolor sit amet consectetur adipiscing elit</span></li>`).join('\n          ');
const pageItem = (label, active, aria) => `<button class="pagination__item"${active ? ' aria-current="page"' : ''}${aria ? ` aria-label="${aria}"` : ''}>${label}</button>`;
const jumpIcon = '<svg viewBox="0 0 11 10" fill="currentColor" aria-hidden="true"><path d="M5 1.175L8.71159 5L5 8.825L6.14825 10L11 5L6.14825 0L5 1.175Z"/><path d="M0 1.175L3.71159 5L0 8.825L1.14825 10L6 5L1.14825 0L0 1.175Z"/></svg>';
const jumpItem = (dir, aria) => `<button class="pagination__item pagination__jump pagination__jump--${dir}" data-jump="${dir}" aria-label="${aria}">${jumpIcon}</button>`;
const stepIcon = '<svg viewBox="0 0 6 10" fill="currentColor" aria-hidden="true"><path d="M0 1.175L3.71159 5L0 8.825L1.14825 10L6 5L1.14825 0L0 1.175Z"/></svg>';
const stepItem = (dir, aria) => `<button class="pagination__item pagination__step pagination__step--${dir}" data-step="${dir}" aria-label="${aria}">${stepIcon}</button>`;
const pagesNav = `<nav class="pagination" aria-label="Pagination">${jumpItem('first', 'First page')}${stepItem('prev', 'Previous page')}${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(p => pageItem(p, p === 5, 'Page ' + p)).join('')}${stepItem('next', 'Next page')}${jumpItem('last', 'Last page')}</nav>`;

// ---- WCAG contrast (for the color chips) ----
function lum(hex) {
  const c = String(hex).replace('#', '');
  if (c.length < 6) return 1;
  const [r, g, b] = [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16) / 255)
    .map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const ratio = (fg, bg) => { const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x); return (a + 0.05) / (b + 0.05); };

// ---- :root with every resolved token as a CSS var ----
// Composite shadow tokens ({offsetX,offsetY,blur,spread,color}) -> box-shadow shorthand.
const shadowStr = (s) => typeof s === 'string' ? s
  : `${s.offsetX ?? '0'} ${s.offsetY ?? '0'} ${s.blur ?? '0'} ${s.spread ?? '0'} ${s.color}`.replace(/\s+/g, ' ').trim();
const cssValue = (v) => Array.isArray(v) ? v.map(cssValue).join(', ')
  : (v && typeof v === 'object') ? shadowStr(v) : v;
const rootVars = Object.entries(resolved)
  .map(([k, v]) => `    ${cssVar(k)}: ${cssValue(v)};`).join('\n');

// ---- helpers to pull groups ----
const colorFamilies = {};
for (const k of Object.keys(resolved)) {
  const m = k.match(/^color\.([a-z]+)\.([0-9]+)$/);
  if (m) (colorFamilies[m[1]] ??= []).push([m[2], resolved[k]]);
}
const ramp = (fam, stops) => `
  <div class="ramp">
    <div class="ramp-name">${fam}</div>
    <div class="swatches">
      ${stops.sort((a, b) => +a[0] - +b[0]).map(([step, hex]) => `
        <div class="sw"><span class="chip" style="background:${hex}"></span><b>${step}</b><code>${hex}</code></div>`).join('')}
    </div>
  </div>`;

const semanticRows = (prefix, label) => {
  const rows = Object.keys(resolved).filter(k => k.startsWith(prefix) && /#|rgb/.test(String(resolved[k])));
  if (!rows.length) return '';
  return `
  <h3>${label}</h3>
  <div class="semgrid">
    ${rows.map(k => {
      const hex = resolved[k];
      const onDark = ratio(hex, '#ffffff') < 2.2;
      return `<div class="semcard">
        <span class="chip lg" style="background:${hex}"></span>
        <div class="meta"><b>${k.replace(prefix, '')}</b><code>${flat[k]}</code><code class="hex">${hex}</code></div>
      </div>`;
    }).join('')}
  </div>`;
};

const sizes = Object.keys(resolved).filter(k => k.startsWith('font.size.')).map(k => [k.split('.').pop(), resolved[k]]);
const spaces = Object.keys(resolved).filter(k => /^space\.[0-9]+$/.test(k)).map(k => [k.split('.').pop(), resolved[k]]).sort((a, b) => parseInt(a[1]) - parseInt(b[1]));
const radii = Object.keys(resolved).filter(k => /^radius\.[a-z]+$/.test(k)).map(k => [k.split('.').pop(), resolved[k]]);
const chips = ['violet', 'green', 'red', 'blue', 'yellow'].filter(c => resolved[`chip.${c}-bg`]);

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Elsie Design System — Reference</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
  :root{
${rootVars}
    color-scheme: light;
    --page: var(--color-background-canvas, #f6f7f9);
    --card: var(--color-background-surface, #fff);
    --ink: var(--color-text-default, #1a1f2b);
    --muted: var(--color-text-muted, #56607a);
    --line: var(--color-border-default, #e3e7ee);
    font-family: var(--font-family-sans, -apple-system, "Segoe UI", Roboto, sans-serif);
  }
  *{box-sizing:border-box}
  body{margin:0;background:var(--page);color:var(--ink);line-height:1.5;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale}
  .wrap{max-width:960px;margin:0 auto;padding:40px 24px 80px}
  header h1{font-size:28px;letter-spacing:-.02em;margin:0 0 6px}
  header p{color:var(--muted);margin:0 0 4px}
  .gen{font-size:12px;color:var(--muted)}
  section{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:24px;margin:20px 0;box-shadow:0 1px 2px rgba(16,24,40,.05)}
  section > h2{margin:0 0 4px;font-size:18px}
  section > .desc{color:var(--muted);font-size:13.5px;margin:0 0 18px}
  h3{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:22px 0 10px}
  .ramp{margin-bottom:14px}
  .ramp-name{font-size:13px;font-weight:600;margin-bottom:6px;text-transform:capitalize}
  .swatches{display:flex;flex-wrap:wrap;gap:10px}
  .sw{display:flex;flex-direction:column;align-items:center;width:62px;font-size:10px}
  .chip{width:46px;height:46px;border-radius:8px;border:1px solid rgba(0,0,0,.08);display:block}
  .chip.lg{width:40px;height:40px;flex:0 0 auto}
  .sw b{margin-top:5px;font-size:11px}
  .sw code,.meta code{font-family:ui-monospace,Menlo,monospace;font-size:10px;color:var(--muted)}
  .semgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}
  .semcard{display:flex;gap:12px;align-items:center;padding:10px;border:1px solid var(--line);border-radius:10px}
  .semcard .meta{display:flex;flex-direction:column;gap:2px;min-width:0}
  .semcard .meta b{font-size:13px}
  .semcard .hex{color:var(--ink)}
  .type-row{display:flex;align-items:baseline;gap:16px;padding:8px 0;border-bottom:1px solid var(--line)}
  .type-row .lab{width:70px;color:var(--muted);font-size:12px;font-family:ui-monospace,monospace}
  .space-row{display:flex;align-items:center;gap:12px;margin:6px 0}
  .space-row .bar{height:16px;background:var(--color-action-primary-bg,#3a46c4);border-radius:3px}
  .space-row .lab{width:120px;font-size:12px;color:var(--muted);font-family:ui-monospace,monospace}
  .radii{display:flex;gap:16px;flex-wrap:wrap}
  .radii .r{width:72px;height:72px;background:var(--color-background-subtle,#eef0f4);border:1px solid var(--line);display:grid;place-items:end center;font-size:10px;color:var(--muted);padding-bottom:4px}
  /* component previews */
  .previews{display:flex;flex-wrap:wrap;gap:24px}
  .pv{min-width:200px}
  .pv h4{font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:.05em;margin:0 0 10px;font-weight:700}
  ${buttonCss}
  ${checkboxCss}
  ${tableCss}
  ${paginationCss}
  .bgrid{display:flex;flex-direction:column;gap:14px}
  .brow{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
  .brow .vlabel{width:90px;font-size:12px;color:var(--muted);text-transform:capitalize}
  .states{display:flex;flex-wrap:wrap;gap:22px}
  .state{display:flex;flex-direction:column;align-items:flex-start;gap:7px}
  .state .cap{font-size:11px;color:var(--muted)}
  ${toolbarCss}
  ${selectCss}
  .chiprow{display:flex;flex-wrap:wrap;gap:8px}
  .tag{font-size:var(--font-size-xs,12px);font-weight:var(--font-weight-regular,400);text-transform:capitalize;padding:12px 20px;border-radius:var(--radius-pill,999px);color:var(--color-text-default)}
  .field{display:flex;flex-direction:column;gap:6px;max-width:260px}
  .field label{font-size:12px;color:var(--muted)}
  .input{border:1px solid var(--color-border-strong,#7e8699);border-radius:var(--radius-control,8px);padding:8px 10px;font:inherit;background:var(--card)}
  .input:focus{outline:2px solid var(--color-border-focus);outline-offset:1px}
  .alerts{display:flex;flex-direction:column;gap:8px}
  .alert{padding:10px 12px;border-radius:0;font-size:13.5px;text-align:center}
  ${tooltipCss}
  table.tbl{width:100%;border-collapse:collapse;font-size:13px;border:1px solid var(--line);border-radius:10px;overflow:hidden}
  table.tbl th{background:var(--color-background-subtle,#eef0f4);text-align:left;padding:8px 12px;font-size:12px;color:var(--muted)}
  table.tbl td{padding:8px 12px;border-top:1px solid var(--line)}
  .note{font-size:12.5px;color:var(--muted);margin-top:8px}
</style></head>
<body><div class="wrap">
  <header>
    <h1>Elsie Design System</h1>
    <p>Living reference — generated directly from the token source.</p>
    <p class="gen">Generated ${new Date().toISOString().slice(0, 10)} from tokens/*.tokens.json</p>
  </header>

  <section>
    <h2>Primitive colors</h2>
    <p class="desc">Raw ramps. Never used directly by components.</p>
    ${Object.entries(colorFamilies).map(([fam, stops]) => ramp(fam, stops)).join('')}
  </section>

  <section>
    <h2>Semantic colors</h2>
    <p class="desc">Named by intent. Each shows its alias → resolved value. This is the tier components use; themes swap only this layer.</p>
    ${semanticRows('color.text.', 'Text')}
    ${semanticRows('color.background.', 'Background')}
    ${semanticRows('color.border.', 'Border')}
    ${semanticRows('color.action.', 'Action')}
    ${semanticRows('color.feedback.', 'Feedback')}
  </section>

  <section>
    <h2>Type scale</h2>
    <p class="desc">font.size.* — ${resolved['font.family.sans'] ? String(resolved['font.family.sans']).split(',')[0] : 'sans'}</p>
    ${sizes.map(([n, v]) => `<div class="type-row"><span class="lab">${n} · ${v}</span><span style="font-size:${v}">The quick brown fox</span></div>`).join('')}
  </section>

  <section>
    <h2>Spacing &amp; radius</h2>
    <h3>Spacing scale</h3>
    ${spaces.map(([n, v]) => `<div class="space-row"><span class="lab">space.${n} · ${v}</span><span class="bar" style="width:${v}"></span></div>`).join('')}
    <h3>Radius</h3>
    <div class="radii">${radii.map(([n, v]) => `<div class="r" style="border-radius:${v}">${n}<br>${v}</div>`).join('')}</div>
  </section>

  <section>
    <h2>Button — component</h2>
    <p class="desc">One component, everything from tokens — variant × size × state. The rules live in button.contract.yaml; the same button.css drives both this gallery and Button.tsx.</p>
    <h3>Variants × sizes</h3>
    <div class="bgrid">
      ${vsRows}
    </div>
    <h3>States <span style="font-weight:400;text-transform:none;letter-spacing:0;color:var(--muted)">(primary · md)</span></h3>
    <div class="states">
      ${statesRow}
    </div>
  </section>

  <section>
    <h2>Checkbox — component</h2>
    <p class="desc">Default and danger variants — danger for destructive selection like a "Remove" column. From checkbox.* tokens.</p>
    <div class="bgrid">
      <div class="brow"><span class="vlabel"></span><span class="cap" style="width:34px">Off</span><span class="cap" style="width:34px">On</span><span class="cap" style="width:66px">Disabled</span><span class="cap">Disabled on</span></div>
      ${cbRows}
    </div>
  </section>

  <section>
    <h2>Table — component</h2>
    <p class="desc">Selectable rows with a danger checkbox column, text cells, and a status cell (FAIL = error tint, CAUTION = warning tint, PASS = plain). The header checkbox is the Select All control — shown here indeterminate because some but not all rows are selected. Toolbar scopes (page vs. all AOIs) sit above.</p>
    <div style="max-width:620px">
      <div class="tbar">
        <button class="tbar__filter" aria-label="Filter samples" aria-expanded="false" aria-controls="tbar-filter-input" data-filter-toggle><svg width="18" height="15" viewBox="0 0 18 15" fill="currentColor"><rect width="17.939" height="3" rx="1"/><rect x="2.98926" y="6" width="11.9593" height="3" rx="1"/><rect x="5.97949" y="12" width="5.97966" height="3" rx="1"/></svg></button>
        <input id="tbar-filter-input" class="tbar__input" type="search" placeholder="Filter samples…" aria-label="Filter samples" hidden>
        <div class="tbar__scopes">
          <button class="tbar__scope" aria-pressed="false">Select All Samples (100)</button>
        </div>
      </div>
      <table class="table" data-table-demo>
        <thead><tr>
          <th class="table__col--select"><span class="th-inner">${cbCell('danger', false, false)}Remove</span></th>
          <th><span class="th-inner">Sample Name</span></th><th><span class="th-inner">DCC File</span></th><th><span class="th-inner">QC Status</span></th>
        </tr></thead>
        <tbody>
          ${tRows}
        </tbody>
      </table>
    </div>
    <p class="note">The header checkbox is Select All: it starts indeterminate (3 of ${tData.length} selected); click it to select every row on the page, click again to clear.</p>
  </section>

  <section>
    <h2>Pagination — component</h2>
    <p class="desc">Page navigation — the active page shows a colored underline. From pagination.* tokens. The total / page-size / go-to footer composes around it.</p>
    <div style="max-width:620px">
      ${pagesNav}
      <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 20px;color:var(--color-text-muted);font-size:14px;flex-wrap:wrap">
        <span>100 total samples</span>
        <div class="select" style="font-size:14px">
          <span class="select__label" id="ps-lbl">Page size</span>
          <div class="select__control">
            <button type="button" class="select__trigger" aria-haspopup="listbox" aria-expanded="false" aria-controls="ps-menu" aria-labelledby="ps-lbl">
              <svg class="select__caret" viewBox="0 0 60 60" fill="currentColor" aria-hidden="true"><polygon points="3.6,16.7 56.5,16.7 30,46.7"/></svg>
              <span class="select__value">15</span>
            </button>
            <ul class="select__menu" role="listbox" id="ps-menu" hidden aria-labelledby="ps-lbl">
              <li role="option" class="select__option" aria-selected="true">15</li>
              <li role="option" class="select__option">30</li>
              <li role="option" class="select__option">50</li>
            </ul>
          </div>
        </div>
        <span style="display:inline-flex;align-items:center;gap:8px">Page <input value="1" aria-label="Go to page" style="width:48px;font:inherit;padding:6px 8px;border:1px solid var(--color-border-strong);border-radius:var(--radius-sm);background:var(--color-background-surface);color:var(--color-text-default)"> <button class="btn btn--primary btn--sm">Go</button></span>
      </div>
    </div>
    <p class="note">The page-size dropdown is the real Select component; "Go" reuses Button.</p>
  </section>

  <section>
    <h2>Select — component</h2>
    <p class="desc">Custom dropdown — button trigger + listbox popup, keyboard-navigable (arrows, Enter, Esc). The highlighted option uses the subtle background. Click to open. The menu's shadow comes from the elevation scale (select.menu-shadow → elevation.md).</p>
    <div class="select">
      <span class="select__label" id="sel-lbl">Simple Drop Down</span>
      <div class="select__control">
        <button type="button" class="select__trigger" aria-haspopup="listbox" aria-expanded="false" aria-controls="sel-menu" aria-labelledby="sel-lbl">
          <svg class="select__caret" viewBox="0 0 60 60" fill="currentColor" aria-hidden="true"><polygon points="3.6,16.7 56.5,16.7 30,46.7"/></svg>
          <span class="select__value">Select Item</span>
        </button>
        <ul class="select__menu" role="listbox" id="sel-menu" hidden aria-labelledby="sel-lbl">
          <li role="option" class="select__option">Item 1</li>
          <li role="option" class="select__option" aria-selected="true">Item 2</li>
          <li role="option" class="select__option">Item 3</li>
          <li role="option" class="select__option">Item 4</li>
          <li role="option" class="select__option">Item 5</li>
        </ul>
      </div>
    </div>
    <div class="select select--detailed" style="margin-left:64px;vertical-align:top">
      <span class="select__label" id="dsel-lbl">Detailed Drop Down</span>
      <div class="select__control">
        <button type="button" class="select__trigger" aria-haspopup="listbox" aria-expanded="false" aria-controls="dsel-menu" aria-labelledby="dsel-lbl">
          <svg class="select__caret" viewBox="0 0 60 60" fill="currentColor" aria-hidden="true"><polygon points="3.6,16.7 56.5,16.7 30,46.7"/></svg>
          <span class="select__value">Select Item</span>
        </button>
        <ul class="select__menu" role="listbox" id="dsel-menu" hidden aria-labelledby="dsel-lbl">
          ${detailedOptions}
        </ul>
      </div>
    </div>
  </section>

  <section>
    <h2>Tooltip \u2014 component</h2>
    <p class="desc">A dark overlay panel with an arrow, composing five ways: a short centred label (the default), body text alone, a title and body, a title with field/value rows, and a title with a colour legend. Field values and legend values share one column so they line up. Sample content only \u2014 the shapes are what the component guarantees.</p>
    <div style="display:flex;flex-wrap:wrap;gap:56px;align-items:flex-start;padding-bottom:16px">
      ${tip('<p class="tooltip__body">Sequence coverage: 98.2%</p>', ' tooltip--label')}
      ${tip(`<p class="tooltip__body">${tipBlurb}</p>`)}
      ${tip(`${tipTitle('Sequence Coverage')}<p class="tooltip__body">${tipBlurb}</p>`)}
      ${tip(`${tipTitle('Percent Sequence')}${tipRows([['% Seq 90d', '73.884'], ['% Seq 60d', '75.495'], ['% Seq 30d', '41.462'], ['% Seq All', '26.065%']])}`)}
      ${tip(`${tipTitle('Collection Site', 'yellow-500')}${tipRows(
        [['Sample Location', 'Treatment plant'], ['Jurisdiction', 'Statewide'], ['County', 'Example County'], ['Population Served', '2,200,000'], ['First Sampling Date', '2022-08-07']],
        [['yellow-500', 'Lineage A', '90%'], ['blue-500', 'Lineage B', '9%'], ['violet-500', 'Lineage C', '1%']]
      )}`)}
    </div>
    <p class="note">Swatch colours are passed in as token references, never raw hex. The arrow side follows the placement modifier \u2014 <code>tooltip--top</code> sits above its target and points down.</p>
  </section>

  <section>
    <h2>Components</h2>
    <p class="desc">Live previews, styled only with the tokens above. Change a token → every component updates.</p>
    <div class="previews">
      <div class="pv"><h4>Chips</h4>
        <div class="chiprow">
          ${chips.map(c => `<span class="tag" style="background:var(--chip-${c}-bg)">${c}</span>`).join('')}
        </div>
      </div>
      <div class="pv"><h4>Input</h4>
        <div class="field"><label>Sample name</label><input class="input" value="RNA-seq run 42"></div>
      </div>
    </div>
    <h3 style="margin-top:24px">Feedback</h3>
    <div class="alerts">
      <div class="alert" style="background:var(--color-feedback-success-bg);color:var(--color-feedback-success-fg)">Analysis complete.</div>
      <div class="alert" style="background:var(--color-feedback-error-bg);color:var(--color-feedback-error-fg)">Upload failed — check the file format.</div>
      <div class="alert" style="background:var(--color-feedback-warning-bg);color:var(--color-feedback-warning-fg)">Low sample count may affect results.</div>
      <div class="alert" style="background:var(--color-feedback-info-bg);color:var(--color-feedback-info-fg)">New comparison track available.</div>
    </div>
    <p class="note">Every color, radius and space above is a token reference — nothing is hardcoded.</p>
  </section>
</div>
<script>
(function(){
  var t=document.querySelector('[data-table-demo]');
  if(t){
    var head=t.querySelector('thead .checkbox__input');
    var rows=[].slice.call(t.querySelectorAll('tbody .checkbox__input'));
    var sall=document.querySelector('.tbar__scope');
    var sync=function(){var n=rows.filter(function(r){return r.checked;}).length;var all=n===rows.length&&rows.length>0;head.checked=all;head.indeterminate=n>0&&!all;if(sall)sall.setAttribute('aria-pressed',String(all));};
    head.addEventListener('change',function(){var c=head.checked;rows.forEach(function(r){r.checked=c;});sync();});
    rows.forEach(function(r){r.addEventListener('change',sync);});
    if(sall)sall.addEventListener('click',function(){var all=rows.length>0&&rows.every(function(r){return r.checked;});rows.forEach(function(r){r.checked=!all;});sync();});
    sync();
  }
  var fbtn=document.querySelector('[data-filter-toggle]'), finput=document.getElementById('tbar-filter-input');
  if(fbtn&&finput){fbtn.addEventListener('click',function(){var open=fbtn.getAttribute('aria-expanded')==='true';fbtn.setAttribute('aria-expanded',String(!open));if(open){finput.hidden=true;}else{finput.hidden=false;finput.focus();}});}
  [].slice.call(document.querySelectorAll('.pagination')).forEach(function(nav){
    var pages=[].slice.call(nav.querySelectorAll('.pagination__item[aria-label^="Page"]'));
    var jf=nav.querySelector('[data-jump="first"]'), jl=nav.querySelector('[data-jump="last"]');
    var prev=nav.querySelector('[aria-label="Previous page"]'), next=nav.querySelector('[aria-label="Next page"]');
    function idx(){for(var i=0;i<pages.length;i++){if(pages[i].getAttribute('aria-current')==='page')return i;}return -1;}
    function update(){var i=idx(),first=i<=0,last=i===pages.length-1;if(jf)jf.disabled=first;if(prev)prev.disabled=first;if(jl)jl.disabled=last;if(next)next.disabled=last;}
    function activate(n){if(n<0||n>=pages.length)return;pages.forEach(function(b){b.removeAttribute('aria-current');});pages[n].setAttribute('aria-current','page');update();}
    pages.forEach(function(btn,n){btn.addEventListener('click',function(){activate(n);});});
    if(jf)jf.addEventListener('click',function(){activate(0);});
    if(jl)jl.addEventListener('click',function(){activate(pages.length-1);});
    if(prev)prev.addEventListener('click',function(){activate(idx()-1);});
    if(next)next.addEventListener('click',function(){activate(idx()+1);});
    update();
  });
  [].slice.call(document.querySelectorAll('.select')).forEach(function(sel){
    var trig=sel.querySelector('.select__trigger'),menu=sel.querySelector('.select__menu'),val=sel.querySelector('.select__value'),opts=[].slice.call(sel.querySelectorAll('.select__option'));
    if(!trig||!menu||!val)return;
    function close(){menu.hidden=true;trig.setAttribute('aria-expanded','false');}
    function open(){menu.hidden=false;trig.setAttribute('aria-expanded','true');}
    trig.addEventListener('click',function(){menu.hidden?open():close();});
    opts.forEach(function(o){o.addEventListener('click',function(){opts.forEach(function(x){x.setAttribute('aria-selected','false');});o.setAttribute('aria-selected','true');var lb=o.querySelector('.select__option-label');val.textContent=(lb||o).textContent;close();});});
    trig.addEventListener('keydown',function(e){if(e.key==='Escape'){close();}else if((e.key==='ArrowDown'||e.key==='Enter'||e.key===' ')&&menu.hidden){e.preventDefault();open();}});
    document.addEventListener('mousedown',function(e){if(!sel.contains(e.target))close();});
  });
})();
</script>
</body></html>`;

fs.writeFileSync(path.join(ROOT, 'dist', 'index.html'), html);
console.log('✔ wrote dist/index.html — open it in a browser to see the system.');
