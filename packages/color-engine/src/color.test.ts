import { describe, expect, it } from "vitest";
import {
  bestOnColor,
  contrastReport,
  ensureAccessibleColor,
  findAccessibleFillLightness,
  gamutMap,
  hexToOklch,
  isInSrgb,
  meetsContrast,
  oklch,
  oklchToHex,
  relativeLuminance,
  wcagRatio,
} from "./color.js";

describe("color conversion", () => {
  it("round-trips hex colors through OKLCH", () => {
    for (const hex of ["#5b6cff", "#facc15", "#111827", "#fcfcfc"]) {
      expect(oklchToHex(hexToOklch(hex))).toBe(hex);
    }
  });

  it("reports WCAG extremes", () => {
    expect(wcagRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(wcagRatio("#ffffff", "#ffffff")).toBeCloseTo(1, 5);
  });

  it("reports APCA extremes", () => {
    expect(contrastReport("#000000", "#ffffff").apca).toBeGreaterThan(105);
    expect(contrastReport("#ffffff", "#000000").apca).toBeGreaterThan(106);
  });

  it("gamut-maps by reducing chroma, not lightness", () => {
    const source = oklch(0.62, 0.4, 150);
    const mapped = gamutMap(source);
    expect(isInSrgb(mapped)).toBe(true);
    expect(mapped.l).toBeCloseTo(source.l, 6);
    expect(mapped.h).toBeCloseTo(source.h, 6);
    expect(mapped.c).toBeLessThan(source.c);
  });

  it("keeps achromatic colors unchanged", () => {
    const source = oklch(0.4, 0, 0);
    expect(gamutMap(source)).toEqual(source);
  });
});

describe("contrast-aware selection", () => {
  it("picks dark text on amber and light text on navy", () => {
    expect(relativeLuminance(bestOnColor("#facc15", ["#0b0b0c", "#f7f7f8"]))).toBeLessThan(0.2);
    expect(relativeLuminance(bestOnColor("#111827", ["#0b0b0c", "#f7f7f8"]))).toBeGreaterThan(0.8);
  });

  it("adjusts a failing color until both targets are met", () => {
    const result = ensureAccessibleColor("#8a8a8a", "#f5f5f5", {
      minApca: 75,
      minWcag: 4.5,
    });
    expect(result.adjusted).toBe(true);
    expect(meetsContrast(result.hex, "#f5f5f5", { minApca: 75, minWcag: 4.5 })).toBe(true);
  });

  it("leaves a passing color untouched", () => {
    const result = ensureAccessibleColor("#111111", "#ffffff", {
      minApca: 75,
      minWcag: 4.5,
    });
    expect(result.adjusted).toBe(false);
    expect(result.hex).toBe("#111111");
  });

  it("finds a safe fill lightness for a mid-tone brand color", () => {
    const lightness = findAccessibleFillLightness(265, 0.22, 0.6, {
      minApca: 75,
      minWcag: 4.5,
    });
    const fill = oklchToHex(oklch(lightness, 0.22, 265));
    expect(meetsContrast("#f7f7f8", fill, { minApca: 75, minWcag: 4.5 })).toBe(true);
  });
});
