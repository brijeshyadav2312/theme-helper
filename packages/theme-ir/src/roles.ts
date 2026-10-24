export type RoleKind =
  | "surface"
  | "text"
  | "border"
  | "accent"
  | "status"
  | "control"
  | "chart"
  | "effect";

export type RoleGroup =
  | "Base"
  | "Text"
  | "Border"
  | "Accent"
  | "Status"
  | "Form"
  | "Focus"
  | "Overlay"
  | "Control"
  | "Chart";

export interface RoleMeta {
  readonly kind: RoleKind;
  readonly group: RoleGroup;
  readonly description: string;
  /** True when the role is a background that other roles are painted on. */
  readonly surface: boolean;
}

const BASE_ROLES = [
  ["background", "surface", "Base", "Page background."],
  ["surface", "surface", "Base", "Default card or panel background."],
  ["surface-raised", "surface", "Base", "Elevated card, popover, or dialog background."],
  ["surface-sunken", "surface", "Base", "Inset well, sidebar, or table header background."],
  ["surface-overlay", "surface", "Base", "Menu, dropdown, and popover surface."],
  ["surface-selected", "surface", "Base", "Selected row or list item background."],
  ["surface-inverse", "surface", "Base", "Inverted surface for tooltips and toasts."],

  ["text", "text", "Text", "Primary body and heading text."],
  ["text-muted", "text", "Text", "Secondary text and metadata."],
  ["text-subtle", "text", "Text", "Tertiary text and captions."],
  ["text-disabled", "text", "Text", "Disabled label text."],
  ["text-inverse", "text", "Text", "Text painted on an inverted surface."],
  ["text-link", "text", "Text", "Inline link text."],
  ["text-link-hover", "text", "Text", "Hovered inline link text."],

  ["border", "border", "Border", "Default component border."],
  ["border-subtle", "border", "Border", "Low-emphasis divider."],
  ["border-strong", "border", "Border", "High-emphasis border and divider."],
  ["border-focus", "border", "Border", "Input border while focused."],
  ["border-disabled", "border", "Border", "Disabled component border."],

  ["accent", "accent", "Accent", "Brand accent used for solid fills."],
  ["accent-hover", "accent", "Accent", "Hovered accent fill."],
  ["accent-active", "accent", "Accent", "Pressed accent fill."],
  ["accent-subtle", "accent", "Accent", "Tinted accent background."],
  ["accent-subtle-hover", "accent", "Accent", "Hovered tinted accent background."],
  ["accent-subtle-active", "accent", "Accent", "Pressed tinted accent background."],
  ["accent-text", "accent", "Accent", "Accent-colored text on a neutral surface."],
  ["accent-contrast", "accent", "Accent", "Text or icon on an accent fill."],
  ["accent-border", "accent", "Accent", "Accent border and outline."],

  ["solid", "control", "Accent", "High-emphasis neutral solid fill."],
  ["solid-hover", "control", "Accent", "Hovered neutral solid fill."],
  ["solid-active", "control", "Accent", "Pressed neutral solid fill."],
  ["solid-text", "control", "Accent", "Text or icon on a neutral solid fill."],
  ["solid-border", "border", "Accent", "Border of a neutral solid control."],

  ["input-bg", "surface", "Form", "Text field, select, and textarea background."],
  ["input-border", "border", "Form", "Resting input border."],
  ["input-border-hover", "border", "Form", "Hovered input border."],
  ["input-border-focus", "border", "Form", "Focused input border."],
  ["input-text", "text", "Form", "Input value text."],
  ["input-placeholder", "text", "Form", "Placeholder text."],
  ["input-disabled-bg", "surface", "Form", "Disabled input background."],
  ["input-disabled-text", "text", "Form", "Disabled input text."],

  ["focus-ring", "border", "Focus", "Keyboard focus ring."],
  ["selection-bg", "surface", "Focus", "Text selection background."],
  ["selection-text", "text", "Focus", "Text selection foreground."],

  ["overlay", "effect", "Overlay", "Scrim behind modals."],
  ["backdrop", "effect", "Overlay", "Backdrop behind sheets and drawers."],
  ["skeleton", "surface", "Overlay", "Skeleton loading base."],
  ["skeleton-highlight", "surface", "Overlay", "Skeleton loading shimmer."],
  ["tooltip-bg", "surface", "Overlay", "Tooltip background."],
  ["tooltip-text", "text", "Overlay", "Tooltip text."],
  ["code-bg", "surface", "Overlay", "Inline and block code background."],
  ["code-text", "text", "Overlay", "Inline and block code text."],

  ["switch-track", "control", "Control", "Unchecked switch track."],
  ["switch-track-checked", "control", "Control", "Checked switch track."],
  ["switch-thumb", "control", "Control", "Switch thumb."],
  ["scrollbar-thumb", "control", "Control", "Scrollbar thumb."],
  ["scrollbar-track", "surface", "Control", "Scrollbar track."],
] as const;

export const STATUS_KEYS = ["success", "warning", "danger", "info"] as const;
export type StatusKey = (typeof STATUS_KEYS)[number];
export type StatusRole =
  | StatusKey
  | `${StatusKey}-hover`
  | `${StatusKey}-subtle`
  | `${StatusKey}-subtle-hover`
  | `${StatusKey}-text`
  | `${StatusKey}-contrast`;

export type ChartIndex = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
export type ChartRole = `chart-${ChartIndex}`;

type BaseRoleName = (typeof BASE_ROLES)[number][0];

export type RoleName = BaseRoleName | StatusRole | ChartRole;

type RoleEntry = readonly [RoleName, RoleKind, RoleGroup, string];

const STATUS_LABELS: Record<StatusKey, string> = {
  success: "Success",
  warning: "Warning",
  danger: "Danger",
  info: "Info",
};

function buildStatusRoles(): RoleEntry[] {
  const entries: RoleEntry[] = [];
  for (const key of STATUS_KEYS) {
    const label = STATUS_LABELS[key];
    const lower = label.toLowerCase();
    entries.push(
      [key, "status", "Status", `${label} solid fill.`],
      [`${key}-hover`, "status", "Status", `Hovered ${lower} solid fill.`],
      [`${key}-subtle`, "status", "Status", `${label} tinted background.`],
      [`${key}-subtle-hover`, "status", "Status", `Hovered ${lower} tinted background.`],
      [`${key}-text`, "status", "Status", `${label}-colored text on a neutral surface.`],
      [`${key}-contrast`, "status", "Status", `Text on a ${lower} fill.`],
    );
  }
  return entries;
}

function buildChartRoles(): RoleEntry[] {
  const entries: RoleEntry[] = [];
  for (let index = 1 as ChartIndex; index <= 8; index = (index + 1) as ChartIndex) {
    entries.push([`chart-${index}`, "chart", "Chart", `Chart series ${index}.`]);
  }
  return entries;
}

const ROLE_ENTRIES: readonly RoleEntry[] = [
  ...BASE_ROLES,
  ...buildStatusRoles(),
  ...buildChartRoles(),
];

export const ROLE_NAMES: readonly RoleName[] = ROLE_ENTRIES.map(([name]) => name);

export type RoleMap = Readonly<Record<RoleName, string>>;

const SURFACE_ROLE_SET: ReadonlySet<RoleName> = new Set<RoleName>([
  "background",
  "surface",
  "surface-raised",
  "surface-sunken",
  "surface-overlay",
  "surface-selected",
  "surface-inverse",
  "input-bg",
  "input-disabled-bg",
  "tooltip-bg",
  "code-bg",
  "selection-bg",
  "accent-subtle",
  "accent-subtle-hover",
  "accent-subtle-active",
  "switch-track",
  "switch-track-checked",
  "scrollbar-track",
  "skeleton",
  "overlay",
  ...STATUS_KEYS.flatMap((key): StatusRole[] => [
    `${key}-subtle`,
    `${key}-subtle-hover`,
  ]),
]);

export const EDITABLE_SURFACE_ROLES = [
  "background",
  "surface",
  "surface-raised",
  "surface-sunken",
  "surface-overlay",
  "surface-selected",
  "surface-inverse",
  "input-bg",
] as const satisfies readonly RoleName[];

export type EditableSurfaceRole = (typeof EDITABLE_SURFACE_ROLES)[number];

function buildMeta(): Record<RoleName, RoleMeta> {
  const meta = {} as Record<RoleName, RoleMeta>;
  for (const [name, kind, group, description] of ROLE_ENTRIES) {
    if (!(name in meta)) {
      meta[name] = { kind, group, description, surface: SURFACE_ROLE_SET.has(name) };
    }
  }
  return meta;
}

export const ROLE_META: Readonly<Record<RoleName, RoleMeta>> = buildMeta();

export function isRoleName(value: string): value is RoleName {
  return Object.prototype.hasOwnProperty.call(ROLE_META, value);
}

export function assertRoleName(value: string): RoleName {
  if (!isRoleName(value)) {
    throw new Error(`Unknown role "${value}".`);
  }
  return value;
}

export function roleNamesInGroup(group: RoleGroup): readonly RoleName[] {
  return ROLE_NAMES.filter((role) => ROLE_META[role].group === group);
}

export function surfaceRoles(): readonly RoleName[] {
  return ROLE_NAMES.filter((role) => ROLE_META[role].surface);
}
