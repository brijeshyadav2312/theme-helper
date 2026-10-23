import type { Mode, RoleMap, ThemeIR } from "@theme-helper/theme-ir";
import { hexToRgb255 } from "@theme-helper/color-engine";
import { header, type ExportResult } from "./shared.js";

function triplet(hex: string): string {
  const { r, g, b } = hexToRgb255(hex);
  return `${r}, ${g}, ${b}`;
}

function bootstrapTokens(roles: RoleMap, mode: Mode): string[] {
  return [
    `  color-scheme: ${mode};`,
    `  --bs-body-bg: ${roles.background};`,
    `  --bs-body-color: ${roles.text};`,
    `  --bs-body-color-rgb: ${triplet(roles.text)};`,
    `  --bs-emphasis-color: ${roles.text};`,
    `  --bs-secondary-color: ${roles["text-muted"]};`,
    `  --bs-secondary-bg: ${roles["surface-sunken"]};`,
    `  --bs-tertiary-bg: ${roles["surface"]};`,
    `  --bs-border-color: ${roles.border};`,
    `  --bs-border-color-translucent: ${roles["border-subtle"]};`,
    `  --bs-primary: ${roles.accent};`,
    `  --bs-primary-rgb: ${triplet(roles.accent)};`,
    `  --bs-primary-text-emphasis: ${roles["accent-text"]};`,
    `  --bs-primary-bg-subtle: ${roles["accent-subtle"]};`,
    `  --bs-primary-border-subtle: ${roles["accent-border"]};`,
    `  --bs-link-color: ${roles["text-link"]};`,
    `  --bs-link-hover-color: ${roles["text-link-hover"]};`,
    `  --bs-success: ${roles.success};`,
    `  --bs-success-rgb: ${triplet(roles.success)};`,
    `  --bs-success-text-emphasis: ${roles["success-text"]};`,
    `  --bs-success-bg-subtle: ${roles["success-subtle"]};`,
    `  --bs-warning: ${roles.warning};`,
    `  --bs-warning-rgb: ${triplet(roles.warning)};`,
    `  --bs-warning-text-emphasis: ${roles["warning-text"]};`,
    `  --bs-warning-bg-subtle: ${roles["warning-subtle"]};`,
    `  --bs-danger: ${roles.danger};`,
    `  --bs-danger-rgb: ${triplet(roles.danger)};`,
    `  --bs-danger-text-emphasis: ${roles["danger-text"]};`,
    `  --bs-danger-bg-subtle: ${roles["danger-subtle"]};`,
    `  --bs-info: ${roles.info};`,
    `  --bs-info-rgb: ${triplet(roles.info)};`,
    `  --bs-info-text-emphasis: ${roles["info-text"]};`,
    `  --bs-info-bg-subtle: ${roles["info-subtle"]};`,
    `  --bs-focus-ring-color: ${roles["focus-ring"]};`,
    `  --bs-form-control-bg: ${roles["input-bg"]};`,
    `  --bs-form-control-border-color: ${roles["input-border"]};`,
    `  --bs-form-control-disabled-bg: ${roles["input-disabled-bg"]};`,
    `  --bs-form-placeholder-color: ${roles["input-placeholder"]};`,
  ];
}

export function exportBootstrap(theme: ThemeIR): ExportResult {
  return {
    format: "bootstrap",
    filename: `${theme.meta.id}.bootstrap.css`,
    language: "css",
    content: [
      header(theme),
      `[data-bs-theme="light"] {`,
      ...bootstrapTokens(theme.modes.light, "light"),
      "}",
      "",
      `[data-bs-theme="dark"] {`,
      ...bootstrapTokens(theme.modes.dark, "dark"),
      "}",
      "",
    ].join("\n"),
  };
}
