import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { exportCss } from "@theme-helper/exporters";
import { solveTheme } from "@theme-helper/role-solver";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = resolve(root, "skills/implement-theme/assets");

const result = solveTheme({
  seed: "#5b6cff",
  personality: "precise",
  contrast: 70,
  darkStrategy: "tonal",
});

await mkdir(out, { recursive: true });
await writeFile(
  resolve(out, "default.theme.json"),
  `${JSON.stringify(result.theme, null, 2)}\n`,
  "utf8",
);
await writeFile(resolve(out, "default.css"), exportCss(result.theme).content, "utf8");

if (result.diagnostics.length > 0) {
  for (const diagnostic of result.diagnostics) {
    process.stderr.write(
      `${diagnostic.mode} ${diagnostic.ruleId}: ${diagnostic.apca.toFixed(1)} / ${diagnostic.minApca.toFixed(1)} APCA (${diagnostic.fg} on ${diagnostic.bg})\n`,
    );
  }
  process.exitCode = 1;
} else {
  process.stdout.write(`Wrote default theme assets for ${result.theme.meta.id}.\n`);
}
