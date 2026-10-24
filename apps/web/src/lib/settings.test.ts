import { afterEach, describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS, readSettings, writeSettings } from "./settings.js";

const originalWindow = globalThis.window;

afterEach(() => {
  if (originalWindow) {
    globalThis.window = originalWindow;
  } else {
    Reflect.deleteProperty(globalThis, "window");
  }
});

function readFrom(search: string) {
  globalThis.window = {
    location: { search },
  } as Window & typeof globalThis;
  return readSettings();
}

describe("URL settings", () => {
  it("falls back safely for invalid seeds", () => {
    expect(readFrom("?seed=not-a-color").seed).toBe(DEFAULT_SETTINGS.seed);
    expect(readFrom("?seed=").seed).toBe(DEFAULT_SETTINGS.seed);
  });

  it("normalizes short hex values and solver numeric precision", () => {
    const settings = readFrom("?seed=%23ABC&contrast=70.5&radius=8.5&hue=12.34");
    expect(settings.seed).toBe("#aabbcc");
    expect(settings.contrast).toBe(71);
    expect(settings.radius).toBe(9);
    expect(settings.accentHueShift).toBe(12.3);
  });

  it("accepts only known surface roles and valid colors from the URL", () => {
    const settings = readFrom(
      `?surfaces=${encodeURIComponent(JSON.stringify({
        light: { "surface-raised": "#ABC", unknown: "#123456", surface: "bad" },
        dark: { background: "#111827" },
      }))}`,
    );
    expect(settings.surfaceOverrides).toEqual({
      light: { "surface-raised": "#aabbcc" },
      dark: { background: "#111827" },
    });
  });

  it("falls back safely for malformed surface override JSON", () => {
    expect(readFrom("?surfaces=%7Bbroken").surfaceOverrides).toEqual({ light: {}, dark: {} });
  });

  it("round-trips surface overrides through the shareable URL", () => {
    let nextUrl = "";
    globalThis.window = {
      location: { search: "", pathname: "/" },
      history: { replaceState: (_state: unknown, _title: string, url: string) => { nextUrl = url; } },
    } as Window & typeof globalThis;

    writeSettings({
      ...DEFAULT_SETTINGS,
      panelTab: "surfaces",
      surfaceOverrides: {
        light: { "surface-raised": "#aabbcc" },
        dark: { background: "#111827" },
      },
    });

    globalThis.window = {
      location: { search: nextUrl.slice(nextUrl.indexOf("?")) },
    } as Window & typeof globalThis;
    const restored = readSettings();
    expect(restored.panelTab).toBe("surfaces");
    expect(restored.surfaceOverrides.dark.background).toBe("#111827");
    expect(restored.surfaceOverrides.light["surface-raised"]).toBe("#aabbcc");
  });
});
