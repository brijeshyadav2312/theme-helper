import {
  CANVAS_PRESETS,
  type CanvasPreset,
  type DarkStrategy,
  type Mode,
  type PaletteName,
  type Personality,
  type Ramp,
  type ThemeConfig,
  type ThemePalettes,
} from "@theme-helper/theme-ir";
import {
  clamp01,
  findAccessibleFillLightness,
  hexToOklch,
  oklch,
  oklchToHex,
} from "./color.js";
import {
  PERSONALITY_PROFILES,
  STATUS_CHROMA,
  STATUS_HUES,
  STATUS_KEY_LIGHTNESS,
} from "./profiles.js";
import { contrastFactor } from "./solver.js";

export const LIGHT_LADDER = [
  0.992, 0.972, 0.942, 0.9, 0.84, 0.76, 0.67, 0.575, 0.52, 0.45, 0.37, 0.26,
] as const;

export const DARK_LADDER = [
  0.165, 0.195, 0.23, 0.27, 0.32, 0.385, 0.46, 0.55, 0.66, 0.74, 0.85, 0.95,
] as const;

const ACCENT_LIGHT_RANGE = [0.28, 0.84] as const;
const ACCENT_DARK_RANGE = [0.28, 0.84] as const;
const SOLID_TARGET = { minApca: 75, minWcag: 4.5 } as const;
const LADDER_SIGMA = 3.5;
const ACHROMATIC_SEED = 0.004;

const CANVAS_HUES = {
  warm: 70,
  cool: 250,
  sage: 150,
  rose: 350,
} as const satisfies Record<Exclude<CanvasPreset, "auto" | "neutral">, number>;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function monotonic(ladder: readonly number[], mode: Mode): number[] {
  if (mode === "light") {
    let previous = 1.001;
    return ladder.map((value) => {
      const next = clamp(Math.min(value, previous - 0.004), 0.01, 0.999);
      previous = next;
      return next;
    });
  }
  let previous = -1;
  return ladder.map((value) => {
    const next = clamp(Math.max(value, previous + 0.004), 0.01, 0.999);
    previous = next;
    return next;
  });
}

function personalityLadder(base: readonly number[], mode: Mode, profile: Personality): number[] {
  const { contrastBias } = PERSONALITY_PROFILES[profile];
  if (contrastBias <= -0.3) {
    return mode === "light"
      ? base.map((value, index) => (index === 0 ? 0.985 : index === 11 ? 0.33 : value))
      : base.map((value, index) => (index === 0 ? 0.2 : index === 11 ? 0.9 : value));
  }
  if (contrastBias >= 0.3) {
    return mode === "light"
      ? base.map((value, index) => (index === 0 ? 0.996 : index === 11 ? 0.22 : value))
      : base.map((value, index) => (index === 0 ? 0.135 : index === 11 ? 0.96 : value));
  }
  return [...base];
}

function strategyLadder(
  base: readonly number[],
  mode: Mode,
  strategy: DarkStrategy,
): number[] {
  if (mode === "light" || strategy === "tonal") return [...base];
  const lift = strategy === "dim" ? 0.035 : -0.03;
  const text = strategy === "dim" ? -0.02 : 0.015;
  return base.map((value, index) => {
    if (index < 4) return clamp01(value + lift);
    if (index > 9) return clamp01(value + text);
    return value;
  });
}

export function ladderFor(
  mode: Mode,
  personality: Personality,
  strategy: DarkStrategy,
): number[] {
  const base = mode === "light" ? LIGHT_LADDER : DARK_LADDER;
  return monotonic(strategyLadder(personalityLadder(base, mode, personality), mode, strategy), mode);
}

function shiftAroundKey(
  ladder: readonly number[],
  delta: number,
  mode: Mode,
): number[] {
  return monotonic(
    ladder.map((value, index) =>
      clamp01(value + delta * Math.exp(-((index - 8) ** 2) / (2 * LADDER_SIGMA ** 2))),
    ),
    mode,
  );
}

export interface RampOptions {
  readonly name: PaletteName;
  readonly baseHex: string;
  readonly hue: number;
  readonly chroma: number;
  readonly personality: Personality;
  readonly darkStrategy: DarkStrategy;
  /** Lightness the seed should occupy in the accent ramp. */
  readonly seedLightness?: number;
  readonly neutral?: boolean;
  readonly neutralTint?: number;
  readonly canvasDepth?: number;
}

function stepChroma(
  index: number,
  options: RampOptions,
  mode: Mode,
): number {
  const profile = PERSONALITY_PROFILES[options.personality];
  const weight = Math.exp(-((index - 8) ** 2) / (2 * profile.sigma ** 2));
  const peak = options.neutral
    ? profile.neutralChroma * (options.neutralTint ?? 0.35)
    : options.chroma * profile.chromaScale;
  const shaped = peak * (options.neutral ? 0.4 + 0.6 * weight : 0.16 + 0.84 * weight);
  return mode === "dark" && !options.neutral ? shaped * 0.92 : shaped;
}

function buildSteps(options: RampOptions, mode: Mode): string[] {
  const profile = PERSONALITY_PROFILES[options.personality];
  let ladder = ladderFor(mode, options.personality, options.darkStrategy);

  if (!options.neutral && options.seedLightness !== undefined) {
    const range = mode === "light" ? ACCENT_LIGHT_RANGE : ACCENT_DARK_RANGE;
    const target = clamp(options.seedLightness, range[0], range[1]);
    ladder = shiftAroundKey(ladder, target - (ladder[8] ?? 0.52), mode);
  }

  if (options.neutral && mode === "light") {
    const depth = options.canvasDepth ?? 0;
    if (depth > 0) {
      ladder = ladder.map((value, index) => {
        const weight = index === 0 ? 1 : index === 1 ? 0.75 : index === 2 ? 0.45 : 0;
        return index < 3 ? clamp01(value - depth * weight) : value;
      });
    }
  }

  const hue = options.neutral ? options.hue + profile.neutralHueShift : options.hue;

  return ladder.map((lightness, index) =>
    oklchToHex(oklch(lightness, stepChroma(index, options, mode), hue)),
  );
}

export function buildRamp(options: RampOptions): Ramp {
  return {
    name: options.name,
    baseHex: options.baseHex.toLowerCase(),
    light: buildSteps(options, "light"),
    dark: buildSteps(options, "dark"),
  };
}

export function canvasValues(
  config: ThemeConfig,
  seedHue: number,
  seedChroma: number,
): { hue: number; tint: number } {
  if (config.canvas === "neutral") return { hue: 0, tint: 0 };
  if (config.canvas === "auto" && seedChroma < ACHROMATIC_SEED) {
    return { hue: 0, tint: 0 };
  }
  return {
    hue: config.canvas === "auto" ? seedHue : CANVAS_HUES[config.canvas],
    tint: config.neutralTint,
  };
}

export function neutralRamp(
  config: ThemeConfig,
  seedHue: number,
  seedChroma: number,
): Ramp {
  const profile = PERSONALITY_PROFILES[config.personality];
  const canvas = canvasValues(config, seedHue, seedChroma);
  const neutral = buildRamp({
    name: "neutral",
    baseHex: oklchToHex(oklch(0.52, profile.neutralChroma * canvas.tint, canvas.hue)),
    hue: canvas.hue,
    chroma: 0,
    personality: config.personality,
    darkStrategy: config.darkStrategy,
    neutral: true,
    neutralTint: canvas.tint,
    canvasDepth: 0.014 * canvas.tint,
  });
  return { ...neutral, baseHex: neutral.light[8] ?? neutral.baseHex };
}

export interface CanvasSwatch {
  readonly light: string;
  readonly dark: string;
}

export function canvasSwatches(
  config: ThemeConfig,
): Readonly<Record<CanvasPreset, CanvasSwatch>> {
  const seed = hexToOklch(config.seed);
  return Object.fromEntries(
    CANVAS_PRESETS.map((canvas) => {
      const ramp = neutralRamp({ ...config, canvas }, seed.h, seed.c);
      return [
        canvas,
        {
          light: ramp.light[0] ?? config.seed,
          dark: ramp.dark[0] ?? config.seed,
        },
      ];
    }),
  ) as Record<CanvasPreset, CanvasSwatch>;
}

function solidTargets(config: ThemeConfig) {
  return {
    minApca: SOLID_TARGET.minApca * contrastFactor(config.contrast),
    minWcag: SOLID_TARGET.minWcag,
  };
}

export function statusRamp(
  name: "success" | "warning" | "danger" | "info",
  config: ThemeConfig,
): Ramp {
  const profile = PERSONALITY_PROFILES[config.personality];
  const keyLightness = findAccessibleFillLightness(
    STATUS_HUES[name],
    STATUS_CHROMA[name] * profile.chromaScale,
    STATUS_KEY_LIGHTNESS[name],
    solidTargets(config),
  );
  const ramp = buildRamp({
    name,
    baseHex: "#000000",
    hue: STATUS_HUES[name],
    chroma: STATUS_CHROMA[name],
    personality: config.personality,
    darkStrategy: config.darkStrategy,
    seedLightness: keyLightness,
  });
  return { ...ramp, baseHex: ramp.light[8] ?? ramp.baseHex };
}

export function buildPalettes(config: ThemeConfig): ThemePalettes {
  const seed = hexToOklch(config.seed);
  const profile = PERSONALITY_PROFILES[config.personality];
  const accentHue = seed.h + config.accentHueShift;
  const accentLightness = findAccessibleFillLightness(
    accentHue,
    seed.c * profile.chromaScale,
    seed.l,
    solidTargets(config),
  );
  const accent = buildRamp({
    name: "accent",
    baseHex: config.seed,
    hue: accentHue,
    chroma: seed.c,
    personality: config.personality,
    darkStrategy: config.darkStrategy,
    seedLightness: accentLightness,
  });

  return {
    accent,
    neutral: neutralRamp(config, seed.h, seed.c),
    success: statusRamp("success", config),
    warning: statusRamp("warning", config),
    danger: statusRamp("danger", config),
    info: statusRamp("info", config),
  };
}

export function rampColor(ramp: Ramp, step: number, mode: Mode): string {
  const index = clamp(step, 1, 12) - 1;
  const value = (mode === "light" ? ramp.light : ramp.dark)[index];
  if (!value) {
    throw new Error(`Ramp "${ramp.name}" is missing step ${step} for ${mode} mode.`);
  }
  return value;
}

export function chartColors(config: ThemeConfig, mode: Mode): string[] {
  const seed = hexToOklch(config.seed);
  const profile = PERSONALITY_PROFILES[config.personality];
  const lightness = mode === "light" ? 0.55 : 0.68;
  const hue = seed.h + config.accentHueShift;
  const offsets = [0, 42, 84, 158, 196, 236, 278, 318];
  return offsets.map((offset) =>
    oklchToHex(
      oklch(lightness, 0.15 * profile.chromaScale, hue + offset),
    ),
  );
}
