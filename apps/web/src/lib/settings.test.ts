import { afterEach, describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS, readSettings } from "./settings.js";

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
});
