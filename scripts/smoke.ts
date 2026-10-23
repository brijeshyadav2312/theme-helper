import { solveTheme } from "@theme-helper/role-solver";
import {
  CANVAS_PRESETS,
  type CanvasPreset,
  type DarkStrategy,
  type Personality,
} from "@theme-helper/theme-ir";

const seeds = [
  "#5b6cff",
  "#e11d48",
  "#facc15",
  "#16a34a",
  "#0f766e",
  "#111827",
  "#f97316",
  "#7c3aed",
  "#06b6d4",
  "#ffffff",
  "#000000",
  "#ff0000",
  "#00ff00",
  "#ff00ff",
  "#f8fafc",
  "#334155",
];
const personalities: Personality[] = ["precise", "warm", "vivid", "soft", "editorial", "mono"];
const strategies: DarkStrategy[] = ["tonal", "dim", "contrast"];
const canvases: CanvasPreset[] = [...CANVAS_PRESETS];

let runs = 0;
let failures = 0;
let worst = { score: 101, label: "" };
const failingRules = new Map<string, number>();
const started = Date.now();

function record(
  result: ReturnType<typeof solveTheme>,
  label: string,
): void {
  runs += 1;
  if (result.diagnostics.length === 0) return;
  failures += 1;
  for (const diagnostic of result.diagnostics) {
    const key = `${diagnostic.mode}:${diagnostic.ruleId}`;
    failingRules.set(key, (failingRules.get(key) ?? 0) + 1);
  }
  if (result.score < worst.score) {
    worst = {
      score: result.score,
      label: `${label}: ${JSON.stringify(result.diagnostics.slice(0, 2))}`,
    };
  }
}

for (const seed of seeds) {
  for (const personality of personalities) {
    for (const contrast of [0, 50, 70, 100]) {
      for (const darkStrategy of strategies) {
        for (const canvas of canvases) {
          const result = solveTheme({ seed, personality, contrast, darkStrategy, canvas });
          record(result, `${seed} ${personality} ${canvas} c${contrast} ${darkStrategy}`);
        }
      }
    }
  }
}

for (const seed of ["#5b6cff", "#facc15", "#ffffff", "#000000", "#e11d48"]) {
  for (const canvas of ["warm", "cool", "sage", "rose"] as const) {
    for (const neutralTint of [0, 1]) {
      for (const darkStrategy of strategies) {
        const result = solveTheme({ seed, canvas, neutralTint, darkStrategy });
        record(result, `${seed} ${canvas} tint${neutralTint} ${darkStrategy}`);
      }
    }
  }
}

const topFailures = [...failingRules.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12);
console.log({ runs, failures, ms: Date.now() - started, worst, topFailures });

for (const seed of ["#5b6cff", "#facc15", "#ffffff", "#000000", "#e11d48"]) {
  const result = solveTheme({ seed });
  console.log(seed, result.theme.modes.light.accent, result.theme.modes.dark.accent, result.score);
}
