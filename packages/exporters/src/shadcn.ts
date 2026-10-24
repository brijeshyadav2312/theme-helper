import type { Mode, RoleMap, ThemeIR } from "@theme-helper/theme-ir";
import { block, header, type ExportResult } from "./shared.js";

function radiusScale(radius: number): Array<[string, string]> {
  return [
    ["--radius", `${radius}px`],
    ["--radius-sm", `${Math.max(0, radius - 4)}px`],
    ["--radius-md", `${Math.max(0, radius - 2)}px`],
    ["--radius-lg", `${radius}px`],
    ["--radius-xl", `${radius + 4}px`],
  ];
}

function shadcnRoles(roles: RoleMap): Array<[string, string]> {
  return [
    ["--background", roles.background],
    ["--foreground", roles.text],
    ["--card", roles["surface-raised"]],
    ["--card-foreground", roles.text],
    ["--popover", roles["surface-overlay"]],
    ["--popover-foreground", roles.text],
    ["--primary", roles.accent],
    ["--primary-foreground", roles["accent-contrast"]],
    ["--secondary", roles.solid],
    ["--secondary-foreground", roles["solid-text"]],
    ["--muted", roles["surface-sunken"]],
    ["--muted-foreground", roles["text-muted"]],
    ["--accent", roles["accent-subtle"]],
    ["--accent-foreground", roles["accent-text"]],
    ["--destructive", roles.danger],
    ["--destructive-foreground", roles["danger-contrast"]],
    ["--border", roles.border],
    ["--input", roles["input-border"]],
    ["--ring", roles["focus-ring"]],
    ["--chart-1", roles["chart-1"]],
    ["--chart-2", roles["chart-2"]],
    ["--chart-3", roles["chart-3"]],
    ["--chart-4", roles["chart-4"]],
    ["--chart-5", roles["chart-5"]],
    ["--chart-6", roles["chart-6"]],
    ["--chart-7", roles["chart-7"]],
    ["--chart-8", roles["chart-8"]],
    ["--sidebar", roles["surface"]],
    ["--sidebar-foreground", roles.text],
    ["--sidebar-primary", roles.accent],
    ["--sidebar-primary-foreground", roles["accent-contrast"]],
    ["--sidebar-accent", roles["accent-subtle"]],
    ["--sidebar-accent-foreground", roles["accent-text"]],
    ["--sidebar-border", roles.border],
    ["--sidebar-ring", roles["focus-ring"]],
  ];
}

function modeTokens(theme: ThemeIR, mode: Mode): Array<[string, string]> {
  return [...shadcnRoles(theme.modes[mode]), ...radiusScale(theme.config.radius)];
}

const THEME_KEYS = [
  "background",
  "foreground",
  "card",
  "card-foreground",
  "popover",
  "popover-foreground",
  "primary",
  "primary-foreground",
  "secondary",
  "secondary-foreground",
  "muted",
  "muted-foreground",
  "accent",
  "accent-foreground",
  "destructive",
  "destructive-foreground",
  "border",
  "input",
  "ring",
  "chart-1",
  "chart-2",
  "chart-3",
  "chart-4",
  "chart-5",
  "chart-6",
  "chart-7",
  "chart-8",
  "sidebar",
  "sidebar-foreground",
  "sidebar-primary",
  "sidebar-primary-foreground",
  "sidebar-accent",
  "sidebar-accent-foreground",
  "sidebar-border",
  "sidebar-ring",
] as const;

export function exportShadcn(theme: ThemeIR): ExportResult {
  const themeBlock = [
    ...THEME_KEYS.map((key) => `  --color-${key}: var(--${key});`),
    "  --radius-sm: calc(var(--radius) - 4px);",
    "  --radius-md: calc(var(--radius) - 2px);",
    "  --radius-lg: var(--radius);",
    "  --radius-xl: calc(var(--radius) + 4px);",
  ].join("\n");

  const parts = [
    header(theme),
    '@import "tailwindcss";',
    "",
    '@custom-variant dark (&:where(.dark, .dark *, [data-theme="dark"], [data-theme="dark"] *));',
    "",
    block(":root", [["color-scheme", "light"], ...modeTokens(theme, "light")]),
    "",
    block('.dark,\n[data-theme="dark"]', [["color-scheme", "dark"], ...modeTokens(theme, "dark")]),
    "",
    "@theme inline {",
    themeBlock,
    "}",
    "",
    "@layer base {",
    "  * {",
    "    @apply border-border outline-ring/50;",
    "  }",
    "  body {",
    "    @apply bg-background text-foreground;",
    "  }",
    "}",
    "",
  ];

  return {
    format: "shadcn",
    filename: `shadcn-${theme.meta.id}.css`,
    language: "css",
    content: parts.join("\n"),
  };
}
