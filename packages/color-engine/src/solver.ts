import type { PairRule } from "@theme-helper/theme-ir";
import {
  adjustDirectionFor,
  bestOnColor,
  contrastReport,
  ensureAccessibleColor,
  meetsContrast,
  type AdjustResult,
  type ContrastTargets,
} from "./color.js";

export function contrastFactor(contrast: number): number {
  const clamped = Math.min(100, Math.max(0, contrast));
  return 0.85 + (clamped / 100) * 0.35;
}

/**
 * APCA targets above 85 cannot be met by many tinted surfaces without
 * collapsing text to pure black or white, which the generator avoids.
 */
export const MAX_APCA_TARGET = 82;

export function targetsFor(rule: PairRule, contrast: number): ContrastTargets {
  return {
    minApca:
      Math.min(MAX_APCA_TARGET, Math.round(rule.minApca * contrastFactor(contrast) * 10) / 10),
    minWcag: rule.minWcag,
  };
}

export function enforcePair(
  foregroundHex: string,
  backgroundHex: string,
  rule: PairRule,
  contrast: number,
  candidates: readonly string[] = [],
): AdjustResult {
  const targets = targetsFor(rule, contrast);
  const result = ensureAccessibleColor(foregroundHex, backgroundHex, {
    ...targets,
    direction: adjustDirectionFor(foregroundHex, backgroundHex),
  });
  if (meetsContrast(result.hex, backgroundHex, targets)) return result;

  const fallback = bestOnColor(backgroundHex, [
    ...candidates,
    "#0b0b0c",
    "#f7f7f8",
  ]);
  return {
    hex: fallback,
    adjusted: true,
    contrast: contrastReport(fallback, backgroundHex),
  };
}
