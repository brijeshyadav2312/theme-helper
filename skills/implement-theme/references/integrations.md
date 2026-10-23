# Framework integrations

Generate framework-specific output with the CLI:

```bash
npm run cli -- generate --seed "#0f766e" --format all --out .theme
```

Each exporter maps the same semantic roles onto the framework's token names.

## Plain CSS

Use `scripts/apply-theme.mjs` for the semantic roles, or copy
`assets/default.css` as a starting point. The generated CSS includes:

```css
:root {
  color-scheme: light;
  --th-background: ...;
}

.dark,
[data-theme="dark"] {
  color-scheme: dark;
  --th-background: ...;
}
```

Add `--system-fallback` to the CLI export (or use the web app's "System dark
fallback" option) to emit a `prefers-color-scheme` block. Toggle dark mode by
adding `class="dark"` or `data-theme="dark"` to `<html>`.

## Tailwind CSS v4

Export format: `tailwind`. The output contains `@import "tailwindcss"`,
`:root` and `.dark` variable blocks, and an `@theme inline` mapping:

```css
@theme inline {
  --color-background: var(--th-background);
  --color-text: var(--th-text);
}
```

Then use `bg-background`, `text-text`, `border-border`, and so on. The default
prefix is `th`; pass `--prefix` to change it. Tailwind v4 reads the
`@theme` block at build time.

## shadcn/ui

Export format: `shadcn`. The output maps Theme Helper roles onto shadcn tokens
(`--background`, `--foreground`, `--primary`, `--primary-foreground`,
`--ring`, `--sidebar-*`, `--chart-1..8`) and includes the radius scale.

- Place the file where the project imports its global CSS.
- Keep the project's existing `@custom-variant dark` if it differs.
- Do not rename shadcn tokens; components depend on them.
- `--muted` maps to `surface-sunken` and `--accent` maps to `accent-subtle`,
  matching shadcn's conventions rather than Theme Helper's accent fill.

## daisyUI

Export format: `daisyui`. The output defines two `@plugin "daisyui/theme"`
blocks, `<name>-light` and `<name>-dark`, with `default` and `prefersdark`
flags. Set the active theme with `data-theme="<name>-light"` or
`data-theme="<name>-dark"`.

daisyUI's `--color-accent` is a text accent in its system; the exporter maps it
from `accent-text`, not the solid `accent` fill.

## Bootstrap 5.3

Export format: `bootstrap`. The output defines `[data-bs-theme="light"]` and
`[data-bs-theme="dark"]` blocks with `--bs-body-bg`, `--bs-body-color`,
`--bs-primary`, `--bs-primary-rgb`, status colors, form variables, and focus
ring. Apply `data-bs-theme` to `<html>` and let Bootstrap's components inherit.

## Material UI

Export format: `mui`. The output is a TypeScript module:

```ts
import { lightTheme, darkTheme } from "./theme";
```

It uses `createTheme` with palettes for primary, secondary, error, warning,
success, info, background, text, divider, action, and the base radius. Choose
the theme with your existing color-mode provider.

## DTCG tokens

Export format: `dtcg`. The output is a valid DTCG JSON document with `$type`,
`$value`, and `$description` entries. Use it with Style Dictionary, Tokens
Studio, or any DTCG-aware pipeline. JSON and DTCG outputs never contain comment
headers, so they parse cleanly.

## Theme IR JSON

Export format: `json`. This is the full Theme IR: config, palettes, roles for
both modes, and metadata. Use it to re-run exports, audit later, or share a
theme between tools. Keep it in version control; it is deterministic for the
same config.

## Mixing frameworks

Prefer one source of truth: the Theme IR JSON. Generate per-framework files
from that JSON rather than copying hex values between files. If a project uses
Tailwind for layout and shadcn for components, import the shadcn output and add
the Tailwind `@theme inline` mappings from the Tailwind output.

## Existing design systems

If the project already has token names, keep them and map Theme Helper roles
onto the existing names. Do not rename established tokens just to match this
skill. The important invariant is that each foreground/background pair comes
from the same contrast-verified set.
