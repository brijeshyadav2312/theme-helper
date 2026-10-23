import { z } from "zod";
import { normalizeThemeConfig } from "./config.js";
import { ROLE_NAMES, type RoleName } from "./roles.js";
import {
  CANVAS_PRESETS,
  DARK_STRATEGIES,
  PALETTE_NAMES,
  PERSONALITIES,
  type ThemeConfig,
  type ThemeConfigInput,
  type ThemeIR,
} from "./types.js";

const hexColor = z
  .string()
  .regex(/^#[0-9a-f]{6}$/i, "Expected a 6-digit hex color.");

export const themeConfigSchema = z
  .object({
    seed: hexColor,
    personality: z.enum(PERSONALITIES),
    contrast: z.number().int().min(0).max(100),
    darkStrategy: z.enum(DARK_STRATEGIES),
    radius: z.number().int().min(0).max(32),
    canvas: z.enum(CANVAS_PRESETS).default("auto"),
    neutralTint: z.number().min(0).max(1),
    accentHueShift: z.number().min(-180).max(180),
  })
  .strict();

const roleShape = Object.fromEntries(
  ROLE_NAMES.map((role) => [role, hexColor]),
) as Record<RoleName, typeof hexColor>;

export const roleMapSchema = z.object(roleShape).strict();

export const rampSchema = z
  .object({
    name: z.enum(PALETTE_NAMES),
    baseHex: hexColor,
    light: z.array(hexColor).length(12),
    dark: z.array(hexColor).length(12),
  })
  .strict();

const palettesShape = Object.fromEntries(
  PALETTE_NAMES.map((name) => [name, rampSchema]),
) as Record<(typeof PALETTE_NAMES)[number], typeof rampSchema>;

export const themeSchema = z
  .object({
    irVersion: z.literal("1.0.0"),
    meta: z
      .object({
        name: z.string().min(1),
        id: z.string().min(1),
        generator: z.string().min(1),
        version: z.string().min(1),
      })
      .strict(),
    config: themeConfigSchema,
    palettes: z.object(palettesShape).strict(),
    modes: z
      .object({
        light: roleMapSchema,
        dark: roleMapSchema,
      })
      .strict(),
  })
  .strict();

export function parseTheme(value: unknown): ThemeIR {
  return themeSchema.parse(value) as ThemeIR;
}

export function safeParseTheme(value: unknown) {
  return themeSchema.safeParse(value);
}

export function parseThemeConfig(value: unknown): ThemeConfig {
  return normalizeThemeConfig(value as ThemeConfigInput);
}
