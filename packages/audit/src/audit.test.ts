import { describe, expect, it } from "vitest";
import { solveTheme } from "@theme-helper/role-solver";
import { auditTheme, formatAuditReport } from "./index.js";

describe("auditTheme", () => {
  it("passes a generated theme", () => {
    const { theme } = solveTheme({ seed: "#5b6cff" });
    const report = auditTheme(theme);
    expect(report.passed).toBe(true);
    expect(report.counts.error).toBe(0);
    expect(report.score).toBe(100);
  });

  it("catches a tampered text color", () => {
    const { theme } = solveTheme({ seed: "#5b6cff" });
    const tampered = {
      ...theme,
      modes: {
        ...theme.modes,
        light: { ...theme.modes.light, text: theme.modes.light.background },
      },
    };
    const report = auditTheme(tampered);
    expect(report.passed).toBe(false);
    expect(report.issues.some((issue) => issue.code === "contrast")).toBe(true);
    expect(formatAuditReport(report)).toContain("FAIL");
  });

  it("warns about pure black and white roles", () => {
    const { theme } = solveTheme({ seed: "#5b6cff" });
    const tampered = {
      ...theme,
      modes: {
        ...theme.modes,
        light: { ...theme.modes.light, "code-bg": "#ffffff" },
      },
    };
    const report = auditTheme(tampered);
    expect(report.issues.some((issue) => issue.code === "pure-extreme")).toBe(true);
  });

  it("summarises modes and counts", () => {
    const { theme } = solveTheme({ seed: "#facc15" });
    const report = auditTheme(theme);
    expect(report.modes.light.score).toBe(100);
    expect(report.modes.dark.score).toBe(100);
    expect(report.counts.error).toBe(0);
    expect(formatAuditReport(report)).toContain("PASS");
  });
});
