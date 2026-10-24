import { describe, expect, it } from "vitest";
import {
  EDITABLE_SURFACE_ROLES,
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

  it("applies surface overrides while repairing dependent foregrounds", () => {
    const result = solveTheme(
      { seed: "#5b6cff" },
      {
        surfaceOverrides: {
          light: { "surface-raised": "#dfe6ff" },
          dark: { background: "#111827" },
        },
      },
    );

    expect(result.theme.modes.light["surface-raised"]).toBe("#dfe6ff");
    expect(result.theme.modes.dark.background).toBe("#111827");
    expect(result.diagnostics).toEqual([]);
    expect(result.theme.meta.id).not.toBe(solveTheme({ seed: "#5b6cff" }).theme.meta.id);
  });

  it("normalizes short surface overrides and rejects invalid colors", () => {
    const result = solveTheme(
      { seed: "#5b6cff" },
      { surfaceOverrides: { light: { surface: "#abc" } } },
    );
    expect(result.theme.modes.light.surface).toBe("#aabbcc");

    expect(() =>
      solveTheme(
        { seed: "#5b6cff" },
        { surfaceOverrides: { light: { surface: "not-a-color" } } },
      ),
    ).toThrow(/hex color/);
  });

  it("keeps every editable surface override usable at extreme values", () => {
    const result = solveTheme(
      { seed: "#5b6cff" },
      {
        surfaceOverrides: {
          light: Object.fromEntries(EDITABLE_SURFACE_ROLES.map((role) => [role, "#ffffff"])),
          dark: Object.fromEntries(EDITABLE_SURFACE_ROLES.map((role) => [role, "#000000"])),
        },
      },
    );

    expect(result.diagnostics).toEqual([]);
    for (const mode of ["light", "dark"] as const) {
      for (const role of EDITABLE_SURFACE_ROLES) {
        expect(result.theme.modes[mode][role]).toMatch(/^#[0-9a-f]{6}$/);
      }
    }
  });

  it("keeps pair ids unique", () => {
    const ids = PAIR_RULES.map((rule) => rule.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
