import {
  CANVAS_PRESETS,
  DARK_STRATEGIES,
  PERSONALITIES,
  type ThemeConfig,
  type ThemeConfigInput,
} from "./types.js";

export const DEFAULT_THEME_OPTIONS = {
  personality: "precise",
  contrast: 70,
  darkStrategy: "tonal",
  radius: 8,
  canvas: "auto",
  neutralTint: 0.35,
  accentHueShift: 0,
} as const satisfies Omit<ThemeConfig, "seed">;

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

export const LIMITS = {
  contrast: { min: 0, max: 100 },
  radius: { min: 0, max: 32 },
  neutralTint: { min: 0, max: 1 },
  accentHueShift: { min: -180, max: 180 },
} as const;

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    throw new Error(`Expected a finite number, received ${String(value)}.`);
  }
  return Math.min(max, Math.max(min, value));
}

export function normalizeHex(value: string): string {
  const trimmed = value.trim();
  if (HEX_COLOR.test(trimmed)) return trimmed.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const [, r, g, b] = trimmed;
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  throw new Error(`Expected a hex color such as "#3b82f6", received "${value}".`);
}

export function isHexColor(value: string): boolean {
  return HEX_COLOR.test(value);
}

function assertEnum<T extends string>(
  value: string,
  allowed: readonly T[],
  label: string,
): T {
  if (!(allowed as readonly string[]).includes(value)) {
    throw new Error(`Unknown ${label} "${value}". Expected one of: ${allowed.join(", ")}.`);
  }
  return value as T;
}

export function normalizeThemeConfig(input: ThemeConfigInput): ThemeConfig {
  if (typeof input !== "object" || input === null) {
    throw new Error("Theme config must be an object.");
  }

  return {
    seed: normalizeHex(input.seed),
    personality: assertEnum(
      input.personality ?? DEFAULT_THEME_OPTIONS.personality,
      PERSONALITIES,
      "personality",
    ),
    contrast: Math.round(
      clamp(input.contrast ?? DEFAULT_THEME_OPTIONS.contrast, LIMITS.contrast.min, LIMITS.contrast.max),
    ),
    darkStrategy: assertEnum(
      input.darkStrategy ?? DEFAULT_THEME_OPTIONS.darkStrategy,
      DARK_STRATEGIES,
      "dark strategy",
    ),
    radius: Math.round(
      clamp(input.radius ?? DEFAULT_THEME_OPTIONS.radius, LIMITS.radius.min, LIMITS.radius.max),
    ),
    canvas: assertEnum(
      input.canvas ?? DEFAULT_THEME_OPTIONS.canvas,
      CANVAS_PRESETS,
      "canvas",
    ),
    neutralTint: clamp(
      input.neutralTint ?? DEFAULT_THEME_OPTIONS.neutralTint,
      LIMITS.neutralTint.min,
      LIMITS.neutralTint.max,
    ),
    accentHueShift:
      Math.round(
        clamp(
          input.accentHueShift ?? DEFAULT_THEME_OPTIONS.accentHueShift,
          LIMITS.accentHueShift.min,
          LIMITS.accentHueShift.max,
        ) * 10,
      ) / 10,
  };
}
