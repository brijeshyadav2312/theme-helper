import { describe, expect, it } from "vitest";
import {
  PAIR_RULES,
  ROLE_NAMES,
  parseTheme,
  type Personality,
} from "@theme-helper/theme-ir";
import { contrastReport, relativeLuminance } from "@theme-helper/color-engine";
import { createThemeId, solveTheme } from "./index.js";

const personalities: Personality[] = ["precise", "warm", "vivid", "soft", "editorial", "mono"];
const seeds = ["#5b6cff", "#e11d48", "#facc15", "#16a34a", "#f97316", "#111827", "#000000", "#ffffff"];

describe("solveTheme", () => {
  it("produces every role in both modes and passes schema validation", () => {
    const { theme } = solveTheme({ seed: "#5b6cff" });
    for (const role of ROLE_NAMES) {
      expect(theme.modes.light[role]).toMatch(/^#[0-9a-f]{6}$/);
      expect(theme.modes.dark[role]).toMatch(/^#[0-9a-f]{6}$/);
    }
    expect(() => parseTheme(JSON.parse(JSON.stringify(theme)))).not.toThrow();
  });

  it("passes every contract pair for a spread of seeds and personalities", () => {
    for (const seed of seeds) {
      for (const personality of personalities) {
        const result = solveTheme({ seed, personality });
        expect(result.diagnostics, `${seed} ${personality}`).toEqual([]);
        expect(result.score).toBe(100);
      }
    }
  });

  it("keeps contrast levels accessible at the extremes", () => {
    for (const contrast of [0, 25, 50, 75, 100]) {
      const result = solveTheme({ seed: "#16a34a", contrast });
      expect(result.score).toBe(100);
    }
  });

  it("keeps overlay scrims dark in both modes", () => {
    const { theme } = solveTheme({ seed: "#facc15" });
    expect(relativeLuminance(theme.modes.light.overlay)).toBeLessThan(0.2);
    expect(relativeLuminance(theme.modes.dark.overlay)).toBeLessThan(0.2);
  });

  it("keeps the on-accent color readable across interaction states", () => {
    const { theme } = solveTheme({ seed: "#facc15" });
    for (const mode of ["light", "dark"] as const) {
      const roles = theme.modes[mode];
      for (const background of [roles.accent, roles["accent-hover"], roles["accent-active"]]) {
        expect(contrastReport(roles["accent-contrast"], background).wcag).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("is deterministic", () => {
    const first = solveTheme({ seed: "#5b6cff", personality: "warm" });
    const second = solveTheme({ seed: "#5b6cff", personality: "warm" });
    expect(first.theme).toEqual(second.theme);
    expect(first.theme.meta.id).toBe(
      createThemeId({ seed: "#5b6cff", personality: "warm" }, first.theme.meta.name),
    );
  });

  it("changes colors when taste settings change", () => {
    const precise = solveTheme({ seed: "#5b6cff", personality: "precise" }).theme;
    const vivid = solveTheme({ seed: "#5b6cff", personality: "vivid" }).theme;
    expect(precise.modes.light.accent).not.toBe(vivid.modes.light.accent);
    expect(precise.palettes.accent.light).not.toEqual(vivid.palettes.accent.light);
  });

  it("keeps pair ids unique", () => {
    const ids = PAIR_RULES.map((rule) => rule.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
