import { ROLE_NAMES, STATUS_KEYS, type RoleName } from "./roles.js";

export type PairCategory =
  | "body"
  | "large"
  | "ui"
  | "non-text"
  | "decorative";

export interface PairRule {
  readonly id: string;
  readonly fg: RoleName;
  readonly bg: RoleName;
  readonly category: PairCategory;
  /** APCA lightness contrast target enforced by the solver (absolute Lc). */
  readonly minApca: number;
  /** WCAG 2.2 AA baseline. Zero when the pair is exempt. */
  readonly minWcag: number;
  readonly description: string;
}

interface PairSpec {
  readonly fg: RoleName;
  readonly bg: RoleName | readonly RoleName[];
  readonly category: PairCategory;
  readonly minApca: number;
  readonly minWcag: number;
  readonly id?: string;
}

const NEUTRAL_SURFACES: readonly RoleName[] = [
  "background",
  "surface",
  "surface-raised",
  "surface-overlay",
];

const TEXT_ON_NEUTRAL: readonly RoleName[] = [
  ...NEUTRAL_SURFACES,
  "surface-sunken",
  "surface-selected",
];

const TEXT_SPECS: readonly PairSpec[] = [
  { fg: "text", bg: TEXT_ON_NEUTRAL, category: "body", minApca: 75, minWcag: 4.5 },
  { fg: "text-muted", bg: TEXT_ON_NEUTRAL, category: "body", minApca: 60, minWcag: 4.5 },
  { fg: "text-subtle", bg: NEUTRAL_SURFACES, category: "large", minApca: 45, minWcag: 3 },
  { fg: "text-disabled", bg: NEUTRAL_SURFACES, category: "large", minApca: 30, minWcag: 0 },
  { fg: "text-inverse", bg: "surface-inverse", category: "body", minApca: 75, minWcag: 4.5 },
  { fg: "text-link", bg: TEXT_ON_NEUTRAL, category: "body", minApca: 60, minWcag: 4.5 },
  { fg: "text-link-hover", bg: TEXT_ON_NEUTRAL, category: "body", minApca: 60, minWcag: 4.5 },
  { fg: "accent-text", bg: TEXT_ON_NEUTRAL, category: "body", minApca: 60, minWcag: 4.5 },
  { fg: "accent-contrast", bg: ["accent", "accent-hover", "accent-active"], category: "body", minApca: 75, minWcag: 4.5 },
  { fg: "solid-text", bg: ["solid", "solid-hover", "solid-active"], category: "body", minApca: 75, minWcag: 4.5 },
];

const FORM_SPECS: readonly PairSpec[] = [
  { fg: "input-text", bg: "input-bg", category: "body", minApca: 75, minWcag: 4.5 },
  { fg: "input-placeholder", bg: "input-bg", category: "large", minApca: 45, minWcag: 3 },
  { fg: "input-disabled-text", bg: "input-disabled-bg", category: "large", minApca: 30, minWcag: 0 },
  { fg: "input-border", bg: ["input-bg", "background", "surface"], category: "non-text", minApca: 30, minWcag: 3 },
  { fg: "input-border-hover", bg: "input-bg", category: "non-text", minApca: 40, minWcag: 3 },
  { fg: "input-border-focus", bg: ["input-bg", "background"], category: "non-text", minApca: 45, minWcag: 3 },
];

const BORDER_SPECS: readonly PairSpec[] = [
  { fg: "border", bg: ["background", "surface", "surface-raised"], category: "non-text", minApca: 25, minWcag: 3 },
  { fg: "border-subtle", bg: "background", category: "decorative", minApca: 12, minWcag: 0 },
  { fg: "border-strong", bg: ["background", "surface", "surface-raised"], category: "non-text", minApca: 45, minWcag: 3 },
  { fg: "border-disabled", bg: "background", category: "decorative", minApca: 12, minWcag: 0 },
  { fg: "border-focus", bg: ["background", "surface", "surface-raised"], category: "non-text", minApca: 45, minWcag: 3 },
  { fg: "focus-ring", bg: ["background", "surface", "surface-raised"], category: "non-text", minApca: 45, minWcag: 3 },
  { fg: "accent-border", bg: ["background", "surface", "surface-raised"], category: "non-text", minApca: 45, minWcag: 3 },
  { fg: "solid-border", bg: ["background", "surface"], category: "non-text", minApca: 25, minWcag: 3 },
];

const OVERLAY_SPECS: readonly PairSpec[] = [
  { fg: "tooltip-text", bg: "tooltip-bg", category: "body", minApca: 75, minWcag: 4.5 },
  { fg: "code-text", bg: "code-bg", category: "body", minApca: 75, minWcag: 4.5 },
  { fg: "selection-text", bg: "selection-bg", category: "body", minApca: 60, minWcag: 4.5 },
  { fg: "switch-thumb", bg: ["switch-track", "switch-track-checked"], category: "non-text", minApca: 30, minWcag: 3 },
  { fg: "scrollbar-thumb", bg: "scrollbar-track", category: "non-text", minApca: 20, minWcag: 3 },
];

function buildPairs(): PairRule[] {
  const rules: PairRule[] = [];
  const seen = new Set<string>();

  const add = (spec: PairSpec, bg: RoleName) => {
    const id = spec.id ?? `${spec.fg}--${bg}`;
    if (seen.has(id)) return;
    seen.add(id);
    rules.push({
      id,
      fg: spec.fg,
      bg,
      category: spec.category,
      minApca: spec.minApca,
      minWcag: spec.minWcag,
      description: `${spec.fg} on ${bg}`,
    });
  };

  const expand = (specs: readonly PairSpec[]) => {
    for (const spec of specs) {
      if (typeof spec.bg === "string") {
        add(spec, spec.bg);
      } else {
        for (const bg of spec.bg) add(spec, bg);
      }
    }
  };

  expand(TEXT_SPECS);
  expand(FORM_SPECS);
  expand(BORDER_SPECS);
  expand(OVERLAY_SPECS);

  for (const key of STATUS_KEYS) {
    for (const solid of [key, `${key}-hover`] as const) {
      rules.push({
        id: `${key}-contrast--${solid}`,
        fg: `${key}-contrast`,
        bg: solid,
        category: "body",
        minApca: 75,
        minWcag: 4.5,
        description: `${key}-contrast on ${solid}`,
      });
    }
    for (const bg of NEUTRAL_SURFACES) {
      rules.push({
        id: `${key}-text--${bg}`,
        fg: `${key}-text`,
        bg,
        category: "body",
        minApca: 60,
        minWcag: 4.5,
        description: `${key}-text on ${bg}`,
      });
    }
    rules.push({
      id: `${key}-text--${key}-subtle`,
      fg: `${key}-text`,
      bg: `${key}-subtle`,
      category: "body",
      minApca: 60,
      minWcag: 4.5,
      description: `${key}-text on ${key}-subtle`,
    });
  }

  for (let index = 1; index <= 8; index += 1) {
    const role = `chart-${index}` as RoleName;
    for (const bg of ["background", "surface"] as const) {
      rules.push({
        id: `${role}--${bg}`,
        fg: role,
        bg,
        category: "non-text",
        minApca: 45,
        minWcag: 3,
        description: `${role} on ${bg}`,
      });
    }
  }

  return rules;
}

export const PAIR_RULES: readonly PairRule[] = buildPairs();

export const PAIRS_BY_ROLE: Readonly<Record<RoleName, readonly PairRule[]>> = (() => {
  const index = {} as Record<RoleName, PairRule[]>;
  for (const role of ROLE_NAMES) index[role] = [];
  for (const rule of PAIR_RULES) {
    index[rule.fg]?.push(rule);
    if (rule.fg !== rule.bg) index[rule.bg]?.push(rule);
  }
  return index;
})();
