import type { CSSProperties } from "react";
import { cssVariables } from "@theme-helper/exporters";
import type { ThemeIR } from "@theme-helper/theme-ir";
import type { ViewMode } from "./settings.js";

export function previewStyle(theme: ThemeIR, mode: ViewMode): CSSProperties {
  const vars = cssVariables(theme, "pv", false);
  const entries = mode === "light" ? vars.light : vars.dark;
  const style: Record<string, string> = {};
  for (const [name, value] of entries) {
    style[name] = value;
  }
  return style as CSSProperties;
}

export async function copyText(value: string): Promise<void> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return;
    }
  } catch {
    // Fall through to the legacy copy path when clipboard permission is denied.
  }

  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  try {
    if (!document.execCommand("copy")) {
      throw new Error("The browser refused to copy the value.");
    }
  } finally {
    textarea.remove();
  }
}

export function downloadText(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function assetUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;
}
