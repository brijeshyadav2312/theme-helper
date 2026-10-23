# Generating themes

Run these commands from the Theme Helper repository root. The CLI writes a
portable Theme IR JSON file plus any requested exports.

## Basic generation

```bash
npm run cli -- generate --seed "#0f766e" --out .theme
```

This writes `.theme/<id>.theme.json` and `.theme/<id>.css`. Use `--format` to
request more outputs:

```bash
npm run cli -- generate \
  --seed "#7c3aed" \
  --personality vivid \
  --contrast 80 \
  --dark-strategy contrast \
  --radius 12 \
  --format css,tailwind,shadcn,dtcg \
  --out .theme
```

Without `--out`, the CLI prints the first format to stdout and a summary to
stderr. Add `--quiet` when piping CSS.

## Options

| Option | Values | Default | Effect |
| --- | --- | --- | --- |
| `--seed` | 3- or 6-digit hex | `#5b6cff` | Brand color; all ramps derive from it. |
| `--personality` | `precise`, `warm`, `vivid`, `soft`, `editorial`, `mono` | `precise` | Shapes chroma curves and canvas tint. |
| `--contrast` | `0`–`100` | `70` | Scales APCA targets. WCAG AA remains the floor. |
| `--dark-strategy` | `tonal`, `dim`, `contrast` | `tonal` | Controls dark surface depth and tint. |
| `--radius` | `0`–`32` | `8` | Emits the base `--radius` token. |
| `--canvas` | `auto`, `neutral`, `warm`, `cool`, `sage`, `rose` | `auto` | Surface family for backgrounds, borders, and neutrals. |
| `--neutral-tint` | `0`–`1` | `0.35` | Canvas hue strength. `0` is achromatic. |
| `--hue-shift` | `-180`–`180` | `0` | Rotates the accent hue away from the seed. |
| `--name` | text | derived from seed | Human-readable theme name. |
| `--format` | `css`, `tailwind`, `shadcn`, `dtcg`, `daisyui`, `bootstrap`, `mui`, `json`, `all` | `css` | Output formats; comma-separated. |
| `--out` | directory | stdout | Writes files instead of printing. |
| `--json` | flag | off | Machine-readable summary. |

## Personalities

| Personality | Best for | Behavior |
| --- | --- | --- |
| `precise` | Dashboards, developer tools, B2B | Balanced chroma, crisp neutrals, high legibility. |
| `warm` | Consumer, lifestyle, hospitality | Warmer neutrals and softer accent transitions. |
| `vivid` | Marketing, creative tools, youth brands | Higher chroma and punchier fills. |
| `soft` | Healthcare, finance, calm products | Lower chroma, gentler tints, softer borders. |
| `editorial` | Media, publishing, portfolios | Restrained accent, high text contrast, paper-like neutrals. |
| `mono` | Utilities, terminals, minimal brands | Near-neutral ramps with a single restrained hue. |

## Contrast

Lower values relax APCA targets but never below the WCAG AA floor for body and
UI pairs. Use `80`–`95` for dense data tools or accessibility-first products.
Use `45`–`60` for editorial layouts with generous type. Extremes `0` and `100`
are supported but produce the most conservative or most aggressive ramp
selection.

## Dark strategies

| Strategy | Use when |
| --- | --- |
| `tonal` | Default. Dark surfaces keep a subtle brand tint. |
| `dim` | Reduce glare in long sessions; surfaces sit slightly lighter. |
| `contrast` | Maximize separation between surfaces and text; deeper wells. |

## Canvas presets

Canvas controls the neutral surface family independently from the brand accent.

| Canvas | Use when |
| --- | --- |
| `auto` | Default. Follows the seed hue; achromatic seeds stay gray. |
| `neutral` | Pure gray surfaces are required. |
| `warm` | Paper, sand, or hospitality surfaces. |
| `cool` | Mist, slate, or technical surfaces. |
| `sage` | Soft green, wellness, or calm surfaces. |
| `rose` | Dusty pink, editorial, or lifestyle surfaces. |

```bash
npm run cli -- generate --seed "#0f766e" --canvas sage --neutral-tint 0.5 --out .theme
```

The default strength is `0.35`. `neutral` ignores strength so surfaces stay
achromatic. Tinted canvases receive a small paper-like lightness shift so the
family remains visible in light mode. The solver still recalculates every pair
after the canvas changes.

## Updating an existing theme

Regenerate with the same seed and options, then re-run `apply-theme.mjs`. The
marked block is replaced, so component code does not need to change.
