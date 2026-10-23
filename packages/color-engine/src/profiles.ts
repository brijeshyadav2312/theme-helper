import type { Personality } from "@theme-helper/theme-ir";

export interface PersonalityProfile {
  /** Multiplier applied to every palette's chroma. */
  readonly chromaScale: number;
  /** Width of the chroma bell curve across the 12 steps. */
  readonly sigma: number;
  /** Maximum chroma used by neutral surfaces before `neutralTint` scaling. */
  readonly neutralChroma: number;
  /** Hue rotation applied to neutral surfaces. */
  readonly neutralHueShift: number;
  /** -1 compresses the lightness ladder, +1 expands it. */
  readonly contrastBias: number;
  readonly label: string;
  readonly description: string;
}

export const PERSONALITY_PROFILES: Readonly<Record<Personality, PersonalityProfile>> = {
  precise: {
    chromaScale: 1,
    sigma: 2.1,
    neutralChroma: 0.018,
    neutralHueShift: 0,
    contrastBias: 0,
    label: "Precise",
    description: "Crisp, evenly weighted ramps with restrained neutrals.",
  },
  warm: {
    chromaScale: 0.95,
    sigma: 2.3,
    neutralChroma: 0.030,
    neutralHueShift: 14,
    contrastBias: -0.1,
    label: "Warm",
    description: "Softly tinted neutrals and gently rounded chroma.",
  },
  vivid: {
    chromaScale: 1.2,
    sigma: 1.9,
    neutralChroma: 0.026,
    neutralHueShift: 0,
    contrastBias: 0.15,
    label: "Vivid",
    description: "Wider chroma peaks for punchier accents and charts.",
  },
  soft: {
    chromaScale: 0.78,
    sigma: 2.4,
    neutralChroma: 0.022,
    neutralHueShift: 4,
    contrastBias: -0.45,
    label: "Soft",
    description: "Muted chroma and a compact lightness range.",
  },
  editorial: {
    chromaScale: 0.9,
    sigma: 2.6,
    neutralChroma: 0.016,
    neutralHueShift: -4,
    contrastBias: 0.55,
    label: "Editorial",
    description: "Near-paper surfaces and deep, high-contrast text.",
  },
  mono: {
    chromaScale: 0.5,
    sigma: 2.8,
    neutralChroma: 0.007,
    neutralHueShift: 0,
    contrastBias: 0.05,
    label: "Mono",
    description: "Almost achromatic ramps for utilitarian interfaces.",
  },
};

export const STATUS_HUES = {
  success: 150,
  warning: 78,
  danger: 27,
  info: 250,
} as const;

export const STATUS_KEY_LIGHTNESS = {
  success: 0.55,
  warning: 0.78,
  danger: 0.56,
  info: 0.55,
} as const;

export const STATUS_CHROMA = {
  success: 0.15,
  warning: 0.17,
  danger: 0.19,
  info: 0.15,
} as const;
