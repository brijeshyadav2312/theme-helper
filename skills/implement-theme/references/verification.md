# Verification

The generated theme is solved for the full role contract, but integration can
still break contrast by pairing the wrong roles.

## Automated audit

```bash
node scripts/audit-theme.mjs --theme assets/default.theme.json
```

The script checks WCAG 2.2 AA ratios for body, large text, borders, focus,
form controls, status, switch, scrollbar, chart, and overlay pairs in both
modes. It exits `1` when any pair fails.

Useful flags:

- `--json` prints a machine-readable report.
- `--min-text <n>` overrides the 4.5 body-text floor.
- `--min-ui <n>` overrides the 3.0 UI/non-text floor.
- `--verbose` lists every passing pair, not just failures.

Expected output for the bundled theme:

```text
Theme 5B6CFF (theme-5b6cff-w9uih1)
light: 100% (… pairs)  dark: 100% (… pairs)
PASS
```

Exact pair counts depend on the theme and on your overrides.

## What the audit does not cover

- Font size, weight, and actual rendered text. WCAG large text (18.66px bold or
  24px regular) uses the lower floor.
- Non-color cues: icons, labels, underlines, and patterns.
- Motion, zoom, reflow, and keyboard order.
- APCA. The solver uses APCA, but the portable audit script uses WCAG because
  it is deterministic and widely supported. Use the Theme Helper web app or
  `npm run cli -- audit <theme.json>` for APCA diagnostics.

## Manual QA checklist

Test both light and dark mode:

- [ ] Body, secondary, caption, placeholder, disabled, and link text.
- [ ] Primary, secondary, outline, ghost, and destructive buttons.
- [ ] Hover, focus-visible, active, selected, and disabled states.
- [ ] Inputs, selects, textareas, checkboxes, radios, and switches.
- [ ] Focus rings on every interactive element, including icon buttons.
- [ ] Badges, alerts, toasts, inline validation, and status text.
- [ ] Tables, zebra rows, sticky headers, and selected rows.
- [ ] Modals, drawers, menus, tooltips, and their scrims.
- [ ] Skeletons, code blocks, and empty states.
- [ ] Charts in grayscale, with patterns, and with direct labels.
- [ ] Browser zoom at 200% and a 320px viewport.
- [ ] Forced-colors / high-contrast mode.
- [ ] `prefers-reduced-motion` does not hide focus treatment.

## Common failures and fixes

| Symptom | Cause | Fix |
| --- | --- | --- |
| White text on a tinted callout fails | `accent-contrast` used on `accent-subtle` | Use `text` or `accent-text` on `accent-subtle`. |
| Primary button label is low contrast | Label uses `text` instead of `accent-contrast` | Use `accent-contrast` on `accent`, `accent-hover`, and `accent-active`. |
| Input text disappears on focus | `input-bg` changes but `input-text` does not | Keep `input-text` and `input-bg` paired; change only the border on focus. |
| Dark-mode borders vanish | `border-subtle` used for a functional boundary | Use `border` or `border-strong` for controls; reserve `border-subtle` for decoration. |
| Switch thumb disappears on one track | Hardcoded white thumb | Use `switch-thumb`; it is solved against both track states. |
| Link looks like body text | `text-link` equals `text` | Use `text-link` and underline it; do not rely on hue alone. |
| Disabled text is unreadable | `text-disabled` used for enabled content | Use `text-muted` for enabled secondary content. |
| Charts fail in grayscale | Series distinguished by hue only | Add markers, patterns, or direct labels; use `chart-1..8` for color. |
| Audit passes but UI fails | Wrong role pairing or opacity | Check computed styles; avoid `opacity` on text and borders. |

## Regenerating

If the brand color, personality, contrast, or dark strategy changes, regenerate
the theme JSON and re-run `apply-theme.mjs`. Do not patch individual hex values.
The solver guarantees all role pairs move together.

To compare two themes:

```bash
node scripts/audit-theme.mjs --theme old.theme.json --json > old-audit.json
node scripts/audit-theme.mjs --theme new.theme.json --json > new-audit.json
```

## Troubleshooting the apply script

- `target file not found`: pass `--target` with the real CSS entry point or use
  `--stdout` to inspect the block first.
- `no marked block found, appending`: expected on first run.
- Duplicate variables: the script replaces its own marked block. Remove any
  older manual duplicate declarations before re-running.
- Prefix mismatch: pass the same `--prefix` used by the components.
- Dark mode not switching: the project may use `prefers-color-scheme` or a
  different attribute. Adapt the dark selector after applying, or use the CLI
  `--system-fallback` export.
