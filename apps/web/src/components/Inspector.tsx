import { useMemo, useState } from "react";
import {
  contrastReport,
  targetsFor,
} from "@theme-helper/color-engine";
import {
  PAIRS_BY_ROLE,
  ROLE_META,
  ROLE_NAMES,
  type RoleGroup,
  type RoleName,
  type ThemeIR,
} from "@theme-helper/theme-ir";
import type { ViewMode } from "../lib/settings.js";
import { copyText } from "../lib/preview.js";

interface InspectorProps {
  readonly theme: ThemeIR;
  readonly mode: ViewMode;
}

const GROUP_ORDER: RoleGroup[] = [
  "Base",
  "Text",
  "Border",
  "Accent",
  "Form",
  "Status",
  "Focus",
  "Overlay",
  "Control",
  "Chart",
];

function roleMetrics(theme: ThemeIR, role: RoleName, mode: ViewMode) {
  const rules = (PAIRS_BY_ROLE[role] ?? []).filter((rule) => rule.fg === role);
  if (rules.length === 0) return undefined;

  let worst = {
    apca: Number.POSITIVE_INFINITY,
    wcag: Number.POSITIVE_INFINITY,
    targetApca: 0,
    targetWcag: 0,
    background: "",
  };

  for (const rule of rules) {
    const report = contrastReport(theme.modes[mode][role], theme.modes[mode][rule.bg]);
    const targets = targetsFor(rule, theme.config.contrast);
    const margin = Math.min(
      report.apca - targets.minApca,
      targets.minWcag > 0 ? (report.wcag - targets.minWcag) * 8 : Infinity,
    );
    const worstMargin = Math.min(
      worst.apca - worst.targetApca,
      worst.targetWcag > 0 ? (worst.wcag - worst.targetWcag) * 8 : Infinity,
    );
    if (margin < worstMargin) {
      worst = {
        apca: report.apca,
        wcag: report.wcag,
        targetApca: targets.minApca,
        targetWcag: targets.minWcag,
        background: rule.bg,
      };
    }
  }

  const passed = worst.apca >= worst.targetApca - 0.01 && worst.wcag >= worst.targetWcag - 0.01;
  return { ...worst, passed };
}

export function Inspector({ theme, mode }: InspectorProps) {
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [copyFailed, setCopyFailed] = useState(false);
  const roles = theme.modes[mode];

  const grouped = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const map = new Map<RoleGroup, RoleName[]>();
    for (const group of GROUP_ORDER) map.set(group, []);
    for (const role of ROLE_NAMES) {
      const meta = ROLE_META[role];
      if (needle && !role.includes(needle) && !meta.description.toLowerCase().includes(needle)) {
        continue;
      }
      map.get(meta.group)?.push(role);
    }
    return map;
  }, [query]);

  const copy = (value: string) => {
    void copyText(value)
      .then(() => {
        setCopyFailed(false);
        setCopied(value);
        window.setTimeout(() => setCopied(null), 1200);
      })
      .catch(() => {
        setCopyFailed(true);
        window.setTimeout(() => setCopyFailed(false), 1800);
      });
  };

  return (
    <div className="inspector">
      <div className="panel-toolbar">
        <label className="panel-search">
          <span className="sr-only">Filter tokens</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter 89 roles…"
          />
        </label>
        <span className="panel-count">{ROLE_NAMES.length} roles</span>
        {copyFailed ? <span className="field-error">Copy failed</span> : null}
      </div>

      <div className="inspector-scroll">
        {GROUP_ORDER.map((group) => {
          const items = grouped.get(group) ?? [];
          if (items.length === 0) return null;
          return (
            <section key={group} className="token-group">
              <h3>{group}</h3>
              <div className="token-list">
                {items.map((role) => {
                  const value = roles[role];
                  const metrics = roleMetrics(theme, role, mode);
                  return (
                    <button
                      key={role}
                      type="button"
                      className="token-row"
                      onClick={() => copy(value)}
                      title={`${ROLE_META[role].description} — click to copy ${value}`}
                    >
                      <span className="token-swatch" style={{ background: value }} />
                      <span className="token-identity">
                        <code>{role}</code>
                        <small>{value}</small>
                      </span>
                      {metrics ? (
                        <span className={`token-contrast ${metrics.passed ? "is-pass" : "is-fail"}`}>
                          <span>
                            Lc {metrics.apca.toFixed(0)}
                            <em>/{metrics.targetApca.toFixed(0)}</em>
                          </span>
                          <span>
                            {metrics.wcag.toFixed(1)}
                            <em>:{metrics.targetWcag || "—"}</em>
                          </span>
                        </span>
                      ) : (
                        <span className="token-surface-label">surface</span>
                      )}
                      {copied === value ? <span className="token-copied">copied</span> : null}
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}

        <section className="token-group">
          <h3>Palette ramps</h3>
          <div className="ramp-list">
            {Object.entries(theme.palettes).map(([name, ramp]) => {
              const steps = mode === "light" ? ramp.light : ramp.dark;
              return (
                <div key={name} className="ramp-row">
                  <div className="ramp-name">
                    <code>{name}</code>
                    <small>1–12</small>
                  </div>
                  <div className="ramp-steps">
                    {steps.map((step, index) => (
                      <button
                        key={`${name}-${index}`}
                        type="button"
                        style={{ background: step }}
                        title={`${name}-${index + 1} · ${step}`}
                        aria-label={`${name} step ${index + 1} ${step}`}
                        onClick={() => copy(step)}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
