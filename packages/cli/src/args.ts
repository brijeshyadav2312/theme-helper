import { parseArgs } from "node:util";

export const CLI_OPTIONS = {
  seed: { type: "string" },
  personality: { type: "string" },
  contrast: { type: "string" },
  "dark-strategy": { type: "string" },
  radius: { type: "string" },
  canvas: { type: "string" },
  "neutral-tint": { type: "string" },
  "hue-shift": { type: "string" },
  name: { type: "string" },
  out: { type: "string" },
  format: { type: "string", multiple: true },
  json: { type: "boolean" },
  quiet: { type: "boolean" },
  help: { type: "boolean", short: "h" },
  version: { type: "boolean", short: "v" },
} as const;

export interface ParsedArgs {
  readonly command: string | undefined;
  readonly positionals: readonly string[];
  readonly values: {
    seed?: string;
    personality?: string;
    contrast?: string;
    "dark-strategy"?: string;
    radius?: string;
    canvas?: string;
    "neutral-tint"?: string;
    "hue-shift"?: string;
    name?: string;
    out?: string;
    format?: string[];
    json?: boolean;
    quiet?: boolean;
    help?: boolean;
    version?: boolean;
  };
}

export function parseCliArgs(argv: readonly string[]): ParsedArgs {
  const { values, positionals } = parseArgs({
    args: argv as string[],
    options: CLI_OPTIONS,
    allowPositionals: true,
    strict: true,
  });

  return {
    command: positionals[0],
    positionals: positionals.slice(1),
    values,
  };
}

export function numberOption(
  value: string | undefined,
  label: string,
): number | undefined {
  if (value === undefined) return undefined;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    throw new Error(`--${label} must be a number, received "${value}".`);
  }
  return parsed;
}
