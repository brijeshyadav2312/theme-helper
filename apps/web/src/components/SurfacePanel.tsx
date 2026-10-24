import { useEffect, useMemo, useState } from "react";
import {
  EDITABLE_SURFACE_ROLES,
  PAIRS_BY_ROLE,
  normalizeHex,
  type EditableSurfaceRole,
  type Mode,
  type ThemeIR,
} from "@theme-helper/theme-ir";
import type { Settings, SurfaceOverrides } from "../lib/settings.js";

interface SurfacePanelProps {
  readonly theme: ThemeIR;
  readonly settings: Settings;
  readonly selectedRole: EditableSurfaceRole;
  readonly onChange: (patch: Partial<Settings>) => void;
  readonly onSelectRole: (role: EditableSurfaceRole) => void;
}

const SURFACE_LABELS: Record<EditableSurfaceRole, string> = {
  background: "Page background",
  surface: "Default surface",
  "surface-raised": "Card / raised",
  "surface-sunken": "Inset / sunken",
  "surface-overlay": "Popover / overlay",
  "surface-selected": "Selected row",
  "surface-inverse": "Inverse surface",
  "input-bg": "Input background",
};

const SURFACE_HINTS: Record<EditableSurfaceRole, string> = {
  background: "The page behind every component.",
  surface: "Navigation, panels, and default containers.",
  "surface-raised": "Cards, dialogs, and elevated content.",
  "surface-sunken": "Sidebars, wells, and inset areas.",
  "surface-overlay": "Menus, popovers, and floating surfaces.",
  "surface-selected": "Selected rows and list items.",
  "surface-inverse": "Tooltips, toasts, and inverted UI.",
  "input-bg": "Text fields, selects, and textareas.",
};

type Drafts = Partial<Record<`${Mode}:${EditableSurfaceRole}`, string>>;

function draftKey(mode: Mode, role: EditableSurfaceRole): `${Mode}:${EditableSurfaceRole}` {
  return `${mode}:${role}`;
}

function updateOverride(
  overrides: SurfaceOverrides,
  mode: Mode,
  role: EditableSurfaceRole,
  value: string | undefined,
): SurfaceOverrides {
  const nextMode = { ...overrides[mode] };
  if (value === undefined) {
    delete nextMode[role];
  } else {
    nextMode[role] = value;
  }
  return { ...overrides, [mode]: nextMode };
}

function roleTitle(role: EditableSurfaceRole): string {
  return SURFACE_LABELS[role];
}

function ColorControl({
  value,
  label,
  onChange,
}: {
  readonly value: string;
  readonly label: string;
  readonly onChange: (value: string) => void;
}) {
  return (
    <label className="surface-color-control">
      <span className="surface-color-preview" style={{ background: value }} aria-hidden="true" />
      <span className="surface-color-value">{value}</span>
      <span className="surface-color-edit">Pick</span>
      <input
        type="color"
        value={value}
        aria-label={label}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

export function SurfacePanel({
  theme,
  settings,
  selectedRole,
  onChange,
  onSelectRole,
}: SurfacePanelProps) {
  const [drafts, setDrafts] = useState<Drafts>({});
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});

  useEffect(() => {
    setDrafts({});
    setErrors({});
  }, [selectedRole, settings.surfaceOverrides, theme.meta.id]);

  const selectedValues = useMemo(
    () => ({
      light: theme.modes.light[selectedRole],
      dark: theme.modes.dark[selectedRole],
    }),
    [selectedRole, theme],
  );

  const affectedRoles = useMemo(() => {
    const roles = new Set<string>();
    for (const rule of PAIRS_BY_ROLE[selectedRole]) {
      if (rule.bg === selectedRole) roles.add(rule.fg);
    }
    return [...roles];
  }, [selectedRole]);

  const commit = (mode: Mode, raw: string) => {
    const key = draftKey(mode, selectedRole);
    try {
      const value = normalizeHex(raw);
      const next = updateOverride(settings.surfaceOverrides, mode, selectedRole, value);
      onChange({ surfaceOverrides: next });
      setDrafts((current) => ({ ...current, [key]: value }));
      setErrors((current) => ({ ...current, [key]: undefined }));
    } catch {
      setErrors((current) => ({ ...current, [key]: "Use a valid hex color." }));
    }
  };

  const reset = (mode?: Mode) => {
    let next = settings.surfaceOverrides;
    if (mode) {
      next = updateOverride(next, mode, selectedRole, undefined);
    } else {
      next = updateOverride(next, "light", selectedRole, undefined);
      next = updateOverride(next, "dark", selectedRole, undefined);
    }
    onChange({ surfaceOverrides: next });
  };

  return (
    <div className="surface-panel">
      <div className="surface-intro">
        <div>
          <h3>Shape the surfaces</h3>
          <p>Choose the colors people actually see. Text, borders, and states repair around your choices.</p>
        </div>
        <span className="surface-safety">Auto-repair on</span>
      </div>

      <div className="surface-hierarchy" aria-label="Surface hierarchy">
        {(["background", "surface", "surface-raised"] as const).map((role) => (
          <button
            key={role}
            type="button"
            className={`surface-layer ${selectedRole === role ? "is-selected" : ""}`}
            onClick={() => onSelectRole(role)}
          >
            <span style={{ background: theme.modes[settings.viewMode][role] }} />
            <small>{roleTitle(role)}</small>
          </button>
        ))}
      </div>

      <div className="surface-role-list">
        {EDITABLE_SURFACE_ROLES.map((role) => {
          const active = role === selectedRole;
          const hasLight = settings.surfaceOverrides.light[role] !== undefined;
          const hasDark = settings.surfaceOverrides.dark[role] !== undefined;
          return (
            <button
              key={role}
              type="button"
              className={`surface-role-row ${active ? "is-selected" : ""}`}
              onClick={() => onSelectRole(role)}
            >
              <span className="surface-role-swatches" aria-hidden="true">
                <i style={{ background: theme.modes.light[role] }} />
                <i style={{ background: theme.modes.dark[role] }} />
              </span>
              <span className="surface-role-copy">
                <strong>{roleTitle(role)}</strong>
                <small>{role}</small>
              </span>
              <span className="surface-role-state">
                {hasLight || hasDark ? "Custom" : "Auto"}
              </span>
            </button>
          );
        })}
      </div>

      <div className="surface-editor">
        <div className="surface-editor-head">
          <div>
            <span className="surface-kicker">Selected role</span>
            <h3>{roleTitle(selectedRole)}</h3>
            <p>{SURFACE_HINTS[selectedRole]}</p>
          </div>
          <code>{selectedRole}</code>
        </div>

        {(["light", "dark"] as const).map((mode) => {
          const key = draftKey(mode, selectedRole);
          const value = selectedValues[mode];
          const draft = drafts[key] ?? value;
          const isCustom = settings.surfaceOverrides[mode][selectedRole] !== undefined;
          return (
            <div className="surface-color-row" key={mode}>
              <div className="surface-color-mode">
                <strong>{mode === "light" ? "Light mode" : "Dark mode"}</strong>
                <small>{isCustom ? "Custom override" : "Generated"}</small>
              </div>
              <ColorControl
                value={value}
                label={`${roleTitle(selectedRole)} ${mode} color picker`}
                onChange={(nextValue) => commit(mode, nextValue)}
              />
              <input
                className={`surface-hex-input ${errors[key] ? "has-error" : ""}`}
                value={draft}
                spellCheck={false}
                aria-label={`${roleTitle(selectedRole)} ${mode} hex color`}
                onChange={(event) => setDrafts((current) => ({ ...current, [key]: event.target.value }))}
                onBlur={(event) => commit(mode, event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") event.currentTarget.blur();
                }}
              />
              <button type="button" className="surface-reset-button" onClick={() => reset(mode)} disabled={!isCustom}>
                Reset
              </button>
              {errors[key] ? <small className="surface-error">{errors[key]}</small> : null}
            </div>
          );
        })}

        <div className="surface-impact">
          <div>
            <strong>Automatically affected</strong>
            <small>{affectedRoles.length} contrast relationships recalculate when this surface changes.</small>
          </div>
          <div className="surface-impact-roles">
            {affectedRoles.slice(0, 8).map((role) => <code key={role}>{role}</code>)}
          </div>
        </div>

        <div className="surface-editor-actions">
          <button type="button" className="text-button" onClick={() => reset()}>Restore generated values</button>
          <span>Audit score updates instantly.</span>
        </div>
      </div>
    </div>
  );
}
