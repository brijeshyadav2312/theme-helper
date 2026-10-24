import type { ThemeIR } from "@theme-helper/theme-ir";
import {
  block,
  radiusVarName,
  header,
  paletteVariables,
  roleVariables,
  type ExportOptions,
  type ExportResult,
} from "./shared.js";

export function cssVariables(
  theme: ThemeIR,
  prefix = "th",
  includePalettes = true,
): { light: Array<[string, string]>; dark: Array<[string, string]> } {
  const base: Array<[string, string]> = [
    [radiusVarName(prefix), `${theme.config.radius}px`],
  ];
  if (includePalettes) {
    base.push(...paletteVariables(theme, "light", prefix));
  }
  const darkPalettes = includePalettes ? paletteVariables(theme, "dark", prefix) : [];
  return {
    light: [...base, ...roleVariables(theme.modes.light, prefix)],
    dark: [...darkPalettes, ...roleVariables(theme.modes.dark, prefix)],
  };
}

export function exportCss(
  theme: ThemeIR,
  options: ExportOptions = {},
): ExportResult {
  const prefix = options.prefix ?? "th";
  const includePalettes = options.includePalettes ?? true;
  const vars = cssVariables(theme, prefix, includePalettes);

  const parts: string[] = [header(theme)];
  parts.push(block(":root", [["color-scheme", "light"], ...vars.light]));
  parts.push("");
  parts.push(
    block(
      '.dark,\n[data-theme="dark"]',
      [["color-scheme", "dark"], ...vars.dark],
    ),
  );

  if (options.includeSystemFallback) {
    parts.push("");
    parts.push("@media (prefers-color-scheme: dark) {");
    parts.push(
      block(
        ':root:not([data-theme="light"])',
        [["color-scheme", "dark"], ...vars.dark],
        "  ",
      ),
    );
    parts.push("}");
  }

  parts.push("");

  return {
    format: "css",
    filename: `${theme.meta.id}.css`,
    language: "css",
    content: parts.join("\n"),
  };
}
