import {
  PAIR_RULES,
  ROLE_NAMES,
  EDITABLE_SURFACE_ROLES,
  normalizeHex,
  normalizeThemeConfig,
  type Mode,
  type PairRule,
  type Personality,
  type RoleMap,
  type RoleName,
  type StatusKey,
  type ThemeConfig,
  type ThemeConfigInput,
  type ThemeIR,
  type ThemePalettes,
  type EditableSurfaceRole,
} from "@theme-helper/theme-ir";
import {
  bestOnColor,
  buildPalettes,
  chartColors,
  contrastReport,
  enforcePair,
  hexToOklch,
  meetsContrast,
  oklchToHex,
  rampColor,
  relativeLuminance,
  targetsFor,
  withLightness,
} from "@theme-helper/color-engine";

export interface PairDiagnostic {
  readonly ruleId: string;
  readonly mode: Mode;
  readonly fg: RoleName;
  readonly bg: RoleName;
  readonly apca: number;
  readonly wcag: number;
  readonly minApca: number;
  readonly minWcag: number;
}

export interface ModeScore {
  readonly mode: Mode;
  readonly passed: number;
  readonly total: number;
  readonly score: number;
}

export interface SolveResult {
  readonly theme: ThemeIR;
  readonly diagnostics: readonly PairDiagnostic[];
  readonly scores: Readonly<Record<Mode, ModeScore>>;
  readonly score: number;
}

export interface BuildOptions {
  readonly name?: string;
  readonly surfaceOverrides?: SurfaceOverrides;
}

export interface SurfaceOverrides {
  readonly light?: Partial<Record<EditableSurfaceRole, string>>;
  readonly dark?: Partial<Record<EditableSurfaceRole, string>>;
}

type MutableRoles = Partial<Record<RoleName, string>>;

function requireRole(roles: MutableRoles, role: RoleName): string {
  const value = roles[role];
  if (!value) throw new Error(`Missing role "${role}" while solving.`);
  return value;
}

function shiftedFill(
  fillHex: string,
  onColorHex: string,
  delta: number,
): string {
  const fill = hexToOklch(fillHex);
  const lightOnColor = relativeLuminance(onColorHex) > relativeLuminance(fillHex);
  const direction = lightOnColor ? -1 : 1;
  const lightness = Math.min(0.98, Math.max(0.02, fill.l + direction * delta));
  return oklchToHex(withLightness(fill, lightness));
}

function assignBaseline(
  palettes: ThemePalettes,
  config: ThemeConfig,
  mode: Mode,
): MutableRoles {
  const neutral = (step: number) => rampColor(palettes.neutral, step, mode);
  const accent = (step: number) => rampColor(palettes.accent, step, mode);
  const status = (name: StatusKey, step: number) =>
    rampColor(palettes[name], step, mode);

  const isLight = mode === "light";
  const inverseSurface = neutral(12);
  const inverseText = neutral(1);

  const solid = neutral(12);
  const accentSolid = accent(9);
  const solidText = bestOnColor(solid, [inverseText, inverseSurface]);
  const accentContrast = bestOnColor(accentSolid, [inverseText, inverseSurface]);
  const selectionBg = accentSolid;
  const selectionText = accentContrast;

  const roles: MutableRoles = {
    background: neutral(1),
    surface: isLight ? neutral(1) : neutral(2),
    "surface-raised": isLight ? neutral(2) : neutral(3),
    "surface-sunken": isLight ? neutral(3) : neutral(1),
    "surface-overlay": isLight ? neutral(2) : neutral(3),
    "surface-selected": accent(3),
    "surface-inverse": inverseSurface,

    text: neutral(12),
    "text-muted": neutral(11),
    "text-subtle": neutral(10),
    "text-disabled": neutral(8),
    "text-inverse": inverseText,
    "text-link": accent(11),
    "text-link-hover": accent(12),

    border: isLight ? neutral(8) : neutral(6),
    "border-subtle": isLight ? neutral(5) : neutral(4),
    "border-strong": isLight ? neutral(10) : neutral(8),
    "border-focus": accent(9),
    "border-disabled": isLight ? neutral(6) : neutral(5),

    accent: accentSolid,
    "accent-hover": shiftedFill(accentSolid, accentContrast, 0.04),
    "accent-active": shiftedFill(accentSolid, accentContrast, 0.08),
    "accent-subtle": accent(3),
    "accent-subtle-hover": accent(4),
    "accent-subtle-active": accent(5),
    "accent-text": accent(11),
    "accent-contrast": accentContrast,
    "accent-border": accent(9),

    solid,
    "solid-hover": shiftedFill(solid, solidText, 0.04),
    "solid-active": shiftedFill(solid, solidText, 0.08),
    "solid-text": solidText,
    "solid-border": solid,

    "input-bg": isLight ? neutral(1) : neutral(2),
    "input-border": isLight ? neutral(8) : neutral(6),
    "input-border-hover": isLight ? neutral(9) : neutral(7),
    "input-border-focus": accent(9),
    "input-text": neutral(12),
    "input-placeholder": isLight ? neutral(10) : neutral(9),
    "input-disabled-bg": isLight ? neutral(3) : neutral(2),
    "input-disabled-text": neutral(8),

    "focus-ring": accent(9),
    "selection-bg": selectionBg,
    "selection-text": selectionText,

    overlay: isLight ? neutral(12) : neutral(1),
    backdrop: isLight ? neutral(12) : neutral(1),
    skeleton: isLight ? neutral(4) : neutral(3),
    "skeleton-highlight": isLight ? neutral(5) : neutral(4),
    "tooltip-bg": inverseSurface,
    "tooltip-text": inverseText,
    "code-bg": isLight ? neutral(3) : neutral(2),
    "code-text": neutral(12),

    "switch-track": neutral(2),
    "switch-track-checked": accentSolid,
    "switch-thumb": neutral(1),
    "scrollbar-thumb": neutral(8),
    "scrollbar-track": neutral(2),
  };

  for (const key of ["success", "warning", "danger", "info"] as const) {
    const base = status(key, 9);
    const contrast = bestOnColor(base, [inverseText, inverseSurface]);
    roles[key] = base;
    roles[`${key}-hover`] = shiftedFill(base, contrast, 0.04);
    roles[`${key}-subtle`] = status(key, 3);
    roles[`${key}-subtle-hover`] = status(key, 4);
    roles[`${key}-text`] = status(key, 11);
    roles[`${key}-contrast`] = contrast;
  }

  const switchThumb = bestOnColor(accentSolid, [neutral(1), neutral(12)]);
  const thumbIsLight = relativeLuminance(switchThumb) > 0.5;
  const trackCandidates = thumbIsLight
    ? [neutral(6), neutral(7), neutral(8), neutral(9)]
    : [neutral(3), neutral(4), neutral(10), neutral(11)];
  const switchTrack =
    trackCandidates.find((candidate) =>
      meetsContrast(switchThumb, candidate, { minApca: 30, minWcag: 3 }),
    ) ?? (thumbIsLight ? neutral(9) : neutral(10));

  roles["switch-thumb"] = switchThumb;
  roles["switch-track"] = switchTrack;

  const charts = chartColors(config, mode);
  charts.forEach((hex, index) => {
    roles[`chart-${index + 1}` as RoleName] = hex;
  });

  return roles;
}

function groupRulesByForeground(): Map<RoleName, PairRule[]> {
  const grouped = new Map<RoleName, PairRule[]>();
  for (const rule of PAIR_RULES) {
    const existing = grouped.get(rule.fg);
    if (existing) {
      existing.push(rule);
    } else {
      grouped.set(rule.fg, [rule]);
    }
  }
  return grouped;
}

const RULES_BY_FG = groupRulesByForeground();

interface Violation {
  readonly rule: PairRule;
  readonly background: string;
  readonly targets: ReturnType<typeof targetsFor>;
  readonly margin: number;
}

function findWorstViolation(
  foreground: string,
  rules: readonly PairRule[],
  roles: MutableRoles,
  contrast: number,
): Violation | undefined {
  let worst: Violation | undefined;
  for (const rule of rules) {
    const background = requireRole(roles, rule.bg);
    const targets = targetsFor(rule, contrast);
    const report = contrastReport(foreground, background);
    const apcaMargin = report.apca - targets.minApca;
    const wcagMargin = (report.wcag - targets.minWcag) * 8;
    const margin = Math.min(apcaMargin, targets.minWcag > 0 ? wcagMargin : apcaMargin);
    if (margin < 0 && (!worst || margin < worst.margin)) {
      worst = { rule, background, targets, margin };
    }
  }
  return worst;
}

function solveMode(
  palettes: ThemePalettes,
  config: ThemeConfig,
  mode: Mode,
  surfaceOverrides: SurfaceOverrides | undefined,
): MutableRoles {
  const roles = assignBaseline(palettes, config, mode);
  const overrides = surfaceOverrides?.[mode];
  if (overrides) {
    for (const role of EDITABLE_SURFACE_ROLES) {
      const value = overrides[role];
      if (value !== undefined) roles[role] = value;
    }
  }
  const candidates = [requireRole(roles, "background"), requireRole(roles, "surface")];

  for (let pass = 0; pass < 12; pass += 1) {
    let changed = false;
    for (const [fg, rules] of RULES_BY_FG) {
      const foreground = requireRole(roles, fg);
      const violation = findWorstViolation(foreground, rules, roles, config.contrast);
      if (!violation) continue;
      const result = enforcePair(
        foreground,
        violation.background,
        violation.rule,
        config.contrast,
        candidates,
      );
      if (result.hex !== foreground) {
        roles[fg] = result.hex;
        changed = true;
      }
    }
    if (!changed) break;
  }

  return roles;
}

function verifyMode(
  roles: RoleMap,
  config: ThemeConfig,
  mode: Mode,
): { diagnostics: PairDiagnostic[]; score: ModeScore } {
  const diagnostics: PairDiagnostic[] = [];
  let passed = 0;

  for (const rule of PAIR_RULES) {
    const fg = roles[rule.fg];
    const bg = roles[rule.bg];
    const targets = targetsFor(rule, config.contrast);
    const report = contrastReport(fg, bg);
    if (meetsContrast(fg, bg, targets)) {
      passed += 1;
    } else {
      diagnostics.push({
        ruleId: rule.id,
        mode,
        fg: rule.fg,
        bg: rule.bg,
        apca: Math.round(report.apca * 10) / 10,
        wcag: Math.round(report.wcag * 100) / 100,
        minApca: Math.round(targets.minApca * 10) / 10,
        minWcag: targets.minWcag,
      });
    }
  }

  const total = PAIR_RULES.length;
  return {
    diagnostics,
    score: {
      mode,
      passed,
      total,
      score: total === 0 ? 100 : Math.round((passed / total) * 1000) / 10,
    },
  };
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

function hash(value: string): string {
  let result = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    result ^= value.charCodeAt(index);
    result = Math.imul(result, 16777619);
  }
  return (result >>> 0).toString(36);
}

function canonicalOverrides(overrides: SurfaceOverrides | undefined): string {
  if (!overrides) return "";
  const canonical = {} as Record<Mode, Partial<Record<EditableSurfaceRole, string>>>;
  for (const mode of ["light", "dark"] as const) {
    const values = overrides[mode];
    canonical[mode] = {};
    for (const role of EDITABLE_SURFACE_ROLES) {
      const value = values?.[role];
      if (value !== undefined) canonical[mode][role] = value;
    }
  }
  return JSON.stringify(canonical);
}

function normalizeSurfaceOverrides(overrides: SurfaceOverrides | undefined): SurfaceOverrides | undefined {
  if (!overrides) return undefined;
  const normalized: SurfaceOverrides = { light: {}, dark: {} };
  for (const mode of ["light", "dark"] as const) {
    const values = overrides[mode];
    if (!values) continue;
    const target = normalized[mode] as Partial<Record<EditableSurfaceRole, string>>;
    for (const role of EDITABLE_SURFACE_ROLES) {
      const value = values[role];
      if (value !== undefined) target[role] = normalizeHex(value);
    }
  }
  return normalized;
}

export function createThemeId(
  input: ThemeConfigInput,
  name: string,
  surfaceOverrides?: SurfaceOverrides,
): string {
  const config = normalizeThemeConfig(input);
  return `${slugify(name) || "theme"}-${hash(JSON.stringify(config) + canonicalOverrides(surfaceOverrides))}`;
}

export function solveTheme(
  input: ThemeConfigInput,
  options: BuildOptions = {},
): SolveResult {
  const config = normalizeThemeConfig(input);
  const surfaceOverrides = normalizeSurfaceOverrides(options.surfaceOverrides);
  const palettes = buildPalettes(config);
  const name = options.name ?? `Theme ${config.seed.slice(1).toUpperCase()}`;

  const lightRoles = solveMode(palettes, config, "light", surfaceOverrides);
  const darkRoles = solveMode(palettes, config, "dark", surfaceOverrides);

  const lightMap = { ...lightRoles } as RoleMap;
  const darkMap = { ...darkRoles } as RoleMap;

  for (const role of ROLE_NAMES) {
    if (!lightMap[role] || !darkMap[role]) {
      throw new Error(`Solver did not produce role "${role}".`);
    }
  }

  const light = verifyMode(lightMap, config, "light");
  const dark = verifyMode(darkMap, config, "dark");

  const theme: ThemeIR = {
    irVersion: "1.0.0",
    meta: {
      name,
      id: createThemeId(config, name, surfaceOverrides),
      generator: "theme-helper",
      version: "0.1.0",
    },
    config,
    palettes,
    modes: {
      light: lightMap,
      dark: darkMap,
    },
  };

  const overall =
    Math.round(
      ((light.score.score + dark.score.score) / 2) * 10,
    ) / 10;

  return {
    theme,
    diagnostics: [...light.diagnostics, ...dark.diagnostics],
    scores: { light: light.score, dark: dark.score },
    score: overall,
  };
}

export function personalityLabel(personality: Personality): string {
  const labels: Record<Personality, string> = {
    precise: "Precise",
    warm: "Warm",
    vivid: "Vivid",
    soft: "Soft",
    editorial: "Editorial",
    mono: "Mono",
  };
  return labels[personality];
}
