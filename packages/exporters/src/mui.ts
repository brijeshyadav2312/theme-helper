import type { RoleMap, ThemeIR } from "@theme-helper/theme-ir";
import { header, type ExportResult } from "./shared.js";

function palette(roles: RoleMap, mode: "light" | "dark") {
  return {
    mode,
    primary: {
      main: roles.accent,
      contrastText: roles["accent-contrast"],
      light: roles["accent-hover"],
      dark: roles["accent-active"],
    },
    secondary: {
      main: roles.solid,
      contrastText: roles["solid-text"],
    },
    error: {
      main: roles.danger,
      contrastText: roles["danger-contrast"],
    },
    warning: {
      main: roles.warning,
      contrastText: roles["warning-contrast"],
    },
    success: {
      main: roles.success,
      contrastText: roles["success-contrast"],
    },
    info: {
      main: roles.info,
      contrastText: roles["info-contrast"],
    },
    background: {
      default: roles.background,
      paper: roles["surface-raised"],
    },
    text: {
      primary: roles.text,
      secondary: roles["text-muted"],
      disabled: roles["text-disabled"],
    },
    divider: roles.border,
    action: {
      active: roles["text-muted"],
      hover: roles["accent-subtle"],
      selected: roles["accent-subtle-active"],
      focus: roles["accent-subtle-hover"],
      disabled: roles["text-disabled"],
      disabledBackground: roles["input-disabled-bg"],
    },
  };
}

export function exportMui(theme: ThemeIR): ExportResult {
  const payload = {
    light: {
      palette: palette(theme.modes.light, "light"),
      shape: { borderRadius: theme.config.radius },
    },
    dark: {
      palette: palette(theme.modes.dark, "dark"),
      shape: { borderRadius: theme.config.radius },
    },
  };

  const content = [
    header(theme, "//"),
    'import { createTheme } from "@mui/material/styles";',
    "",
    `export const themeHelper = ${JSON.stringify(payload, null, 2)} as const;`,
    "",
    "export const lightTheme = createTheme(themeHelper.light);",
    "export const darkTheme = createTheme(themeHelper.dark);",
    "",
  ].join("\n");

  return {
    format: "mui",
    filename: `${theme.meta.id}.mui.ts`,
    language: "typescript",
    content,
  };
}
