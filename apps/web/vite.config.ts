import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

const pkg = (name: string) =>
  fileURLToPath(new URL(`../../packages/${name}/src/index.ts`, import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@theme-helper/theme-ir": pkg("theme-ir"),
      "@theme-helper/color-engine": pkg("color-engine"),
      "@theme-helper/role-solver": pkg("role-solver"),
      "@theme-helper/audit": pkg("audit"),
      "@theme-helper/exporters": pkg("exporters"),
    },
  },
  server: {
    port: 5173,
    fs: {
      allow: [fileURLToPath(new URL("../..", import.meta.url))],
    },
  },
});
