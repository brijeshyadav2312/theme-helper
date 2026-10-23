import { describe, expect, it } from "vitest";
import { normalizeHex, normalizeThemeConfig, DEFAULT_THEME_OPTIONS } from "./config.js";
import { PAIR_RULES } from "./pairs.js";
import { ROLE_META, ROLE_NAMES, isRoleName, surfaceRoles } from "./roles.js";
import { parseTheme, themeConfigSchema } from "./schema.js";

describe("theme config", () => {
  it("normalizes hex colors", () => {
    expect(normalizeHex("#ABC")).toBe("#aabbcc");
    expect(normalizeHex(" #5B6CFF ")).toBe("#5b6cff");
    expect(() => normalizeHex("blue")).toThrow(/hex/);
  });

  it("clamps and rounds numeric settings", () => {
    const config = normalizeThemeConfig({
      seed: "#5b6cff",
      contrast: 140,
      radius: -4,
      neutralTint: 2,
      accentHueShift: 400,
    });
    expect(config.contrast).toBe(100);
    expect(config.radius).toBe(0);
    expect(config.neutralTint).toBe(1);
    expect(config.accentHueShift).toBe(180);
  });

  it("applies defaults", () => {
    const config = normalizeThemeConfig({ seed: "#5b6cff" });
    expect(config.personality).toBe(DEFAULT_THEME_OPTIONS.personality);
    expect(config.contrast).toBe(DEFAULT_THEME_OPTIONS.contrast);
    expect(config.darkStrategy).toBe(DEFAULT_THEME_OPTIONS.darkStrategy);
    expect(config.canvas).toBe("auto");
    expect(config.neutralTint).toBe(0.35);
  });

  it("rejects unknown options", () => {
    expect(() =>
      normalizeThemeConfig({ seed: "#5b6cff", personality: "nope" as never }),
    ).toThrow(/personality/);
    expect(() =>
      normalizeThemeConfig({ seed: "#5b6cff", canvas: "nope" as never }),
    ).toThrow(/canvas/);
  });

  it("defaults legacy schema configs to the auto canvas", () => {
    const parsed = themeConfigSchema.parse({
      seed: "#5b6cff",
      personality: "precise",
      contrast: 70,
      darkStrategy: "tonal",
      radius: 8,
      neutralTint: 0.35,
      accentHueShift: 0,
    });
    expect(parsed.canvas).toBe("auto");
  });
});

describe("roles and pairs", () => {
  it("exposes stable role metadata", () => {
    expect(ROLE_NAMES.length).toBeGreaterThan(70);
    expect(new Set(ROLE_NAMES).size).toBe(ROLE_NAMES.length);
    expect(ROLE_META.background.surface).toBe(true);
    expect(ROLE_META.text.surface).toBe(false);
    expect(isRoleName("accent")).toBe(true);
    expect(isRoleName("nope")).toBe(false);
    expect(surfaceRoles()).toContain("input-bg");
  });

  it("declares unique, resolvable pair rules", () => {
    const ids = new Set<string>();
    for (const rule of PAIR_RULES) {
      expect(ids.has(rule.id)).toBe(false);
      ids.add(rule.id);
      expect(isRoleName(rule.fg)).toBe(true);
      expect(isRoleName(rule.bg)).toBe(true);
      expect(rule.minApca).toBeGreaterThanOrEqual(0);
      expect(rule.minWcag).toBeGreaterThanOrEqual(0);
    }
    expect(PAIR_RULES.length).toBeGreaterThan(100);
  });
});

describe("schema", () => {
  it("rejects malformed themes", () => {
    expect(() => parseTheme({})).toThrow();
    expect(() =>
      parseTheme({
        irVersion: "1.0.0",
        meta: { name: "x", id: "x", generator: "x", version: "x" },
        config: {},
        palettes: {},
        modes: {},
      }),
    ).toThrow();
  });
});
