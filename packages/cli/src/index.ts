#!/usr/bin/env node
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { auditTheme, formatAuditReport } from "@theme-helper/audit";
import {
  EXPORT_FORMATS,
  exportTheme,
  type ExportFormat,
} from "@theme-helper/exporters";
import { solveTheme } from "@theme-helper/role-solver";
import {
  CANVAS_PRESETS,
  DARK_STRATEGIES,
  PERSONALITIES,
  parseTheme,
  type CanvasPreset,
  type DarkStrategy,
  type Personality,
  type ThemeConfigInput,
  type ThemeIR,
} from "@theme-helper/theme-ir";
import { numberOption, parseCliArgs } from "./args.js";

const HELP = `theme-helper — accessible color themes from one seed

Usage:
  theme-helper generate [options]
  theme-helper audit <theme.json|glob> [--json]
  theme-helper export <theme.json|glob> [--format css,tailwind] [--out dir]

Options:
  --seed <hex>              Brand color (default #5b6cff)
  --personality <name>      ${PERSONALITIES.join(", ")}
  --contrast <0-100>        Contrast intensity (default 70)
  --dark-strategy <name>    ${DARK_STRATEGIES.join(", ")}
  --radius <px>             Base radius (default 8)
  --canvas <name>           ${CANVAS_PRESETS.join(", ")} (default auto)
  --neutral-tint <0-1>      Canvas strength (default 0.35)
  --hue-shift <deg>         Accent hue rotation (default 0)
  --name <name>             Theme name
  --format <id>             ${EXPORT_FORMATS.join(", ")} | all | comma list
  --out <dir>               Write files instead of stdout
  --json                    Print machine-readable JSON
  --quiet                   Suppress the human summary
  -h, --help                Show this help
  -v, --version             Show the version
`;

function fail(message: string): never {
  process.stderr.write(`error: ${message}\n`);
  process.exit(1);
}

function configFromValues(values: ReturnType<typeof parseCliArgs>["values"]): ThemeConfigInput {
  const personality = values.personality as Personality | undefined;
  if (personality && !PERSONALITIES.includes(personality)) {
    fail(`unknown personality "${personality}"`);
  }
  const darkStrategy = values["dark-strategy"] as DarkStrategy | undefined;
  if (darkStrategy && !DARK_STRATEGIES.includes(darkStrategy)) {
    fail(`unknown dark strategy "${darkStrategy}"`);
  }
  const canvas = values.canvas as CanvasPreset | undefined;
  if (canvas && !CANVAS_PRESETS.includes(canvas)) {
    fail(`unknown canvas "${canvas}"`);
  }

  return {
    seed: values.seed ?? "#5b6cff",
    personality,
    contrast: numberOption(values.contrast, "contrast"),
    darkStrategy,
    radius: numberOption(values.radius, "radius"),
    canvas,
    neutralTint: numberOption(values["neutral-tint"], "neutral-tint"),
    accentHueShift: numberOption(values["hue-shift"], "hue-shift"),
  };
}

function parseFormats(values: ReturnType<typeof parseCliArgs>["values"]): ExportFormat[] {
  const requested = (values.format ?? ["css"]).flatMap((value) => value.split(",")).map((value) => value.trim()).filter(Boolean);
  if (requested.length === 0) return ["css"];
  if (requested.includes("all")) return [...EXPORT_FORMATS];

  const formats: ExportFormat[] = [];
  for (const value of requested) {
    if (!(EXPORT_FORMATS as readonly string[]).includes(value)) {
      fail(`unknown format "${value}". Use one of: ${EXPORT_FORMATS.join(", ")}, all`);
    }
    if (!formats.includes(value as ExportFormat)) formats.push(value as ExportFormat);
  }
  return formats;
}

async function expandThemePath(pattern: string): Promise<string> {
  if (!/[*?]/.test(pattern)) return pattern;

  const directory = dirname(pattern) || ".";
  const glob = basename(pattern);
  const expression = new RegExp(
    `^${glob.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".")}$`,
  );
  let entries: string[];
  try {
    entries = await readdir(directory);
  } catch {
    fail(`could not read directory "${directory}"`);
  }
  const matches = entries.filter((entry) => expression.test(entry)).sort();
  if (matches.length === 0) fail(`no theme files match "${pattern}"`);
  if (matches.length > 1) {
    fail(`"${pattern}" matches multiple theme files; pass one of:\n${matches.map((entry) => `  ${join(directory, entry)}`).join("\n")}`);
  }
  return join(directory, matches[0] as string);
}

async function readTheme(pattern: string): Promise<ThemeIR> {
  const path = await expandThemePath(pattern);
  let raw: string;
  try {
    raw = await readFile(path, "utf8");
  } catch {
    fail(`could not read "${path}"`);
  }
  try {
    return parseTheme(JSON.parse(raw));
  } catch (error) {
    fail(`invalid theme file "${path}": ${(error as Error).message}`);
  }
}

function summaryLines(theme: ThemeIR, score: number, files: readonly string[]): string {
  return [
    `${theme.meta.name} (${theme.meta.id})`,
    `seed ${theme.config.seed} · ${theme.config.personality} · ${theme.config.canvas} canvas · contrast ${theme.config.contrast} · ${theme.config.darkStrategy}`,
    `score ${score}/100`,
    files.length > 0 ? `wrote:\n${files.map((file) => `  ${file}`).join("\n")}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

async function commandGenerate(values: ReturnType<typeof parseCliArgs>["values"]): Promise<void> {
  const result = solveTheme(configFromValues(values), { name: values.name });
  const formats = parseFormats(values);

  if (values.out) {
    await mkdir(values.out, { recursive: true });
    const files: string[] = [];
    const themePath = join(values.out, `${result.theme.meta.id}.theme.json`);
    await writeFile(themePath, `${JSON.stringify(result.theme, null, 2)}\n`, "utf8");
    files.push(themePath);

    for (const format of formats) {
      if (format === "json") continue;
      const exported = exportTheme(result.theme, format);
      const filePath = join(values.out, exported.filename);
      await writeFile(filePath, exported.content, "utf8");
      files.push(filePath);
    }

    if (values.json) {
      process.stdout.write(`${JSON.stringify({ theme: result.theme, diagnostics: result.diagnostics, files }, null, 2)}\n`);
    } else if (!values.quiet) {
      process.stdout.write(`${summaryLines(result.theme, result.score, files)}\n`);
      if (result.diagnostics.length > 0) {
        process.stdout.write(`\n${result.diagnostics.length} contrast issue(s) remain; run "theme-helper audit" for details.\n`);
      }
    }
    return;
  }

  if (values.json || formats.includes("json")) {
    process.stdout.write(`${JSON.stringify(result.theme, null, 2)}\n`);
    return;
  }

  const exported = exportTheme(result.theme, formats[0] ?? "css");
  process.stdout.write(exported.content);
  if (!values.quiet) {
    process.stderr.write(`\n${summaryLines(result.theme, result.score, [])}\n`);
  }
}

async function commandAudit(
  positionals: readonly string[],
  values: ReturnType<typeof parseCliArgs>["values"],
): Promise<void> {
  const file = positionals[0];
  if (!file && !values.seed) {
    fail("audit needs a theme file or --seed");
  }

  const theme = file ? await readTheme(file) : solveTheme(configFromValues(values)).theme;
  const report = auditTheme(theme);

  if (values.json) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  } else {
    process.stdout.write(`${formatAuditReport(report)}\n`);
  }

  if (!report.passed) process.exitCode = 1;
}

async function commandExport(
  positionals: readonly string[],
  values: ReturnType<typeof parseCliArgs>["values"],
): Promise<void> {
  const file = positionals[0];
  if (!file) fail("export needs a theme JSON file");
  const theme = await readTheme(file);
  const formats = parseFormats(values);

  const out = values.out;
  if (!out) {
    const results = formats.map((format) => exportTheme(theme, format));
    for (const result of results) {
      process.stdout.write(`\n/* ${result.filename} */\n${result.content}\n`);
    }
    return;
  }

  await mkdir(out, { recursive: true });
  const files: string[] = [];
  for (const format of formats) {
    const exported = exportTheme(theme, format);
    const filePath = join(out, exported.filename);
    await writeFile(filePath, exported.content, "utf8");
    files.push(filePath);
  }
  if (!values.quiet) {
    process.stdout.write(`wrote:\n${files.map((path) => `  ${path}`).join("\n")}\n`);
  }
}

async function main(): Promise<void> {
  let parsed;
  try {
    parsed = parseCliArgs(process.argv.slice(2));
  } catch (error) {
    fail((error as Error).message);
  }

  const { command, positionals, values } = parsed;
  if (values.help || command === "help") {
    process.stdout.write(HELP);
    return;
  }
  if (values.version) {
    process.stdout.write("theme-helper 0.1.0\n");
    return;
  }

  switch (command) {
    case "generate":
    case undefined:
      await commandGenerate(values);
      return;
    case "audit":
      await commandAudit(positionals, values);
      return;
    case "export":
      await commandExport(positionals, values);
      return;
    default:
      fail(`unknown command "${command}". Run theme-helper --help.`);
  }
}

void main().catch((error: unknown) => {
  process.stderr.write(`error: ${(error as Error).message}\n`);
  process.exitCode = 1;
});
