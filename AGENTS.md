# AGENTS.md

Guidance for coding agents working in this repository.

## Commands

Use Windows PowerShell. `npm.ps1` may be blocked by ExecutionPolicy, so prefer
`npm.cmd` and `npx.cmd`.

```powershell
& npm.cmd install
& npm.cmd run dev
& npm.cmd run build
& npm.cmd test
& npm.cmd run typecheck
& npx.cmd tsx scripts/smoke.ts
& npm.cmd run cli -- --help
```

`npm run build` typechecks the web app, then builds it with Vite. `npm test` runs
Vitest. There is no separate lint step.

## Structure

```
apps/web/                     Vite + React editor
packages/theme-ir/            roles, pair rules, config, Zod schema
packages/color-engine/        OKLCH, APCA/WCAG, ramps, personalities
packages/role-solver/         role assignment and contrast iteration
packages/audit/               independent audit
packages/exporters/           CSS and framework exporters
packages/cli/                 generate/audit/export
skills/implement-theme/       portable agent skill
scripts/smoke.ts              7,032-combination stress harness
```

Use the `@theme-helper/*` path aliases from `tsconfig.json`; `vitest.config.ts`
maps them to package sources.

## Invariants

- `theme-ir` is the contract. Do not add roles or pair rules in the solver or UI.
- Every role must exist in both `modes.light` and `modes.dark`, with a valid hex
  value.
- Role colors must not be pure `#000000` or `#ffffff`. The audit warns on them.
- Do not hardcode white/black on-colors. Use `accent-contrast`, `solid-text`,
  `<status>-contrast`, `text-inverse`, `switch-thumb`, or `selection-text`.
- `accent-contrast` only pairs with `accent`, `accent-hover`, `accent-active`.
  `text-inverse` only pairs with `surface-inverse`.
- Ramp ladders are direction-aware. Light ladders descend in lightness; dark
  ladders ascend. Do not replace `monotonic()` with a one-direction helper.
- Canvas presets belong in `theme-ir`. `auto` follows the seed hue for chromatic
  seeds and falls back to neutral for achromatic seeds.
- Solid fills may snap away from the seed lightness to stay accessible. Preserve
  hue, not exact lightness.
- APCA targets scale with `contrast` and are capped by `MAX_APCA_TARGET` (82) to
  avoid impossible tinted-surface targets. WCAG floors stay 4.5/3.
- CSS variables default to the `th` prefix. Preview uses `pv` to avoid collisions.
- JSON and DTCG exports must never include comment headers.
- The solver must remain deterministic for the same config. IDs derive from config
  and a stable hash.

## Accessibility

The role contract is the source of truth. When adding a pair, add it to
`packages/theme-ir/src/pairs.ts` with an APCA target, a WCAG floor, and a category,
then update the baseline assignment in `packages/role-solver` if the role is new.
Run:

```powershell
& npm.cmd test
& npx.cmd tsx scripts/smoke.ts
```

The smoke harness must finish with `failures: 0`. Marginal diagnostics are not
acceptable; fix the solver, not the test.

## Web app

- State is URL-persisted via `apps/web/src/lib/settings.ts`. Keep new settings
  clamped and backward-compatible.
- Preview surfaces read `--pv-*` variables from `previewStyle()`. Do not use
  exported `--th-*` names inside preview components.
- Keep the three preview tabs (`app`, `components`, `marketing`) structurally
  different; they catch different role pairings.
- The app chrome is plain CSS in `apps/web/src/styles.css`. Do not add a UI
  framework.

## Skill

`skills/implement-theme` must stay portable:

- Scripts under `scripts/` use only Node built-ins.
- Reference docs stay one level deep from `SKILL.md`.
- `apply-theme.mjs` must remain idempotent via its marker block.
- `audit-theme.mjs` must remain dependency-free and exit non-zero on failure.
- Do not rename semantic roles in the skill docs without updating `theme-ir`.

## Style

- TypeScript ESM, strict mode, `noUncheckedIndexedAccess`.
- No comments unless they explain non-obvious math or constraints.
- Follow existing formatting; no new dependencies without a clear reason.
- Keep the UI readable at 320px and at 200% zoom.

## Before finishing

1. `& npx.cmd tsc -p tsconfig.json --noEmit`
2. `& npx.cmd vitest run`
3. `& npx.cmd tsx scripts/smoke.ts`
4. `& npm.cmd run build`
5. If the skill changed, run both skill scripts against
   `skills/implement-theme/assets/default.theme.json`.
