import type { RoleMap, RoleName } from "./roles.js";

export const PALETTE_NAMES = [
  "accent",
  "neutral",
  "success",
  "warning",
  "danger",
  "info",
] as const;

export type PaletteName = (typeof PALETTE_NAMES)[number];

export const PERSONALITIES = [
  "precise",
  "warm",
  "vivid",
  "soft",
  "editorial",
  "mono",
] as const;

export type Personality = (typeof PERSONALITIES)[number];

export const DARK_STRATEGIES = ["tonal", "dim", "contrast"] as const;

export type DarkStrategy = (typeof DARK_STRATEGIES)[number];

export const CANVAS_PRESETS = ["auto", "neutral", "warm", "cool", "sage", "rose"] as const;

export type CanvasPreset = (typeof CANVAS_PRESETS)[number];

export type Mode = "light" | "dark";

export interface ThemeConfig {
  /** Normalized 6-digit hex brand color. */
  readonly seed: string;
  readonly personality: Personality;
  /** 0–100. Scales APCA targets; WCAG AA stays the floor. */
  readonly contrast: number;
  readonly darkStrategy: DarkStrategy;
  /** Base corner radius in CSS pixels. */
  readonly radius: number;
  /** Surface family used for neutrals and backgrounds. */
  readonly canvas: CanvasPreset;
  /** 0–1. How strongly the canvas carries its hue. */
  readonly neutralTint: number;
  /** Hue rotation applied to the accent ramp, in degrees. */
  readonly accentHueShift: number;
}

export interface ThemeMeta {
  readonly name: string;
  readonly id: string;
  readonly generator: string;
  readonly version: string;
}

export interface Ramp {
  readonly name: PaletteName;
  readonly baseHex: string;
  /** Twelve colors, index 0 is step 1 and index 11 is step 12. */
  readonly light: readonly string[];
  /** Twelve colors, index 0 is step 1 and index 11 is step 12. */
  readonly dark: readonly string[];
}

export type ThemePalettes = Readonly<Record<PaletteName, Ramp>>;

export interface ThemeIR {
  readonly irVersion: "1.0.0";
  readonly meta: ThemeMeta;
  readonly config: ThemeConfig;
  readonly palettes: ThemePalettes;
  readonly modes: Readonly<Record<Mode, RoleMap>>;
}

export type ThemeConfigInput = Pick<ThemeConfig, "seed"> & Partial<Omit<ThemeConfig, "seed">>;

export type RoleValue = {
  readonly role: RoleName;
  readonly hex: string;
};
