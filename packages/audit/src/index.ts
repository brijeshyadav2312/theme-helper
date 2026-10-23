import {
  PAIR_RULES,
  ROLE_NAMES,
  isHexColor,
  type Mode,
  type RoleName,
  type ThemeIR,
} from "@theme-helper/theme-ir";
import {
  contrastReport,
  hexToOklch,
  meetsContrast,
  targetsFor,
} from "@theme-helper/color-engine";

export type AuditSeverity = "error" | "warning" | "info";

export interface AuditIssue {
  readonly severity: AuditSeverity;
  readonly code: string;
  readonly message: string;
  readonly mode?: Mode;
  readonly role?: RoleName;
}

export interface AuditModeSummary {
  readonly mode: Mode;
  readonly passed: number;
  readonly total: number;
  readonly score: number;
}

export interface AuditReport {
  readonly themeId: string;
  readonly themeName: string;
  readonly passed: boolean;
  readonly score: number;
  readonly modes: Readonly<Record<Mode, AuditModeSummary>>;
  readonly issues: readonly AuditIssue[];
  readonly counts: Readonly<Record<AuditSeverity, number>>;
}

const MODES: readonly Mode[] = ["light", "dark"];

function pushIssue(
  issues: AuditIssue[],
  severity: AuditSeverity,
  code: string,
  message: string,
  extra: Omit<AuditIssue, "severity" | "code" | "message"> = {},
): void {
  issues.push({ severity, code, message, ...extra });
}

function countIssues(issues: readonly AuditIssue[]): Record<AuditSeverity, number> {
  return issues.reduce(
    (counts, issue) => {
      counts[issue.severity] += 1;
      return counts;
    },
    { error: 0, warning: 0, info: 0 },
  );
}

function checkPairs(theme: ThemeIR, issues: AuditIssue[]): Record<Mode, AuditModeSummary> {
  const summaries = {} as Record<Mode, AuditModeSummary>;

  for (const mode of MODES) {
    const roles = theme.modes[mode];
    let passed = 0;

    for (const rule of PAIR_RULES) {
      const fg = roles[rule.fg];
      const bg = roles[rule.bg];
      const targets = targetsFor(rule, theme.config.contrast);
      const report = contrastReport(fg, bg);

      if (meetsContrast(fg, bg, targets)) {
        passed += 1;
        continue;
      }

      const apcaGap = Math.max(0, targets.minApca - report.apca);
      const wcagGap = Math.max(0, targets.minWcag - report.wcag);
      pushIssue(
        issues,
        "error",
        "contrast",
        `${rule.fg} on ${rule.bg}: APCA ${report.apca.toFixed(1)} (needs ${targets.minApca.toFixed(1)}), WCAG ${report.wcag.toFixed(2)} (needs ${targets.minWcag.toFixed(2)})` +
          `${apcaGap > 0.1 || wcagGap > 0.1 ? "" : " — within rounding tolerance"}`,
        { mode, role: rule.fg },
      );
    }

    const total = PAIR_RULES.length;
    summaries[mode] = {
      mode,
      passed,
      total,
      score: total === 0 ? 100 : Math.round((passed / total) * 1000) / 10,
    };
  }

  return summaries;
}

function checkPalettes(theme: ThemeIR, issues: AuditIssue[]): void {
  for (const [name, ramp] of Object.entries(theme.palettes)) {
    for (const mode of MODES) {
      const steps = mode === "light" ? ramp.light : ramp.dark;
      if (steps.length !== 12) {
        pushIssue(issues, "error", "ramp-length", `Palette "${name}" has ${steps.length} ${mode} steps instead of 12.`, { mode });
        continue;
      }
      for (const step of steps) {
        if (!isHexColor(step)) {
          pushIssue(issues, "error", "ramp-hex", `Palette "${name}" contains an invalid color "${step}".`, { mode });
        }
      }

      const lightness = steps.map((step) => hexToOklch(step).l);
      for (let index = 1; index < lightness.length; index += 1) {
        const previous = lightness[index - 1] ?? 0;
        const current = lightness[index] ?? 0;
        const expected = mode === "light" ? previous - 0.002 : previous + 0.002;
        const monotonic = mode === "light" ? current <= expected : current >= expected;
        if (!monotonic) {
          pushIssue(
            issues,
            "warning",
            "ramp-order",
            `Palette "${name}" ${mode} steps are not monotonic at step ${index} → ${index + 1}.`,
            { mode },
          );
          break;
        }
      }

      const unique = new Set(steps.map((step) => step.toLowerCase()));
      if (unique.size < steps.length) {
        pushIssue(
          issues,
          "info",
          "ramp-duplicate",
          `Palette "${name}" ${mode} contains duplicate steps (${unique.size}/12 unique).`,
          { mode },
        );
      }
    }
  }
}

function checkRoleHygiene(theme: ThemeIR, issues: AuditIssue[]): void {
  for (const mode of MODES) {
    const roles = theme.modes[mode];
    for (const role of ROLE_NAMES) {
      const value = roles[role];
      if (!isHexColor(value)) {
        pushIssue(issues, "error", "role-hex", `Role "${role}" is not a valid hex color (${value}).`, { mode, role });
        continue;
      }
      if (value.toLowerCase() === "#000000" || value.toLowerCase() === "#ffffff") {
        pushIssue(
          issues,
          "warning",
          "pure-extreme",
          `Role "${role}" is pure ${value.toLowerCase() === "#000000" ? "black" : "white"}; prefer a near-extreme tint.`,
          { mode, role },
        );
      }
    }

    if (roles.background === roles.surface) {
      pushIssue(
        issues,
        "info",
        "flat-base",
        "Background and surface share the same color; elevation must be conveyed by shadow or border.",
        { mode },
      );
    }

    const mutedSurfaces = [roles.background, roles.surface, roles["surface-raised"]];
    if (new Set(mutedSurfaces).size === 1) {
      pushIssue(
        issues,
        "info",
        "no-elevation",
        "Base surfaces are identical in this mode; the preview may look flat.",
        { mode },
      );
    }
  }
}

function checkParity(
  summaries: Record<Mode, AuditModeSummary>,
  issues: AuditIssue[],
): void {
  const light = summaries.light.score;
  const dark = summaries.dark.score;
  if (Math.abs(light - dark) >= 15) {
    pushIssue(
      issues,
      "warning",
      "mode-parity",
      `Light and dark contrast scores differ by ${Math.abs(light - dark).toFixed(1)} points; review the weaker mode.`,
    );
  }
}

export interface AuditOptions {
  readonly includePaletteChecks?: boolean;
}

export function auditTheme(theme: ThemeIR, options: AuditOptions = {}): AuditReport {
  const issues: AuditIssue[] = [];
  const modes = checkPairs(theme, issues);

  if (options.includePaletteChecks !== false) {
    checkPalettes(theme, issues);
  }
  checkRoleHygiene(theme, issues);
  checkParity(modes, issues);

  const counts = countIssues(issues);
  const passed = counts.error === 0;
  const score = Math.round(((modes.light.score + modes.dark.score) / 2) * 10) / 10;

  return {
    themeId: theme.meta.id,
    themeName: theme.meta.name,
    passed,
    score,
    modes,
    issues,
    counts,
  };
}

export function formatAuditReport(report: AuditReport, limit = 50): string {
  const lines: string[] = [];
  lines.push(`${report.themeName} (${report.themeId})`);
  lines.push(
    `Status: ${report.passed ? "PASS" : "FAIL"} · score ${report.score} · light ${report.modes.light.score}% · dark ${report.modes.dark.score}%`,
  );
  lines.push(
    `Issues: ${report.counts.error} error(s), ${report.counts.warning} warning(s), ${report.counts.info} info`,
  );

  if (report.issues.length === 0) {
    lines.push("No issues found.");
    return lines.join("\n");
  }

  lines.push("");
  for (const issue of report.issues.slice(0, limit)) {
    const location = [issue.mode, issue.role].filter(Boolean).join(" · ");
    lines.push(
      `[${issue.severity.toUpperCase()}] ${issue.code}${location ? ` (${location})` : ""}: ${issue.message}`,
    );
  }
  if (report.issues.length > limit) {
    lines.push(`…and ${report.issues.length - limit} more.`);
  }
  return lines.join("\n");
}
