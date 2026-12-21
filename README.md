# Elsie Design System

**🔗 [Live Storybook](https://aimartih.github.io/elsie-ds/)** — browse the components interactively.

![verify](https://github.com/aimartih/elsie-ds/actions/workflows/verify.yml/badge.svg)
![deploy](https://github.com/aimartih/elsie-ds/actions/workflows/deploy-storybook.yml/badge.svg)

A token-driven design system: one token source builds both the code
(CSS custom properties, a typed TS module) and — via Tokens Studio — Figma.
Every component ships with a contract, and a set of automated gates fails the
build when the system's rules are broken.

## The five pillars

| Pillar | Status |
| --- | --- |
| 1. Tokens from one source → Figma + code | ✅ DTCG tokens → Style Dictionary (CSS/TS/JSON); Tokens Studio for Figma |
| 2. A contract per component, with usage rules | ✅ `components/*/*.contract.yaml`, validated in CI |
| 3. Checks that fail the build | ✅ `npm run verify` — contrast, token coverage, contracts |
| 4. A number for how much shipped UI comes from the system | ⏳ adoption metric — not yet wired |
| 5. An owner who can say no | ⏳ contracts carry `owner:` (currently `TBD`) |

## Layout

```
tokens/         primitive → semantic → component  (DTCG JSON, the one source)
build/          Style Dictionary config + the gate scripts + reference generator
components/     one folder per component: .css, .tsx, .contract.yaml
dist/           generated — CSS vars, TS, flat JSON, and the living reference
```

## Getting started

```bash
npm install
npm run verify        # run every gate (what CI runs)
npm run build         # just rebuild dist/ from the tokens
npm run reference     # regenerate dist/index.html (the living reference)
```

Open `dist/index.html` to see the system.

## The gates (`npm run verify`)

Any gate that fails exits non-zero and fails the build.

- **Contrast** (`npm run contrast`) — every semantic text/UI color pair is checked
  against WCAG 2.2 AA. Pairs live in `build/contrast-check.mjs`.
- **Token coverage** (`npm run lint`) — component stylesheets may not hardcode a
  color (`#hex`, `rgb/rgba/hsl`) or a `box-shadow`; those must be tokens. Scope is
  the themeable/brandable values, not every structural px. Escape hatch for a
  deliberate literal: append `/* allow-literal: <reason> */` to the line.
- **Contracts** (`npm run contracts`) — every component must have a complete
  `.contract.yaml` (required fields present) and every token it lists in
  `tokens_allowed` must actually exist. A `TBD` owner is a warning, not a
  failure — flip it to an error once owners are assigned (pillar #5).

## How the checks are wired

- **Locally** — a pre-commit hook runs `verify` before a commit lands. Enable it
  once per clone:
  ```bash
  git config core.hooksPath .githooks
  ```
- **In CI** — `.github/workflows/verify.yml` runs `verify` on every push to
  `main` and every pull request. Make it a *required* status check in branch
  protection so nothing merges red.

## Contributing

`main` is protected. Changes go through a pull request, and the `verify` check must pass before merging.

1. Branch off `main`: `git checkout -b change/short-description`
2. Edit tokens (`tokens/`), components (`components/`), or contracts (`*.contract.yaml`)
3. Run `npm run verify` locally. The pre-commit hook runs it too.
4. Push and open a pull request. CI re-runs `verify` (contrast, token lint, contract validation, build).
5. Merge once the check is green. The Storybook site redeploys to GitHub Pages automatically.

A change fails the build if a color pair drops below WCAG 2.2 AA contrast, a component uses a raw hex or shadow instead of a token, or a contract is missing required fields.

## Security / dependency audit

All dependencies here are **build tooling** (Style Dictionary, js-yaml) — they run
on this repo's own token files, locally and in CI. Nothing is shipped to a browser
or a server, so advisories against them don't reach a deployed surface or
untrusted input.

`npm install` may report audit findings in transitive dependencies (e.g. the
`glob` / `minimatch` / `cross-spawn` chain under Style Dictionary). Policy:

- Run `npm audit fix` (non-breaking) and commit the updated `package-lock.json`.
- Do **not** run `npm audit fix --force` — it bumps Style Dictionary across a major
  and can break the build. The remaining dev-only findings clear when Style
  Dictionary ships an update that bumps its own dependencies.
- `npm run verify` must still pass after any dependency change.

## Figma

Tokens import into Figma via the Tokens Studio plugin (Token Format = W3C DTCG).
Run `node build/make-tokens-studio.mjs` to produce the import file.
