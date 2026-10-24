import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));

function pkg(name: string) {
  return fileURLToPath(new URL(`./packages/${name}/src/index.ts`, import.meta.url));
}

export default defineConfig({
  root,
  resolve: {
    alias: {
      "@theme-helper/theme-ir": pkg("theme-ir"),
      "@theme-helper/color-engine": pkg("color-engine"),
      "@theme-helper/role-solver": pkg("role-solver"),
      "@theme-helper/audit": pkg("audit"),
      "@theme-helper/exporters": pkg("exporters"),
    },
  },
  test: {
    environment: "node",
    include: ["packages/**/*.test.ts", "apps/**/*.test.ts"],
    passWithNoTests: false,
  },
});
