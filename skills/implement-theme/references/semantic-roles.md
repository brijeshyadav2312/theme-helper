# Semantic roles

Every role exists in both light and dark modes. Use `var(--<prefix>-<role>)`;
the default prefix is `th`.

## Base surfaces

| Role | Use |
| --- | --- |
| `background` | Page canvas. |
| `surface` | Default card, panel, and section background. |
| `surface-raised` | Elevated card, popover, dialog. |
| `surface-sunken` | Inset well, sidebar, table header. |
| `surface-overlay` | Menu, dropdown, and popover surface. |
| `surface-selected` | Selected row or list item. |
| `surface-inverse` | Inverted surface for tooltips and toasts. |

## Text

| Role | Use | Safe on |
| --- | --- | --- |
| `text` | Body and headings. | All neutral surfaces. |
| `text-muted` | Secondary text, metadata. | All neutral surfaces. |
| `text-subtle` | Captions and hints. | `background`, `surface`, `surface-raised`, `surface-overlay`. |
| `text-disabled` | Disabled labels. | Neutral surfaces; not required to meet AA. |
| `text-inverse` | Text on `surface-inverse`. | `surface-inverse` only. |
| `text-link` | Inline links. | All neutral surfaces. |
| `text-link-hover` | Hovered links. | All neutral surfaces. |
| `accent-text` | Accent-colored text or icon. | All neutral surfaces. |
| `accent-contrast` | Text or icon on accent fills. | `accent`, `accent-hover`, `accent-active` only. |
| `solid-text` | Text on neutral solid fills. | `solid`, `solid-hover`, `solid-active` only. |

## Borders and focus

| Role | Use |
| --- | --- |
| `border` | Default component border. |
| `border-subtle` | Low-emphasis divider and table rule. |
| `border-strong` | High-emphasis border. |
| `border-focus` | Input border while focused. |
| `border-disabled` | Disabled component border. |
| `focus-ring` | Keyboard focus ring. Never remove it without a replacement. |

## Accent

| Role | Use |
| --- | --- |
| `accent` | Primary button, active tab, key action. |
| `accent-hover` / `accent-active` | Pointer states for `accent`. |
| `accent-subtle` | Tinted background, selected chip, callout. |
| `accent-subtle-hover` / `accent-subtle-active` | Pointer states for the tint. |
| `accent-text` | Accent text or icon on neutral surfaces. |
| `accent-contrast` | Label or icon on `accent`. |
| `accent-border` | Accent outline and border. |

Use `accent-subtle` + `text` for quiet accent surfaces. Use `accent` +
`accent-contrast` for solid actions.

## Neutral solid controls

For a high-emphasis action that should not carry the brand hue:

| Role | Use |
| --- | --- |
| `solid` | Neutral solid button or toggle. |
| `solid-hover` / `solid-active` | Pointer states. |
| `solid-text` | Label or icon on `solid`. |
| `solid-border` | Border around a neutral solid control. |

## Forms

| Role | Use |
| --- | --- |
| `input-bg` | Text field, select, textarea background. |
| `input-border` | Resting border. |
| `input-border-hover` | Hovered border. |
| `input-border-focus` | Focused border. |
| `input-text` | Entered value. |
| `input-placeholder` | Placeholder text. |
| `input-disabled-bg` | Disabled field background. |
| `input-disabled-text` | Disabled field value. |

Pair `focus-ring` with `input-border-focus` for a visible, high-contrast focus
state. Do not rely on color alone: keep the ring or add an outline offset.

## Selection and overlays

| Role | Use |
| --- | --- |
| `selection-bg` | `::selection` background. |
| `selection-text` | `::selection` foreground. |
| `overlay` | Scrim behind modals. |
| `backdrop` | Backdrop behind sheets and drawers. |
| `skeleton` | Skeleton loading base. |
| `skeleton-highlight` | Shimmer highlight. |
| `tooltip-bg` / `tooltip-text` | Tooltip surface and label. |
| `code-bg` / `code-text` | Inline code and code block. |

Apply selection with `::selection { background: var(--th-selection-bg); color:
var(--th-selection-text); }`.

## Controls

| Role | Use |
| --- | --- |
| `switch-track` | Unchecked switch track. |
| `switch-track-checked` | Checked switch track. |
| `switch-thumb` | Switch thumb; contrast-safe against both tracks. |
| `scrollbar-thumb` | Scrollbar thumb. |
| `scrollbar-track` | Scrollbar track. |

## Status

Each status has six roles: `success`, `warning`, `danger`, and `info` with
`-hover`, `-subtle`, `-subtle-hover`, `-text`, and `-contrast` variants.

| Pattern | Tokens |
| --- | --- |
| Solid badge / button | `<status>` + `<status>-contrast`; hover with `<status>-hover`. |
| Tinted callout | `<status>-subtle` + `<status>-text`; hover with `<status>-subtle-hover`. |
| Inline icon or label | `<status>-text` on a neutral surface. |

Do not use `-contrast` on neutral surfaces, and do not use `-text` on a solid
status fill.

## Charts

`chart-1` through `chart-8` are series colors verified at 3:1 against
`background` and `surface`. For adjacent series, pair them with distinct
markers, patterns, or direct labels; color alone is not an accessible encoding.

## Palette steps

The 12-step palettes (`accent`, `neutral`, `success`, `warning`, `danger`,
`info`) are available with `--palettes` as `--<prefix>-<palette>-1` …
`--<prefix>-<palette>-12`. Use them for illustrations, gradients, and custom
data visualization, not for standard component roles.

Light mode runs light to dark; dark mode runs dark to light. Do not assume that
step 1 is always lightest or step 12 always darkest across modes.

## Common mistakes

- White text on `accent-subtle`; use `text` or `accent-text` instead.
- `accent-contrast` on `background`; it belongs on solid accent fills.
- `text-inverse` on `surface`; use it only on `surface-inverse`.
- Hardcoded `#fff` on buttons; use the paired contrast role.
- Skipping focus styles because the design looks cleaner; keyboard users need
  a visible `focus-ring` or `border-focus`.
- Reusing `border` for decorative dividers; use `border-subtle`.
