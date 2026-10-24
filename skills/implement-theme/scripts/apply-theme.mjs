#!/usr/bin/env node
import { readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const SKILL_DIR = resolve(SCRIPT_DIR, "..");
const DEFAULT_THEME = resolve(SKILL_DIR, "assets/default.theme.json");

const STRING_FLAGS = new Set(["theme", "target", "prefix", "marker", "mode"]);
const BOOLEAN_FLAGS = new Set(["palettes", "radius", "stdout", "dry-run", "help"]);
const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

function usage() {
  return `Usage:
  node scripts/apply-theme.mjs --target <css-file> [options]

Options:
  --theme <file>       Theme IR JSON (default: assets/default.theme.json)
  --target <file>      CSS file to update (required unless --stdout)
  --prefix <name>      CSS variable prefix (default: th)
  --marker <name>      Marker comment name (default: theme-helper)
  --mode <mode>        both, light, or dark (default: both)
  --palettes           Include the 12-step palette variables
  --radius             Include the base radius variable
  --stdout             Print the block instead of editing a file
  --dry-run            Show what would be written without editing
  -h, --help           Show this help

The script writes a marked block and replaces it on later runs.`;
}

function parseArgs(argv) {
  const options = {
    theme: DEFAULT_THEME,
    target: undefined,
    prefix: "th",
    marker: "theme-helper",
    mode: "both",
    palettes: false,
    radius: false,
    stdout: false,
    dryRun: false,
    help: false,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (!arg.startsWith("--")) {
      throw new Error(`Unexpected argument "${arg}".`);
    }
    const [rawName, inlineValue] = arg.slice(2).split("=", 2);
    const name = rawName;
    if (BOOLEAN_FLAGS.has(name)) {
      if (inlineValue !== undefined && inlineValue !== "true" && inlineValue !== "false") {
        throw new Error(`--${name} does not take a value.`);
      }
      const value = inlineValue === undefined ? true : inlineValue === "true";
      if (name === "dry-run") options.dryRun = value;
      else if (name === "help") options.help = value;
      else options[name] = value;
      continue;
    }
    if (!STRING_FLAGS.has(name)) {
      throw new Error(`Unknown option "--${name}".`);
    }
    const value = inlineValue ?? argv[++index];
    if (!value || value.startsWith("--")) {
      throw new Error(`--${name} needs a value.`);
    }
    options[name] = value;
  }

  if (!["both", "light", "dark"].includes(options.mode)) {
    throw new Error(`--mode must be both, light, or dark, received "${options.mode}".`);
  }
  return options;
}

function cleanPrefix(prefix) {
  return prefix.replace(/[^a-zA-Z0-9-_]/g, "").replace(/^-+/, "");
}

function variableName(prefix, name) {
  return prefix ? `--${prefix}-${name}` : `--${name}`;
}

function assertTheme(theme, referenceTheme) {
  if (!theme || typeof theme !== "object") {
    throw new Error("Theme file must contain a JSON object.");
  }
  if (!theme.modes || typeof theme.modes !== "object") {
    throw new Error("Theme is missing a modes object.");
  }
  if (!theme.palettes || typeof theme.palettes !== "object") {
    throw new Error("Theme is missing a palettes object.");
  }

  const expectedRoles = Object.keys(referenceTheme.modes.light).sort();
  const expectedPalettes = Object.keys(referenceTheme.palettes).sort();

  for (const mode of ["light", "dark"]) {
    const roles = theme.modes[mode];
    if (!roles || typeof roles !== "object") {
      throw new Error(`Theme is missing ${mode} mode roles.`);
    }
    const actualRoles = Object.keys(roles).sort();
    if (JSON.stringify(actualRoles) !== JSON.stringify(expectedRoles)) {
      throw new Error(`Theme ${mode} mode must contain the complete semantic role set.`);
    }
    for (const [role, value] of Object.entries(roles)) {
      if (typeof value !== "string" || !HEX_COLOR.test(value)) {
        throw new Error(`Role "${role}" in ${mode} mode must be a 6-digit hex color.`);
      }
    }
  }

  const actualPalettes = Object.keys(theme.palettes).sort();
  if (JSON.stringify(actualPalettes) !== JSON.stringify(expectedPalettes)) {
    throw new Error("Theme must contain the complete palette set.");
  }
  for (const [name, ramp] of Object.entries(theme.palettes)) {
    if (!ramp || typeof ramp !== "object" || !HEX_COLOR.test(ramp.baseHex)) {
      throw new Error(`Palette "${name}" is missing a valid baseHex color.`);
    }
    for (const mode of ["light", "dark"]) {
      const steps = ramp[mode];
      if (!Array.isArray(steps) || steps.length !== 12 || steps.some((value) => typeof value !== "string" || !HEX_COLOR.test(value))) {
        throw new Error(`Palette "${name}" must contain twelve 6-digit hex colors for ${mode} mode.`);
      }
    }
  }
}

function roleEntries(theme, mode, prefix) {
  return Object.entries(theme.modes[mode]).map(([role, value]) => {
    if (typeof value !== "string") {
      throw new Error(`Role "${role}" in ${mode} mode must be a CSS color string.`);
    }
    return [variableName(prefix, role), value];
  });
}

function paletteEntries(theme, mode, prefix) {
  const palettes = theme.palettes;
  if (!palettes || typeof palettes !== "object") return [];
  const entries = [];
  for (const [name, ramp] of Object.entries(palettes)) {
    const steps = mode === "light" ? ramp?.light : ramp?.dark;
    if (!Array.isArray(steps) || steps.length !== 12) {
      throw new Error(`Palette "${name}" must contain 12 ${mode} steps.`);
    }
    steps.forEach((value, index) => {
      entries.push([variableName(prefix, `${name}-${index + 1}`), value]);
    });
  }
  return entries;
}

function block(selector, entries, eol) {
  if (entries.length === 0) return "";
  const lines = entries.map(([name, value]) => `  ${name}: ${value};`);
  return [`${selector} {`, ...lines, "}"].join(eol);
}

function buildBlock(theme, options) {
  const prefix = cleanPrefix(options.prefix);
  const eol = "\n";
  const parts = [];
  const useLight = options.mode !== "dark";
  const useDark = options.mode !== "light";

  if (useLight) {
    const entries = [];
    if (options.palettes) entries.push(...paletteEntries(theme, "light", prefix));
    if (options.radius) {
      const radius = theme.config?.radius;
      entries.push([variableName(prefix, "radius"), `${Number.isFinite(radius) ? radius : 8}px`]);
    }
    entries.push(["color-scheme", "light"]);
    entries.push(...roleEntries(theme, "light", prefix));
    parts.push(block(":root", entries, eol));
  }

  if (useLight && useDark) parts.push("");

  if (useDark) {
    const entries = [];
    if (options.palettes) entries.push(...paletteEntries(theme, "dark", prefix));
    entries.push(["color-scheme", "dark"]);
    entries.push(...roleEntries(theme, "dark", prefix));
    parts.push(block('.dark,\n[data-theme="dark"]', entries, eol));
  }

  return parts.join(eol);
}

function markedBlock(content, options) {
  const marker = options.marker.replace(/\*\//g, "").replace(/\s+/g, " ").trim() || "theme-helper";
  const start = `/* ${marker}:start */`;
  const end = `/* ${marker}:end */`;
  const body = buildBlock(options.theme, options);
  return { start, end, value: `${start}\n${body}\n${end}` };
}

function spliceBlock(existing, insertion) {
  const startIndex = existing.indexOf(insertion.start);
  if (startIndex === -1) {
    const separator = existing.length === 0 || existing.endsWith("\n") ? "" : "\n\n";
    return { content: `${existing}${separator}${insertion.value}\n`, replaced: false };
  }
  const endIndex = existing.indexOf(insertion.end, startIndex);
  if (endIndex === -1) {
    throw new Error(`Found "${insertion.start}" without a matching "${insertion.end}".`);
  }
  const after = endIndex + insertion.end.length;
  return { content: existing.slice(0, startIndex) + insertion.value + existing.slice(after), replaced: true };
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    process.stdout.write(`${usage()}\n`);
    return;
  }
  if (!options.stdout && !options.target) {
    throw new Error("--target is required unless --stdout is used.");
  }

  const themePath = resolve(process.cwd(), options.theme);
  const raw = await readFile(themePath, "utf8");
  let theme;
  try {
    theme = JSON.parse(raw);
  } catch (error) {
    throw new Error(`Could not parse ${themePath}: ${error.message}`);
  }
  let referenceTheme;
  try {
    referenceTheme = JSON.parse(await readFile(DEFAULT_THEME, "utf8"));
  } catch (error) {
    throw new Error(`Could not read the bundled default theme: ${error.message}`);
  }
  assertTheme(theme, referenceTheme);
  options.theme = theme;

  const insertion = markedBlock("", options);

  if (options.stdout || !options.target) {
    process.stdout.write(`${insertion.value}\n`);
    return;
  }

  const targetPath = resolve(process.cwd(), options.target);
  let existing = "";
  try {
    existing = await readFile(targetPath, "utf8");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }

  const next = spliceBlock(existing, insertion);
  if (options.dryRun) {
    process.stdout.write(`${next.content}\n`);
    process.stderr.write(`Dry run: would ${next.replaced ? "replace" : "append"} the theme block in ${targetPath}.\n`);
    return;
  }

  await writeFile(targetPath, next.content, "utf8");
  process.stderr.write(
    `${next.replaced ? "Updated" : "Created"} ${targetPath} (${Object.keys(theme.modes.light).length} roles, ${options.mode} mode).\n`,
  );
}

main().catch((error) => {
  process.stderr.write(`error: ${error.message}\n`);
  process.exit(1);
});
