import { describe, expect, it } from "vitest";
import type { ThemeConfig } from "@theme-helper/theme-ir";
import { hexToOklch } from "./color.js";
import {
  buildPalettes,
  buildRamp,
  canvasSwatches,
  canvasValues,
  chartColors,
  ladderFor,
} from "./ramps.js";

const base: ThemeConfig = {
  seed: "#5b6cff",
  personality: "precise",
  contrast: 70,
  darkStrategy: "tonal",
  radius: 8,
  canvas: "auto",
  neutralTint: 0.35,
  accentHueShift: 0,
};

function lightness(hex: string): number {
  return hexToOklch(hex).l;
}

function isDescending(values: number[]): boolean {
  return values.every((value, index) => index === 0 || value <= (values[index - 1] ?? 0));
}

function isAscending(values: number[]): boolean {
  return values.every((value, index) => index === 0 || value >= (values[index - 1] ?? 0));
}

describe("ramps", () => {
  it("builds all palettes with twelve steps per mode", () => {
    const palettes = buildPalettes(base);
    expect(Object.keys(palettes).sort()).toEqual([
      "accent",
      "danger",
      "info",
      "neutral",
      "success",
      "warning",
    ]);
    for (const ramp of Object.values(palettes)) {
      expect(ramp.light).toHaveLength(12);
      expect(ramp.dark).toHaveLength(12);
    }
  });

  it("keeps light ladders descending and dark ladders ascending", () => {
    for (const personality of ["precise", "warm", "vivid", "soft", "editorial", "mono"] as const) {
      for (const strategy of ["tonal", "dim", "contrast"] as const) {
        expect(isDescending(ladderFor("light", personality, strategy))).toBe(true);
        expect(isAscending(ladderFor("dark", personality, strategy))).toBe(true);
      }
    }
  });

  it("produces monotonic palettes", () => {
    for (const personality of ["precise", "warm", "vivid", "soft", "editorial", "mono"] as const) {
      const palettes = buildPalettes({ ...base, personality });
      for (const ramp of Object.values(palettes)) {
        expect(isDescending(ramp.light.map(lightness))).toBe(true);
        expect(isAscending(ramp.dark.map(lightness))).toBe(true);
      }
    }
  });

  it("keeps neutrals nearly achromatic relative to the accent", () => {
    const palettes = buildPalettes(base);
    const accentChroma = hexToOklch(palettes.accent.light[8] ?? "#000000").c;
    const neutralChroma = hexToOklch(palettes.neutral.light[8] ?? "#000000").c;
    expect(neutralChroma).toBeLessThan(accentChroma / 4);
  });

  it("resolves canvas presets with an achromatic auto guard", () => {
    expect(canvasValues(base, 286, 0.2)).toEqual({ hue: 286, tint: 0.35 });
    expect(canvasValues({ ...base, canvas: "neutral" }, 286, 0.2)).toEqual({
      hue: 0,
      tint: 0,
    });
    expect(canvasValues({ ...base, canvas: "warm" }, 286, 0.2)).toEqual({
      hue: 70,
      tint: 0.35,
    });
    expect(canvasValues({ ...base, seed: "#000000" }, 0, 0)).toEqual({
      hue: 0,
      tint: 0,
    });
  });

  it("applies canvas hue families to neutral surfaces", () => {
    const expectHue = (canvas: "warm" | "cool" | "sage" | "rose", hue: number) => {
      const palettes = buildPalettes({ ...base, canvas });
      const actual = hexToOklch(palettes.neutral.light[8] ?? "#000000").h;
      const distance = Math.min(Math.abs(actual - hue), 360 - Math.abs(actual - hue));
      expect(distance).toBeLessThan(12);
    };
    expectHue("warm", 70);
    expectHue("cool", 250);
    expectHue("sage", 150);
    expectHue("rose", 350);
  });

  it("scales canvas chroma with strength", () => {
    const light = buildPalettes({ ...base, neutralTint: 0.1 });
    const strong = buildPalettes({ ...base, neutralTint: 1 });
    const a = hexToOklch(light.neutral.light[8] ?? "#000000").c;
    const b = hexToOklch(strong.neutral.light[8] ?? "#000000").c;
    expect(b).toBeGreaterThan(a * 5);
  });

  it("renders a swatch for every canvas preset", () => {
    const swatches = canvasSwatches(base);
    expect(Object.keys(swatches).sort()).toEqual([
      "auto",
      "cool",
      "neutral",
      "rose",
      "sage",
      "warm",
    ]);
    expect(hexToOklch(swatches.neutral.light).c).toBe(0);
    expect(swatches.warm.light).not.toBe(swatches.cool.light);
    expect(swatches.warm.dark).not.toBe(swatches.cool.dark);
  });

  it("supports hue shifts", () => {
    const shifted = buildPalettes({ ...base, accentHueShift: 40 });
    const original = buildPalettes(base);
    const a = hexToOklch(shifted.accent.light[8] ?? "#000000").h;
    const b = hexToOklch(original.accent.light[8] ?? "#000000").h;
    expect(Math.abs(a - b)).toBeGreaterThan(20);
  });

  it("rotates chart hues with the accent hue shift", () => {
    const shifted = chartColors({ ...base, accentHueShift: 40 }, "light");
    const original = chartColors(base, "light");
    const a = hexToOklch(shifted[0] ?? "#000000").h;
    const b = hexToOklch(original[0] ?? "#000000").h;
    expect(Math.abs(a - b)).toBeGreaterThan(20);
  });

  it("reacts to the dark strategy", () => {
    const tonal = buildRamp({
      name: "neutral",
      baseHex: "#808080",
      hue: 265,
      chroma: 0,
      personality: "precise",
      darkStrategy: "tonal",
      neutral: true,
      neutralTint: 0.35,
    });
    const contrast = buildRamp({
      name: "neutral",
      baseHex: "#808080",
      hue: 265,
      chroma: 0,
      personality: "precise",
      darkStrategy: "contrast",
      neutral: true,
      neutralTint: 0.35,
    });
    expect(lightness(contrast.dark[0] ?? "#000000")).toBeLessThan(
      lightness(tonal.dark[0] ?? "#000000"),
    );
  });
});
