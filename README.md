# Theme Helper

Generate an accessible, production-ready UI color system from a single brand color.

Theme Helper turns one hex seed into a complete 89-role theme for light and dark
mode, then verifies every text, border, control, status, and chart pairing against
WCAG 2.2 and APCA. It ships as a web editor, a CLI, and an agent skill with
framework exports.

## What you get

- **One seed, complete system.** Twelve-step accent, neutral, success, warning,
  danger, and info palettes plus semantic roles for surfaces, text, borders,
  accent, forms, focus, overlays, controls, and charts.
- **Contrast is solved, not suggested.** Role assignment runs an iterative solver
  against a 120+ pair contract. Solid fills snap to the nearest accessible
  lightness. Hover, active, and selected states are derived from the solved fill.
- **Both modes in one pass.** Light and dark roles are generated together with
  tonal, dim, and contrast dark strategies.
- **Personality without guesswork.** `precise`, `warm`, `vivid`, `soft`,
  `editorial`, and `mono` shape chroma curves, canvas families, and tint strength.
- **Export anywhere.** CSS variables, Tailwind v4, shadcn/ui, DTCG tokens,
  daisyUI, Bootstrap 5.3, Material UI, and raw Theme IR JSON.
- **Independent audit.** A second package re-checks the finished theme for
  contrast, ramp monotonicity, gamut safety, duplicate colors, and pure extremes.
- **Agent-ready.** `skills/implement-theme` contains a portable workflow,
  deterministic apply/audit scripts, and reference docs.

## Quick start

Requires Node 20+.

```bash
npm install
npm run dev
```

Open the printed Vite URL. The editor state lives in the URL, so any theme is
shareable and reproducible.

```bash
# Everything
npm test
npm run typecheck
npm run build

# CLI
npm run cli -- generate --seed "#0f766e" --personality vivid --out .theme
npm run cli -- audit .theme/theme-*.theme.json
npm run cli -- export .theme/theme-*.theme.json --format all --out .theme/exports
```

## CLI

```
theme-helper generate [options]
theme-helper audit <theme.json> [--json]
theme-helper export <theme.json> [--format css,tailwind] [--out dir]
```

Options: `--seed`, `--personality`, `--contrast`, `--dark-strategy`, `--radius`,
`--canvas`, `--neutral-tint`, `--hue-shift`, `--name`, `--format`, `--out`,
`--json`, `--quiet`, `-h`, `-v`.

Examples:

```bash
# Generate and write every export format
npm run cli -- generate \
  --seed "#7c3aed" \
  --personality vivid \
  --canvas warm \
  --contrast 80 \
  --dark-strategy contrast \
  --format all \
  --out .theme

# Audit a generated theme as JSON
npm run cli -- audit .theme/theme-*.theme.json --json

# Export only Tailwind and shadcn
npm run cli -- export .theme/theme-*.theme.json --format tailwind,shadcn --out .theme/exports
```

Generated CSS uses the `th` prefix by default:

```css
:root {
  color-scheme: light;
  --th-background: #fafbfc;
  --th-text: #232426;
  /* ... */
}

.dark,
[data-theme="dark"] {
  color-scheme: dark;
  --th-background: #0e0e0f;
  --th-text: #edeef1;
  /* ... */
}
```

## Theme contract

The contract is defined in `packages/theme-ir`:

- **89 roles** across Base, Text, Border, Accent, Status, Form, Focus, Overlay,
  Control, and Chart groups.
- **120+ pair rules** with APCA and WCAG targets per category (body, large text,
  UI, non-text, decorative).
- **6 palettes** with 12 light and 12 dark steps each.
- **Config validation and clamping** for seed, personality, contrast, radius,
  canvas preset, neutral tint strength, hue shift, and dark strategy.

The solver never emits pure `#000` or `#fff` for semantic roles and never places
white on a colored fill by assumption. `accent-contrast`, `solid-text`, and status
contrast roles are computed against their actual fills.

## Canvas

Canvas separates the surface family from the brand accent. The accent stays at
the seed hue while backgrounds, borders, and neutral text shift to the chosen
family.

| Canvas | Feel |
| --- | --- |
| `auto` | Follows the seed hue; achromatic seeds stay neutral. |
| `neutral` | Pure gray surfaces with no tint. |
| `warm` | Paper and sand surfaces. |
| `cool` | Mist and slate surfaces. |
| `sage` | Soft green surfaces. |
| `rose` | Dusty pink surfaces. |

`--neutral-tint` controls canvas strength from `0` to `1` and defaults to `0.35`.
`neutral` ignores strength so surfaces stay achromatic. Tinted canvases get a
slight paper-like lightness shift so warm and cool families remain visible in
light mode. The solver recalculates every text and control pairing after the
canvas changes.

## Web app

`apps/web` is a Vite + React editor with:

- Brand seed picker, accent hue, canvas presets and strength, personality,
  contrast, dark strategy, and radius controls.
- App, component gallery, and marketing previews at desktop and mobile widths.
- Light/dark preview toggle and URL-persisted state.
- Token inspector with per-role contrast margins.
- Audit panel with scores and issue details.
- Export panel with format selection, prefix, palette toggle, system fallback,
  copy, and download.

Preview variables use the `pv` prefix so they cannot collide with exported `th`
tokens.

## Deploy to Vercel

This repository is a workspace monorepo. Configure the Vercel project with
`apps/web` as its **Root Directory**. The checked-in `apps/web/vercel.json`
installs the root workspace dependencies, runs the root workspace build, and
serves the web workspace output:

```text
Root directory: apps/web
Install command: cd ../.. && npm ci --include=dev
Build command: cd ../.. && npm run build
Output directory: dist
Framework: Vite
```

This is important because the web workspace imports source packages from
`packages/*` and the TypeScript/Vite toolchain is installed at the repository
root.

## Packages

| Package | Responsibility |
| --- | --- |
| `@theme-helper/theme-ir` | Role contract, pair rules, config normalization, Zod schema, theme helpers. |
| `@theme-helper/color-engine` | OKLCH conversion, gamut mapping, APCA/WCAG math, ramps, personalities, accessibility fixes. |
| `@theme-helper/role-solver` | Baseline role assignment, iterative contrast solver, state derivation, scoring, diagnostics. |
| `@theme-helper/audit` | Independent contract checks and human-readable reports. |
| `@theme-helper/exporters` | CSS, Tailwind v4, shadcn/ui, DTCG, daisyUI, Bootstrap, MUI, JSON. |
| `@theme-helper/cli` | `generate`, `audit`, and `export` commands. |

## Agent skill

`skills/implement-theme` is a portable skill for coding agents:

```bash
node skills/implement-theme/scripts/apply-theme.mjs \
  --theme skills/implement-theme/assets/default.theme.json \
  --target src/styles/globals.css \
  --prefix app \
  --palettes \
  --radius

node skills/implement-theme/scripts/audit-theme.mjs \
  --theme skills/implement-theme/assets/default.theme.json
```

The apply script is idempotent: it writes a marked block and replaces it on later
runs. The audit script has no dependencies and exits non-zero on WCAG failures.
See `skills/implement-theme/SKILL.md` and its one-level-deep references.

## Development

```
apps/web/                     Vite + React editor
packages/theme-ir/            contract and schemas
packages/color-engine/        color science
packages/role-solver/         contrast solver
packages/audit/               independent audit
packages/exporters/           framework output
packages/cli/                 command line
skills/implement-theme/       agent workflow and assets
scripts/smoke.ts              7,032-combination stress harness
scripts/build-skill-assets.ts regenerate bundled skill theme assets
```

Commands:

```bash
npm run dev            # web editor
npm run build          # typecheck + production build
npm test               # vitest
npm run test:watch     # vitest watch
npm run typecheck      # tsc --noEmit
npm run cli -- --help  # CLI help
npm run generate:sample # rebuild skill assets
npx tsx scripts/smoke.ts
```

The smoke harness runs 16 seeds × 6 personalities × 6 canvas presets × 3 dark
strategies × 4 contrast levels, plus canvas-tint extremes, and fails if any
contract diagnostic appears.

### Notes for Windows

If PowerShell blocks `npm.ps1`, use `npm.cmd` and `npx.cmd`:

```powershell
& npm.cmd install
& npx.cmd vitest run
```

## Design decisions

- **OKLCH + APCA.** Perceptual lightness and modern contrast targets produce more
  even ramps than HSL and WCAG alone.
- **Targets scale with intent.** `contrast` scales APCA targets between 0.85× and
  1.2× and caps them where tinted surfaces cannot physically comply. WCAG AA
  floors stay fixed at 4.5 and 3.
- **Solid fills may move.** If the seed is too light or too dark for its
  on-color, the fill snaps to the nearest accessible key lightness with a safety
  margin. Brand hue is preserved; exact seed lightness is not.
- **Dynamic states.** Hover and active fills shift away from the on-color and are
  clamped to avoid pure black or white.
- **Canvas is a family, not a raw fill.** Presets shift the neutral hue and add a
  restrained paper-like depth instead of accepting any saturated background
  color. Contrast is solved again after every change.
- **No magic whites.** Every on-color is solved, including status badges, solid
  buttons, switch thumbs, and selection text.
- **Mode-aware overlays.** Scrims and backdrops are dark in both modes instead of
  using a light wash in light mode.

## License

Private project. Add a license before distributing.
