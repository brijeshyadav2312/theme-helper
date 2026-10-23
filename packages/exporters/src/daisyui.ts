import type { Mode, RoleMap, ThemeIR } from "@theme-helper/theme-ir";
import { header, slug, type ExportResult } from "./shared.js";

function daisyTokens(roles: RoleMap, radius: number, mode: Mode): string[] {
  void mode;
  return [
    `  --color-base-100: ${roles.background};`,
    `  --color-base-200: ${roles["surface-sunken"]};`,
    `  --color-base-300: ${roles.border};`,
    `  --color-base-content: ${roles.text};`,
    `  --color-primary: ${roles.accent};`,
    `  --color-primary-content: ${roles["accent-contrast"]};`,
    `  --color-secondary: ${roles.solid};`,
    `  --color-secondary-content: ${roles["solid-text"]};`,
    `  --color-accent: ${roles["accent-text"]};`,
    `  --color-accent-content: ${roles.background};`,
    `  --color-neutral: ${roles["surface-inverse"]};`,
    `  --color-neutral-content: ${roles["text-inverse"]};`,
    `  --color-info: ${roles.info};`,
    `  --color-info-content: ${roles["info-contrast"]};`,
    `  --color-success: ${roles.success};`,
    `  --color-success-content: ${roles["success-contrast"]};`,
    `  --color-warning: ${roles.warning};`,
    `  --color-warning-content: ${roles["warning-contrast"]};`,
    `  --color-error: ${roles.danger};`,
    `  --color-error-content: ${roles["danger-contrast"]};`,
    `  --radius-selector: ${Math.max(2, radius - 4)}px;`,
    `  --radius-field: ${radius}px;`,
    `  --radius-box: ${radius + 4}px;`,
    "  --size-selector: 0.25rem;",
    "  --size-field: 0.25rem;",
    "  --border: 1px;",
    "  --depth: 0;",
    "  --noise: 0;",
  ];
}

function pluginBlock(theme: ThemeIR, mode: Mode): string {
  const roles = theme.modes[mode];
  const name = `${slug(theme.meta.name) || "theme"}-${mode}`;
  const flags =
    mode === "light" ? ["  default: true;", "  prefersdark: false;"] : ["  default: false;", "  prefersdark: true;"];
  return [
    '@plugin "daisyui/theme" {',
    `  name: "${name}";`,
    ...flags,
    `  color-scheme: ${mode};`,
    ...daisyTokens(roles, theme.config.radius, mode),
    "}",
  ].join("\n");
}

export function exportDaisyUI(theme: ThemeIR): ExportResult {
  return {
    format: "daisyui",
    filename: `${theme.meta.id}.daisyui.css`,
    language: "css",
    content: [
      header(theme),
      '@import "tailwindcss";',
      '@plugin "daisyui" {',
      "  themes: false;",
      "}",
      "",
      pluginBlock(theme, "light"),
      "",
      pluginBlock(theme, "dark"),
      "",
    ].join("\n"),
  };
}
