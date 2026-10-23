import { describe, expect, it } from "vitest";
import { solveTheme } from "@theme-helper/role-solver";
import { EXPORT_FORMATS, exportAll, exportTheme } from "./index.js";

const { theme } = solveTheme({ seed: "#5b6cff", personality: "precise" });

describe("exporters", () => {
  it("produces content for every format", () => {
    const results = exportAll(theme);
    expect(results).toHaveLength(EXPORT_FORMATS.length);
    for (const result of results) {
      expect(result.content.length).toBeGreaterThan(40);
      expect(result.filename).toContain(theme.meta.id);
    }
  });

  it("keeps JSON exports parseable", () => {
    for (const format of ["json", "dtcg"] as const) {
      const result = exportTheme(theme, format);
      expect(() => JSON.parse(result.content)).not.toThrow();
    }
  });

  it("emits light and dark tokens in CSS", () => {
    const css = exportTheme(theme, "css", { prefix: "app" }).content;
    expect(css).toContain(":root {");
    expect(css).toContain(".dark");
    expect(css).toContain("--app-background:");
    expect(css).toContain(theme.modes.dark.background);
    expect(css).not.toContain("--app-background: undefined");
  });

  it("supports a system dark fallback", () => {
    const css = exportTheme(theme, "css", { includeSystemFallback: true }).content;
    expect(css).toContain("@media (prefers-color-scheme: dark)");
  });

  it("maps shadcn tokens", () => {
    const css = exportTheme(theme, "shadcn").content;
    expect(css).toContain("--primary:");
    expect(css).toContain("--primary-foreground:");
    expect(css).toContain("--destructive:");
    expect(css).toContain("@theme inline");
  });

  it("maps bootstrap and daisyUI tokens", () => {
    const bootstrap = exportTheme(theme, "bootstrap").content;
    expect(bootstrap).toContain('[data-bs-theme="dark"]');
    expect(bootstrap).toContain("--bs-primary-rgb:");
    const daisy = exportTheme(theme, "daisyui").content;
    expect(daisy).toContain('@plugin "daisyui/theme"');
    expect(daisy).toContain("--color-base-100:");
  });

  it("maps MUI light and dark palettes", () => {
    const mui = exportTheme(theme, "mui").content;
    expect(mui).toContain("createTheme");
    expect(mui).toContain('mode": "light"');
    expect(mui).toContain('mode": "dark"');
  });

  it("throws for an unknown format", () => {
    expect(() => exportTheme(theme, "nope" as never)).toThrow(/Unknown export format/);
  });
});
