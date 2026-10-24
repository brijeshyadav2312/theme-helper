import {
  CANVAS_PRESETS,
  DARK_STRATEGIES,
  EDITABLE_SURFACE_ROLES,
  PERSONALITIES,
  normalizeHex,
  type CanvasPreset,
  type DarkStrategy,
  type EditableSurfaceRole,
  type Personality,
} from "@theme-helper/theme-ir";

export type PreviewTab = "app" | "components" | "marketing";
export type PanelTab = "surfaces" | "inspector" | "audit" | "export";
export type ViewMode = "light" | "dark";

export type SurfaceOverrides = Readonly<{
  light: Partial<Record<EditableSurfaceRole, string>>;
  dark: Partial<Record<EditableSurfaceRole, string>>;
}>;

export interface Settings {
  readonly seed: string;
  readonly personality: Personality;
  readonly contrast: number;
  readonly darkStrategy: DarkStrategy;
  readonly radius: number;
  readonly canvas: CanvasPreset;
  readonly neutralTint: number;
  readonly accentHueShift: number;
  readonly surfaceOverrides: SurfaceOverrides;
  readonly viewMode: ViewMode;
  readonly previewTab: PreviewTab;
  readonly panelTab: PanelTab;
}

export const PRESETS: ReadonlyArray<{ name: string; seed: string }> = [
  { name: "Indigo", seed: "#5b6cff" },
  { name: "Rose", seed: "#e11d48" },
  { name: "Amber", seed: "#facc15" },
  { name: "Emerald", seed: "#16a34a" },
  { name: "Teal", seed: "#0f766e" },
  { name: "Violet", seed: "#7c3aed" },
  { name: "Orange", seed: "#f97316" },
  { name: "Slate", seed: "#334155" },
];

export const DARK_STRATEGY_LABELS: Record<DarkStrategy, { label: string; hint: string }> = {
  tonal: { label: "Tonal", hint: "Tinted surfaces that keep the brand hue." },
  dim: { label: "Dim", hint: "Lighter dark surfaces, lower glare." },
  contrast: { label: "Contrast", hint: "Deeper surfaces and brighter text." },
};

export const CANVAS_OPTIONS: ReadonlyArray<{
  id: CanvasPreset;
  label: string;
  hint: string;
}> = [
  { id: "auto", label: "Auto", hint: "Brand hue" },
  { id: "neutral", label: "Neutral", hint: "Pure gray" },
  { id: "warm", label: "Warm", hint: "Paper, sand" },
  { id: "cool", label: "Cool", hint: "Mist, slate" },
  { id: "sage", label: "Sage", hint: "Soft green" },
  { id: "rose", label: "Rose", hint: "Dusty pink" },
];

export const PREVIEW_TABS: ReadonlyArray<{ id: PreviewTab; label: string }> = [
  { id: "app", label: "App" },
  { id: "components", label: "Components" },
  { id: "marketing", label: "Marketing" },
];

export const PANEL_TABS: ReadonlyArray<{ id: PanelTab; label: string }> = [
  { id: "surfaces", label: "Surfaces" },
  { id: "inspector", label: "Tokens" },
  { id: "audit", label: "Audit" },
  { id: "export", label: "Export" },
];

export const DEFAULT_SETTINGS: Settings = {
  seed: "#5b6cff",
  personality: "precise",
  contrast: 70,
  darkStrategy: "tonal",
  radius: 8,
  canvas: "auto",
  neutralTint: 0.35,
  accentHueShift: 0,
  surfaceOverrides: { light: {}, dark: {} },
  viewMode: "light",
  previewTab: "app",
  panelTab: "inspector",
};

function enumValue<T extends string>(
  value: string | null,
  allowed: readonly T[],
  fallback: T,
): T {
  return value && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

function numberValue(
  value: string | null,
  fallback: number,
  min: number,
  max: number,
  normalize: (value: number) => number = (current) => current,
): number {
  if (value === null) return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return normalize(Math.min(max, Math.max(min, parsed)));
}

function seedValue(value: string | null): string {
  if (value === null) return DEFAULT_SETTINGS.seed;
  try {
    return normalizeHex(value);
  } catch {
    return DEFAULT_SETTINGS.seed;
  }
}

function parseSurfaceOverrides(value: string | null): SurfaceOverrides {
  if (!value) return { light: {}, dark: {} };
  try {
    const parsed: unknown = JSON.parse(value);
    if (typeof parsed !== "object" || parsed === null) return { light: {}, dark: {} };
    const result: SurfaceOverrides = { light: {}, dark: {} };
    for (const mode of ["light", "dark"] as const) {
      const values = (parsed as Record<string, unknown>)[mode];
      if (typeof values !== "object" || values === null) continue;
      const target = result[mode] as Partial<Record<EditableSurfaceRole, string>>;
      for (const role of EDITABLE_SURFACE_ROLES) {
        const candidate = (values as Record<string, unknown>)[role];
        if (typeof candidate !== "string") continue;
        try {
          target[role] = normalizeHex(candidate);
        } catch {
          continue;
        }
      }
    }
    return result;
  } catch {
    return { light: {}, dark: {} };
  }
}

function hasSurfaceOverrides(overrides: SurfaceOverrides): boolean {
  return Object.keys(overrides.light).length > 0 || Object.keys(overrides.dark).length > 0;
}

export function readSettings(): Settings {
  const params = new URLSearchParams(window.location.search);
  return {
    seed: seedValue(params.get("seed")),
    personality: enumValue(params.get("personality"), PERSONALITIES, DEFAULT_SETTINGS.personality),
    contrast: numberValue(params.get("contrast"), DEFAULT_SETTINGS.contrast, 0, 100, Math.round),
    darkStrategy: enumValue(params.get("dark"), DARK_STRATEGIES, DEFAULT_SETTINGS.darkStrategy),
    radius: numberValue(params.get("radius"), DEFAULT_SETTINGS.radius, 0, 32, Math.round),
    canvas: enumValue(params.get("canvas"), CANVAS_PRESETS, DEFAULT_SETTINGS.canvas),
    neutralTint: numberValue(params.get("tint"), DEFAULT_SETTINGS.neutralTint, 0, 1),
    accentHueShift: numberValue(
      params.get("hue"),
      DEFAULT_SETTINGS.accentHueShift,
      -180,
      180,
      (current) => Math.round(current * 10) / 10,
    ),
    surfaceOverrides: parseSurfaceOverrides(params.get("surfaces")),
    viewMode: params.get("mode") === "dark" ? "dark" : "light",
    previewTab: enumValue(params.get("preview"), ["app", "components", "marketing"] as const, "app"),
    panelTab: enumValue(params.get("panel"), ["surfaces", "inspector", "audit", "export"] as const, "inspector"),
  };
}

export function writeSettings(settings: Settings): void {
  const params = new URLSearchParams();
  params.set("seed", settings.seed);
  params.set("personality", settings.personality);
  params.set("contrast", String(settings.contrast));
  params.set("dark", settings.darkStrategy);
  if (settings.radius !== DEFAULT_SETTINGS.radius) params.set("radius", String(settings.radius));
  if (settings.canvas !== DEFAULT_SETTINGS.canvas) params.set("canvas", settings.canvas);
  if (settings.neutralTint !== DEFAULT_SETTINGS.neutralTint) params.set("tint", String(settings.neutralTint));
  if (settings.accentHueShift !== 0) params.set("hue", String(settings.accentHueShift));
  if (hasSurfaceOverrides(settings.surfaceOverrides)) {
    params.set("surfaces", JSON.stringify(settings.surfaceOverrides));
  }
  if (settings.viewMode !== "light") params.set("mode", settings.viewMode);
  if (settings.previewTab !== "app") params.set("preview", settings.previewTab);
  if (settings.panelTab !== "inspector") params.set("panel", settings.panelTab);
  window.history.replaceState(null, "", `${window.location.pathname}?${params.toString()}`);
}

export function isHex(value: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(value.trim());
}
