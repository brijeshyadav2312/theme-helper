---
name: implement-theme
description: Apply an accessible, role-based color system from Theme Helper to a web project. Use when adding a brand color or theme, wiring light/dark tokens, replacing hardcoded colors with semantic CSS variables, or auditing an existing palette for WCAG contrast.
---

# Implement Theme Helper

Use this skill to install a complete, accessible theme from a single seed color. The theme covers 89 semantic roles (surfaces, text, borders, accent, status, forms, focus, overlays, controls, charts) with WCAG 2.2 and APCA contrast already solved.

## Quick start

1. Inspect the target project's styling entry point and existing tokens.
2. Choose a theme:
   - Reuse `assets/default.theme.json` when the brand color is close to indigo `#5b6cff`.
   - Otherwise generate a new theme JSON with the Theme Helper CLI (see `references/generating-themes.md`).
3. Apply the variables:

```bash
node scripts/apply-theme.mjs --theme assets/default.theme.json --target src/styles/globals.css
```

4. Replace hardcoded colors in components with the semantic variables.
5. Verify:

```bash
node scripts/audit-theme.mjs --theme assets/default.theme.json
```

## Workflow

### 1. Inspect before editing

- Find the CSS entry point (`globals.css`, `app.css`, `index.css`, `styles.css`, or a framework equivalent).
- Note the existing dark-mode convention (`.dark`, `[data-theme="dark"]`, or `prefers-color-scheme`).
- Note the CSS variable prefix. Default to `--th-` for new projects; reuse an existing prefix when one is established.
- Do not overwrite unrelated variables or framework files.

### 2. Pick or generate a theme

Use the defaults unless the project already defines a direction:

| Setting | Default | When to change |
| --- | --- | --- |
| Seed | `#5b6cff` | Always match the product's brand color. |
| Personality | `precise` | `warm`, `vivid`, `soft`, `editorial`, or `mono` for a different brand voice. |
| Contrast | `70` | Raise for dense tools and older audiences; lower for editorial calm. |
| Dark strategy | `tonal` | `dim` for less glare, `contrast` for deeper surfaces. |
| Canvas | `auto` | `neutral`, `warm`, `cool`, `sage`, or `rose` to change the surface family. |
| Canvas strength | `0.35` | Raise for a stronger tint, lower for a quieter canvas. |
| Radius | `8` | Match the product's corner language. |

Read `references/generating-themes.md` for the CLI, personality, and canvas guidance.

### 3. Apply tokens

`scripts/apply-theme.mjs` writes one marked block into the target CSS file:

```css
/* theme-helper:start */
:root {
  --th-background: ...;
  /* ...light roles */
}
.dark,
[data-theme="dark"] {
  --th-background: ...;
  /* ...dark roles */
}
/* theme-helper:end */
```

Options:

```bash
node scripts/apply-theme.mjs \
  --theme path/to/theme.json \
  --target path/to/globals.css \
  --prefix app \
  --mode both \
  --palettes \
  --radius
```

- `--mode light|dark|both` limits emitted blocks.
- `--palettes` adds the 12-step `--<prefix>-accent-1` … `--<prefix>-neutral-12` scales.
- `--radius` adds `--<prefix>-radius`.
- `--stdout` prints the block instead of editing a file.
- `--dry-run` reports what would change.
- Re-running replaces the same marked block, so it is safe and idempotent.
- If the project uses `prefers-color-scheme` instead of a class, add `@media (prefers-color-scheme: dark)` around the dark block after applying, or use `assets/default.css` as a reference.

### 4. Replace hardcoded colors

Map every color to a role instead of copying hex values. Start with the common replacements:

| Instead of | Use |
| --- | --- |
| Page background | `background` |
| Card / panel | `surface`, raised surfaces `surface-raised` |
| Body text | `text` |
| Secondary text | `text-muted` |
| Captions / hints | `text-subtle` |
| Default border | `border` |
| Dividers | `border-subtle` |
| Primary button | `accent` + `accent-contrast` |
| Tinted callout | `accent-subtle` + `text` or `accent-text` |
| Input | `input-bg`, `input-border`, `input-text` |
| Keyboard focus | `focus-ring` or `border-focus` |
| Success / warning / danger / info | `<status>` fill + `<status>-contrast`, or `<status>-subtle` + `<status>-text` |
| Modal scrim | `overlay` / `backdrop` |

Read `references/semantic-roles.md` for the full role map and guidance.

### 5. Verify

Run the audit script and require a passing result:

```bash
node scripts/audit-theme.mjs --theme path/to/theme.json --json
```

Then check the UI manually in both modes:

- Primary, secondary, muted, disabled, and placeholder text.
- Buttons, links, focus rings, inputs, switches, badges, and charts.
- Hover, active, selected, and disabled states.
- Tooltips, menus, dialogs, toasts, skeletons, and code blocks.

Read `references/verification.md` for failure categories and fixes.

## Rules

- Never invent new role names; use the tokens in `references/semantic-roles.md`.
- Never place `accent-contrast` on `surface`; it is only for accent fills.
- Never place `text-inverse` on a normal surface; it is only for `surface-inverse`.
- Do not use raw `#000` or `#fff` for semantic roles. The generated scales already provide safe extremes.
- Keep light and dark values paired. A role must exist in both modes.
- Prefer semantic roles over palette steps in components. Palette steps are for charts, illustrations, and custom accents.
- Do not edit generated hex values by hand; regenerate the theme instead.
- Preserve existing project conventions for file names, module style, and indentation.

## Assets

- `assets/default.theme.json` — complete Theme IR for indigo `#5b6cff`, `precise`, contrast `70`, tonal dark.
- `assets/default.css` — ready-to-read CSS reference with light/dark blocks and the 12-step palettes.
- `scripts/apply-theme.mjs` — idempotent CSS injection with no dependencies.
- `scripts/audit-theme.mjs` — independent WCAG 2.2 audit of the role contract with no dependencies.

## References

- `references/generating-themes.md` — CLI options, personalities, contrast, canvas, and dark strategies.
- `references/semantic-roles.md` — all role groups, intended usage, and pairing rules.
- `references/integrations.md` — CSS, Tailwind, shadcn/ui, daisyUI, Bootstrap, MUI, and DTCG.
- `references/verification.md` — audit interpretation, manual QA, and troubleshooting.
