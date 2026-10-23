#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const SKILL_DIR = resolve(SCRIPT_DIR, "..");
const DEFAULT_THEME = resolve(SKILL_DIR, "assets/default.theme.json");

const STATUSES = ["success", "warning", "danger", "info"];
const NEUTRAL = [
  "background",
  "surface",
  "surface-raised",
  "surface-overlay",
  "surface-sunken",
  "surface-selected",
];
const QUICK_SURFACES = ["background", "surface", "surface-raised", "surface-overlay"];

function usage() {
  return `Usage:
  node scripts/audit-theme.mjs [options]

Options:
  --theme <file>      Theme IR JSON (default: assets/default.theme.json)
  --json              Print a machine-readable report
  --verbose           List passing pairs as well as failures
  --min-text <n>      Body text floor (default: 4.5)
  --min-large <n>     Large text floor (default: 3)
  --min-ui <n>        UI and non-text floor (default: 3)
  -h, --help          Show this help

Exits 1 when any checked pair falls below its WCAG 2.2 AA floor.`;
}

function parseArgs(argv) {
  const options = {
    theme: DEFAULT_THEME,
    json: false,
    verbose: false,
    minText: 4.5,
    minLarge: 3,
    minUi: 3,
    help: false,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (!arg.startsWith("--")) throw new Error(`Unexpected argument "${arg}".`);
    const eq = arg.indexOf("=");
    const name = eq === -1 ? arg.slice(2) : arg.slice(2, eq);
    const inline = eq === -1 ? undefined : arg.slice(eq + 1);
    if (name === "json" || name === "verbose" || name === "help") {
      options[name] = true;
      continue;
    }
    if (!["theme", "min-text", "min-large", "min-ui"].includes(name)) {
      throw new Error(`Unknown option "--${name}".`);
    }
    const value = inline ?? argv[++index];
    if (!value || value.startsWith("--")) throw new Error(`--${name} needs a value.`);
    if (name === "theme") options.theme = value;
    else if (name === "min-text") options.minText = Number(value);
    else if (name === "min-large") options.minLarge = Number(value);
    else if (name === "min-ui") options.minUi = Number(value);
  }
  for (const key of ["minText", "minLarge", "minUi"]) {
    if (!Number.isFinite(options[key]) || options[key] < 1 || options[key] > 21) {
      throw new Error(`Invalid ${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)} floor.`);
    }
  }
  return options;
}

function parseHex(value, role, mode) {
  if (typeof value !== "string") {
    throw new Error(`Role "${role}" in ${mode} mode is not a color string.`);
  }
  let hex = value.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(hex)) {
    hex = hex.split("").map((char) => char + char).join("");
  }
  if (!/^[0-9a-fA-F]{6}$/.test(hex)) {
    throw new Error(`Role "${role}" in ${mode} mode is not a 3- or 6-digit hex color: "${value}".`);
  }
  return {
    r: Number.parseInt(hex.slice(0, 2), 16),
    g: Number.parseInt(hex.slice(2, 4), 16),
    b: Number.parseInt(hex.slice(4, 6), 16),
  };
}

function channel(value) {
  const srgb = value / 255;
  return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

function luminance(hex, role, mode) {
  const { r, g, b } = parseHex(hex, role, mode);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function ratio(fg, fgRole, bg, bgRole, mode) {
  const a = luminance(fg, fgRole, mode);
  const b = luminance(bg, bgRole, mode);
  const [lighter, darker] = a >= b ? [a, b] : [b, a];
  return (lighter + 0.05) / (darker + 0.05);
}

function pairSpecs() {
  const specs = [];
  const add = (fg, bg, category) => {
    const backgrounds = Array.isArray(bg) ? bg : [bg];
    for (const background of backgrounds) {
      specs.push({ fg, bg: background, category });
    }
  };

  for (const [fg, surfaces] of [
    ["text", NEUTRAL],
    ["text-muted", NEUTRAL],
    ["text-link", NEUTRAL],
    ["text-link-hover", NEUTRAL],
    ["accent-text", NEUTRAL],
  ]) {
    add(fg, surfaces, "text");
  }
  add("text-subtle", QUICK_SURFACES, "large");
  add("text-inverse", "surface-inverse", "text");
  add("accent-contrast", ["accent", "accent-hover", "accent-active"], "text");
  add("solid-text", ["solid", "solid-hover", "solid-active"], "text");

  add("input-text", "input-bg", "text");
  add("input-placeholder", "input-bg", "large");
  add("input-border", ["input-bg", "background", "surface"], "ui");
  add("input-border-hover", "input-bg", "ui");
  add("input-border-focus", ["input-bg", "background"], "ui");

  for (const fg of ["border", "border-strong", "border-focus", "focus-ring", "accent-border"]) {
    add(fg, ["background", "surface", "surface-raised"], "ui");
  }
  add("solid-border", ["background", "surface"], "ui");

  add("tooltip-text", "tooltip-bg", "text");
  add("code-text", "code-bg", "text");
  add("selection-text", "selection-bg", "text");
  add("switch-thumb", ["switch-track", "switch-track-checked"], "ui");
  add("scrollbar-thumb", "scrollbar-track", "ui");

  for (const status of STATUSES) {
    add(`${status}-contrast`, [status, `${status}-hover`], "text");
    add(`${status}-text`, [...NEUTRAL, `${status}-subtle`], "text");
  }

  for (let index = 1; index <= 8; index += 1) {
    add(`chart-${index}`, ["background", "surface"], "ui");
  }

  return specs;
}

const SPECS = pairSpecs();

function floorFor(category, options) {
  if (category === "text") return options.minText;
  if (category === "large") return options.minLarge;
  return options.minUi;
}

function round(value) {
  return Math.round(value * 100) / 100;
}

function audit(theme, options) {
  const report = {
    themeId: theme.meta?.id ?? "unknown",
    themeName: theme.meta?.name ?? "Unknown theme",
    passed: true,
    score: 0,
    modes: {},
    counts: { pass: 0, fail: 0, total: 0 },
  };

  for (const mode of ["light", "dark"]) {
    const roles = theme.modes?.[mode];
    if (!roles || typeof roles !== "object") {
      throw new Error(`Theme is missing ${mode} mode roles.`);
    }
    const results = [];
    for (const spec of SPECS) {
      const fg = roles[spec.fg];
      const bg = roles[spec.bg];
      if (fg === undefined || bg === undefined) {
        throw new Error(`Theme is missing role "${fg === undefined ? spec.fg : spec.bg}" in ${mode} mode.`);
      }
      const value = ratio(fg, spec.fg, bg, spec.bg, mode);
      const min = floorFor(spec.category, options);
      const pass = value + 1e-9 >= min;
      results.push({
        fg: spec.fg,
        bg: spec.bg,
        category: spec.category,
        ratio: round(value),
        min,
        pass,
      });
    }
    const passed = results.filter((result) => result.pass).length;
    const issues = results.filter((result) => !result.pass);
    report.modes[mode] = {
      passed,
      total: results.length,
      score: round((passed / results.length) * 100),
      issues,
      results,
    };
    report.counts.pass += passed;
    report.counts.fail += issues.length;
    report.counts.total += results.length;
    if (issues.length > 0) report.passed = false;
  }

  report.score = round((report.counts.pass / report.counts.total) * 100);
  return report;
}

function formatReport(report, options) {
  const lines = [`${report.themeName} (${report.themeId})`];
  for (const mode of ["light", "dark"]) {
    const summary = report.modes[mode];
    lines.push(`${mode}: ${summary.score}% (${summary.passed}/${summary.total} pairs)`);
    const shown = options.verbose ? summary.results : summary.issues;
    for (const result of shown) {
      const status = result.pass ? "pass" : "FAIL";
      lines.push(
        `  ${status} ${result.ratio.toFixed(2)}:1 (min ${result.min.toFixed(1)}) ${result.fg} on ${result.bg}`,
      );
    }
  }
  lines.push("");
  lines.push(report.passed ? "PASS" : `FAIL: ${report.counts.fail} pair(s) below the WCAG floor.`);
  return lines.join("\n");
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    process.stdout.write(`${usage()}\n`);
    return;
  }
  const themePath = resolve(process.cwd(), options.theme);
  let theme;
  try {
    theme = JSON.parse(await readFile(themePath, "utf8"));
  } catch (error) {
    throw new Error(`Could not read ${themePath}: ${error.message}`);
  }
  if (!theme || typeof theme !== "object") throw new Error("Theme file must contain a JSON object.");
  const report = audit(theme, options);
  if (options.json) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  } else {
    process.stdout.write(`${formatReport(report, options)}\n`);
  }
  if (!report.passed) process.exitCode = 1;
}

main().catch((error) => {
  process.stderr.write(`error: ${error.message}\n`);
  process.exit(1);
});
