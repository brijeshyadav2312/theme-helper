import { APCAcontrast, sRGBtoY } from "apca-w3";
import { converter, formatHex, inGamut, parse, wcagContrast, wcagLuminance } from "culori";
import { normalizeHex } from "@theme-helper/theme-ir";

export interface Oklch {
  readonly l: number;
  readonly c: number;
  readonly h: number;
}

export interface Rgb255 {
  readonly r: number;
  readonly g: number;
  readonly b: number;
}

export interface ContrastResult {
  /** Absolute APCA lightness contrast (0–108). */
  readonly apca: number;
  /** Signed APCA contrast; negative for light text on a dark background. */
  readonly apcaSigned: number;
  /** WCAG 2.2 contrast ratio (1–21). */
  readonly wcag: number;
}

export interface ContrastTargets {
  readonly minApca: number;
  readonly minWcag: number;
}

const toOklch = converter("oklch");
const toRgb = converter("rgb");
const gamutCheck = inGamut("rgb");
const EPSILON = 1e-7;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function clamp01(value: number): number {
  return clamp(value, 0, 1);
}

export function oklch(l: number, c: number, h: number): Oklch {
  return { l: clamp01(l), c: Math.max(0, c), h: ((h % 360) + 360) % 360 };
}

export function hexToOklch(hex: string): Oklch {
  const color = parse(normalizeHex(hex));
  if (!color) {
    throw new Error(`Could not parse color "${hex}".`);
  }
  const converted = toOklch(color);
  if (!converted) {
    throw new Error(`Could not convert color "${hex}" to OKLCH.`);
  }
  return oklch(converted.l, converted.c, converted.h ?? 0);
}

export function oklchToHex(color: Oklch): string {
  const mapped = gamutMap(color);
  const rgb = toRgb({ mode: "oklch", l: mapped.l, c: mapped.c, h: mapped.h });
  if (!rgb) {
    throw new Error(`Could not convert OKLCH color to sRGB.`);
  }
  return formatHex(rgb);
}

export function hexToRgb255(hex: string): Rgb255 {
  const color = parse(normalizeHex(hex));
  if (!color) {
    throw new Error(`Could not parse color "${hex}".`);
  }
  const rgb = toRgb(color);
  if (!rgb) {
    throw new Error(`Could not convert color "${hex}" to sRGB.`);
  }
  return {
    r: Math.round(clamp01(rgb.r) * 255),
    g: Math.round(clamp01(rgb.g) * 255),
    b: Math.round(clamp01(rgb.b) * 255),
  };
}

export function isInSrgb(color: Oklch): boolean {
  return gamutCheck({ mode: "oklch", l: color.l, c: color.c, h: color.h });
}

/**
 * Maps an OKLCH color into sRGB by reducing chroma while holding lightness
 * and hue. Lightness outside 0–1 is clamped first.
 */
export function gamutMap(color: Oklch): Oklch {
  const base = oklch(color.l, color.c, color.h);
  if (base.c <= EPSILON || isInSrgb(base)) return base;

  if (!isInSrgb(oklch(base.l, 0, base.h))) {
    return oklch(base.l, 0, base.h);
  }

  let low = 0;
  let high = base.c;
  for (let index = 0; index < 24; index += 1) {
    const mid = (low + high) / 2;
    if (isInSrgb(oklch(base.l, mid, base.h))) {
      low = mid;
    } else {
      high = mid;
    }
  }
  return oklch(base.l, low, base.h);
}

export function withLightness(color: Oklch, lightness: number): Oklch {
  return oklch(lightness, color.c, color.h);
}

export function withChroma(color: Oklch, chroma: number): Oklch {
  return oklch(color.l, chroma, color.h);
}

export function rotateHue(color: Oklch, degrees: number): Oklch {
  return oklch(color.l, color.c, color.h + degrees);
}

export function deltaEOk(a: Oklch, b: Oklch): number {
  const aA = a.c * Math.cos((a.h * Math.PI) / 180);
  const aB = a.c * Math.sin((a.h * Math.PI) / 180);
  const bA = b.c * Math.cos((b.h * Math.PI) / 180);
  const bB = b.c * Math.sin((b.h * Math.PI) / 180);
  return Math.sqrt((a.l - b.l) ** 2 + (aA - bA) ** 2 + (aB - bB) ** 2);
}

export function mixOklch(a: Oklch, b: Oklch, ratio: number): Oklch {
  const t = clamp01(ratio);
  const hueDelta = ((((b.h - a.h) % 360) + 540) % 360) - 180;
  return oklch(
    a.l + (b.l - a.l) * t,
    a.c + (b.c - a.c) * t,
    a.h + hueDelta * t,
  );
}

export function apcaContrast(fgHex: string, bgHex: string): number {
  const fg = hexToRgb255(fgHex);
  const bg = hexToRgb255(bgHex);
  const value = APCAcontrast(
    sRGBtoY([fg.r, fg.g, fg.b]),
    sRGBtoY([bg.r, bg.g, bg.b]),
  );
  return Number.isFinite(value) ? value : 0;
}

export function apcaMagnitude(fgHex: string, bgHex: string): number {
  return Math.abs(apcaContrast(fgHex, bgHex));
}

export function wcagRatio(fgHex: string, bgHex: string): number {
  const ratio = wcagContrast(normalizeHex(fgHex), normalizeHex(bgHex));
  return Number.isFinite(ratio) ? ratio : 0;
}

export function contrastReport(fgHex: string, bgHex: string): ContrastResult {
  const signed = apcaContrast(fgHex, bgHex);
  return {
    apcaSigned: signed,
    apca: Math.abs(signed),
    wcag: wcagRatio(fgHex, bgHex),
  };
}

export function meetsContrast(
  fgHex: string,
  bgHex: string,
  targets: ContrastTargets,
): boolean {
  const report = contrastReport(fgHex, bgHex);
  return report.apca >= targets.minApca - 0.01 && report.wcag >= targets.minWcag - 0.01;
}

export function relativeLuminance(hex: string): number {
  return wcagLuminance(normalizeHex(hex));
}

export function isDarkColor(hex: string): boolean {
  return relativeLuminance(hex) < 0.18;
}

export function bestOnColor(
  backgroundHex: string,
  candidates: readonly string[],
): string {
  if (candidates.length === 0) {
    throw new Error("bestOnColor needs at least one candidate color.");
  }
  let best = candidates[0] as string;
  let bestScore = -1;
  for (const candidate of candidates) {
    const report = contrastReport(candidate, backgroundHex);
    const score = report.apca + report.wcag;
    if (score > bestScore) {
      best = candidate;
      bestScore = score;
    }
  }
  return best;
}

export interface FillLightnessOptions extends ContrastTargets {
  readonly minLightness?: number;
  readonly maxLightness?: number;
  readonly candidates?: readonly string[];
}

/**
 * Finds the lightness closest to `desired` at which a solid fill supports an
 * accessible on-color. Solid fills in the middle of the lightness range often
 * cannot carry either light or dark text, so interactive fills need to snap to
 * the nearest safe lightness.
 */
export function findAccessibleFillLightness(
  hue: number,
  chroma: number,
  desired: number,
  options: FillLightnessOptions,
): number {
  const min = options.minLightness ?? 0.32;
  const max = options.maxLightness ?? 0.84;
  const candidates = options.candidates ?? ["#0b0b0c", "#f7f7f8"];
  const values: number[] = [];
  for (let value = min; value <= max + 1e-9; value += 0.004) {
    values.push(value);
  }
  values.sort((a, b) => Math.abs(a - desired) - Math.abs(b - desired));

  const targets = {
    minApca: options.minApca + 1.5,
    minWcag: options.minWcag,
  };

  for (const lightness of values) {
    const hex = oklchToHex(oklch(lightness, chroma, hue));
    for (const candidate of candidates) {
      if (meetsContrast(candidate, hex, targets)) {
        return Math.round(lightness * 1000) / 1000;
      }
    }
  }

  return Math.min(max, Math.max(min, desired));
}

export function adjustDirectionFor(
  _foregroundHex: string,
  backgroundHex: string,
): "darker" | "lighter" {
  return relativeLuminance(backgroundHex) > 0.18 ? "darker" : "lighter";
}

export interface AdjustOptions extends ContrastTargets {
  /** Preferred direction. When omitted, the solver moves away from the background. */
  readonly direction?: "darker" | "lighter";
  /** Lower bound for lightness, useful to keep colors from collapsing to black. */
  readonly minLightness?: number;
  /** Upper bound for lightness, useful to keep colors from collapsing to white. */
  readonly maxLightness?: number;
}

export interface AdjustResult {
  readonly hex: string;
  readonly adjusted: boolean;
  readonly contrast: ContrastResult;
}

function searchLightness(
  color: Oklch,
  backgroundHex: string,
  targets: ContrastTargets,
  from: number,
  to: number,
  min: number,
  max: number,
): { lightness: number; hex: string; contrast: ContrastResult } | undefined {
  const low = clamp(Math.min(from, to), min, max);
  const high = clamp(Math.max(from, to), min, max);
  const targetLightness = from;

  const evaluate = (lightness: number) => {
    const hex = oklchToHex(withLightness(color, lightness));
    return { lightness, hex, contrast: contrastReport(hex, backgroundHex) };
  };

  const atTarget = evaluate(targetLightness);
  if (meetsContrast(atTarget.hex, backgroundHex, targets)) {
    return atTarget;
  }

  const atEnd = evaluate(to);
  if (!meetsContrast(atEnd.hex, backgroundHex, targets)) {
    return undefined;
  }

  let passing = atEnd;
  let failing = atTarget;
  for (let index = 0; index < 20; index += 1) {
    const mid = (passing.lightness + failing.lightness) / 2;
    const result = evaluate(mid);
    if (meetsContrast(result.hex, backgroundHex, targets)) {
      passing = result;
    } else {
      failing = result;
    }
  }
  return passing;
}

/**
 * Returns a color close to `foregroundHex` that satisfies both the APCA and
 * WCAG targets against `backgroundHex`.
 */
export function ensureAccessibleColor(
  foregroundHex: string,
  backgroundHex: string,
  options: AdjustOptions,
): AdjustResult {
  const current = contrastReport(foregroundHex, backgroundHex);
  if (meetsContrast(foregroundHex, backgroundHex, options)) {
    return { hex: normalizeHex(foregroundHex), adjusted: false, contrast: current };
  }

  const color = hexToOklch(foregroundHex);
  const min = options.minLightness ?? 0;
  const max = options.maxLightness ?? 1;
  const backgroundIsLight = relativeLuminance(backgroundHex) > 0.18;

  const preferred = options.direction ?? (color.l > 0.5 === backgroundIsLight ? "darker" : "lighter");
  const directions =
    preferred === "darker" ? (["darker", "lighter"] as const) : (["lighter", "darker"] as const);

  for (const direction of directions) {
    const boundary = direction === "darker" ? clamp(color.l, min, max) - min : max - clamp(color.l, min, max);
    if (boundary <= 0.001) continue;
    const to = direction === "darker" ? min : max;
    const result = searchLightness(color, backgroundHex, options, color.l, to, min, max);
    if (result) {
      return { hex: result.hex, adjusted: true, contrast: result.contrast };
    }
  }

  const fallback = bestOnColor(backgroundHex, ["#0b0b0c", "#f7f7f8"]);
  return {
    hex: fallback,
    adjusted: true,
    contrast: contrastReport(fallback, backgroundHex),
  };
}
