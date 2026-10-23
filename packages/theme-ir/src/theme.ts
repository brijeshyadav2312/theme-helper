import { ROLE_NAMES, type RoleMap, type RoleName } from "./roles.js";
import type { Mode, Ramp, ThemeIR, ThemePalettes } from "./types.js";

export function rampStep(ramp: Ramp, step: number, mode: Mode): string {
  if (!Number.isInteger(step) || step < 1 || step > 12) {
    throw new Error(`Ramp step must be an integer from 1 to 12, received "${step}".`);
  }
  const steps = mode === "light" ? ramp.light : ramp.dark;
  const value = steps[step - 1];
  if (!value) {
    throw new Error(`Ramp "${ramp.name}" is missing step ${step} for ${mode} mode.`);
  }
  return value;
}

export function roleColor(theme: ThemeIR, role: RoleName, mode: Mode): string {
  const value = theme.modes[mode][role];
  if (!value) {
    throw new Error(`Theme is missing role "${role}" in ${mode} mode.`);
  }
  return value;
}

export function completeRoleMap(partial: Partial<RoleMap>): RoleMap {
  const missing = ROLE_NAMES.filter((role) => !partial[role]);
  if (missing.length > 0) {
    throw new Error(`Theme is missing roles: ${missing.join(", ")}.`);
  }
  return partial as RoleMap;
}

export function paletteNames(palettes: ThemePalettes): readonly string[] {
  return Object.keys(palettes) as readonly string[];
}
