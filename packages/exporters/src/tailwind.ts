import type { ThemeIR } from "@theme-helper/theme-ir";
import { cssVariables } from "./css.js";
import {
  block,
  cssVarName,
  header,
  radiusVarName,
  type ExportOptions,
  type ExportResult,
} from "./shared.js";

export function exportTailwind(
  theme: ThemeIR,
  options: ExportOptions = {},
): ExportResult {
  const prefix = options.prefix ?? "th";
  const vars = cssVariables(theme, prefix, options.includePalettes ?? true);
  const roles = Object.keys(theme.modes.light);
  const radius = radiusVarName(prefix);

  const themeEntries: Array<[string, string]> = [
    ...roles.map((role): [string, string] => [
      `--color-${role}`,
      `var(${cssVarName(prefix, role)})`,
    ]),
    ["--radius-theme", `var(${radius})`],
    ["--radius-theme-sm", `calc(var(${radius}) - 4px)`],
    ["--radius-theme-md", `calc(var(${radius}) - 2px)`],
    ["--radius-theme-lg", `var(${radius})`],
    ["--radius-theme-xl", `calc(var(${radius}) + 4px)`],
  ];

  const parts = [
    header(theme),
    '@import "tailwindcss";',
    "",
    '@custom-variant dark (&:where(.dark, .dark *));',
    "",
    block(":root", [["color-scheme", "light"], ...vars.light]),
    "",
    block(".dark,\n[data-theme=\"dark\"]", [["color-scheme", "dark"], ...vars.dark]),
    "",
    "@theme inline {",
    themeEntries.map(([name, value]) => `  ${name}: ${value};`).join("\n"),
    "}",
    "",
  ];

  if (options.includeSystemFallback) {
    parts.push("@media (prefers-color-scheme: dark) {");
    parts.push(
      block(
        ':root:not([data-theme="light"])',
        [["color-scheme", "dark"], ...vars.dark],
        "  ",
      ),
    );
    parts.push("}");
    parts.push("");
  }

  return {
    format: "tailwind",
    filename: `${theme.meta.id}.tailwind.css`,
    language: "css",
    content: parts.join("\n"),
  };
}
