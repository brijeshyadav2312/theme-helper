import type { ThemeIR } from "@theme-helper/theme-ir";
import { exportBootstrap } from "./bootstrap.js";
import { exportCss } from "./css.js";
import { exportDaisyUI } from "./daisyui.js";
import { exportDtcg } from "./dtcg.js";
import { exportMui } from "./mui.js";
import { exportShadcn } from "./shadcn.js";
import { exportTailwind } from "./tailwind.js";
import { escapeJson, type ExportOptions, type ExportResult } from "./shared.js";

export const EXPORT_FORMATS = [
  "css",
  "tailwind",
  "shadcn",
  "dtcg",
  "daisyui",
  "bootstrap",
  "mui",
  "json",
] as const;

export type ExportFormat = (typeof EXPORT_FORMATS)[number];

export const EXPORT_LABELS: Readonly<Record<ExportFormat, string>> = {
  css: "CSS variables",
  tailwind: "Tailwind v4",
  shadcn: "shadcn/ui",
  dtcg: "DTCG tokens",
  daisyui: "daisyUI",
  bootstrap: "Bootstrap 5.3",
  mui: "Material UI",
  json: "Theme IR JSON",
};

export function exportJson(theme: ThemeIR): ExportResult {
  return {
    format: "json",
    filename: `${theme.meta.id}.theme.json`,
    language: "json",
    content: escapeJson(theme),
  };
}

export function exportTheme(
  theme: ThemeIR,
  format: ExportFormat,
  options: ExportOptions = {},
): ExportResult {
  switch (format) {
    case "css":
      return exportCss(theme, options);
    case "tailwind":
      return exportTailwind(theme, options);
    case "shadcn":
      return exportShadcn(theme);
    case "dtcg":
      return exportDtcg(theme);
    case "daisyui":
      return exportDaisyUI(theme);
    case "bootstrap":
      return exportBootstrap(theme);
    case "mui":
      return exportMui(theme);
    case "json":
      return exportJson(theme);
    default: {
      const exhaustive: never = format;
      throw new Error(`Unknown export format "${String(exhaustive)}".`);
    }
  }
}

export function exportAll(
  theme: ThemeIR,
  options: ExportOptions = {},
): ExportResult[] {
  return EXPORT_FORMATS.map((format) => exportTheme(theme, format, options));
}

export { cssVariables } from "./css.js";
export { exportBootstrap, exportCss, exportDaisyUI, exportDtcg, exportMui, exportShadcn, exportTailwind };
export type { ExportOptions, ExportResult };
