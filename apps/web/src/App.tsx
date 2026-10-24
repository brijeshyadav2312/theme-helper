import { useEffect, useMemo, useState } from "react";
import { auditTheme } from "@theme-helper/audit";
import { exportTheme } from "@theme-helper/exporters";
import { solveTheme } from "@theme-helper/role-solver";
import { AuditPanel } from "./components/AuditPanel.js";
import { Controls } from "./components/Controls.js";
import { ExportPanel } from "./components/ExportPanel.js";
import { Inspector } from "./components/Inspector.js";
import { PreviewFrame } from "./components/PreviewFrame.js";
import { SurfacePanel } from "./components/SurfacePanel.js";
import { copyText } from "./lib/preview.js";
import {
  DEFAULT_SETTINGS,
  PANEL_TABS,
  readSettings,
  writeSettings,
  type Settings,
} from "./lib/settings.js";
import type { EditableSurfaceRole } from "@theme-helper/theme-ir";

export function App() {
  const [settings, setSettings] = useState<Settings>(readSettings);
  const [selectedSurfaceRole, setSelectedSurfaceRole] = useState<EditableSurfaceRole>("surface-raised");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

  const onChange = (patch: Partial<Settings>) => {
    setSettings((current) => ({ ...current, ...patch }));
  };

  const onReset = () => {
    setSettings((current) => ({
      ...DEFAULT_SETTINGS,
      seed: DEFAULT_SETTINGS.seed,
      viewMode: current.viewMode,
      previewTab: current.previewTab,
      panelTab: current.panelTab,
    }));
  };

  const result = useMemo(
    () =>
      solveTheme({
        seed: settings.seed,
        personality: settings.personality,
        contrast: settings.contrast,
        darkStrategy: settings.darkStrategy,
        radius: settings.radius,
        canvas: settings.canvas,
        neutralTint: settings.neutralTint,
        accentHueShift: settings.accentHueShift,
      }, {
        surfaceOverrides: settings.surfaceOverrides,
      }),
    [
      settings.seed,
      settings.personality,
      settings.contrast,
      settings.darkStrategy,
      settings.radius,
      settings.canvas,
      settings.neutralTint,
      settings.accentHueShift,
      settings.surfaceOverrides,
    ],
  );

  const audit = useMemo(() => auditTheme(result.theme), [result.theme]);

  useEffect(() => {
    writeSettings(settings);
    document.title = `${result.theme.meta.name} — Theme Helper`;
  }, [settings, result.theme.meta.name]);

  const copyCss = () => {
    const css = exportTheme(result.theme, "css", {
      prefix: "th",
      includeSystemFallback: true,
    });
    void copyText(css.content)
      .then(() => {
        setCopyState("copied");
        window.setTimeout(() => setCopyState("idle"), 1400);
      })
      .catch(() => {
        setCopyState("failed");
        window.setTimeout(() => setCopyState("idle"), 1800);
      });
  };

  const selectSurfaceRole = (role: EditableSurfaceRole) => {
    setSelectedSurfaceRole(role);
    onChange({ panelTab: "surfaces" });
  };

  return (
    <div className="app">
      <header className="appbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <span />
          </span>
          <span className="brand-text">
            <strong>Theme Helper</strong>
            <small>Accessible color systems</small>
          </span>
        </div>

        <div className="appbar-meta">
          <span className="seed-chip">
            <i style={{ background: settings.seed }} />
            <code>{settings.seed}</code>
          </span>
          <span className={`score-chip ${audit.passed ? "is-pass" : "is-fail"}`}>
            <strong>{audit.score.toFixed(0)}</strong>
            <span>audit</span>
          </span>
          <button type="button" className="appbar-button" onClick={copyCss}>
            {copyState === "copied" ? "Copied CSS" : copyState === "failed" ? "Copy failed" : "Copy CSS"}
          </button>
        </div>
      </header>

      <div className="workspace">
        <Controls settings={settings} onChange={onChange} onReset={onReset} />

        <PreviewFrame
          theme={result.theme}
          settings={settings}
          onChange={onChange}
          onSelectSurfaceRole={selectSurfaceRole}
        />

        <aside className="panel" aria-label="Theme details">
          <div className="panel-tabs" role="tablist" aria-label="Theme details">
            {PANEL_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={settings.panelTab === tab.id}
                className={settings.panelTab === tab.id ? "is-active" : ""}
                onClick={() => onChange({ panelTab: tab.id })}
              >
                {tab.label}
                {tab.id === "audit" && !audit.passed ? (
                  <span className="tab-dot" aria-label="Issues found" />
                ) : null}
              </button>
            ))}
          </div>

          <div className="panel-body">
            {settings.panelTab === "inspector" ? (
              <Inspector theme={result.theme} mode={settings.viewMode} />
            ) : null}
            {settings.panelTab === "surfaces" ? (
              <SurfacePanel
                theme={result.theme}
                settings={settings}
                selectedRole={selectedSurfaceRole}
                onChange={onChange}
                onSelectRole={setSelectedSurfaceRole}
              />
            ) : null}
            {settings.panelTab === "audit" ? (
              <AuditPanel report={audit} theme={result.theme} />
            ) : null}
            {settings.panelTab === "export" ? <ExportPanel theme={result.theme} /> : null}
          </div>
        </aside>
      </div>

      <footer className="statusbar">
        <span>
          {settings.viewMode} · {result.theme.meta.name}
        </span>
        <span>
          {result.theme.config.personality} → {result.theme.config.canvas} canvas →{" "}
          {result.theme.config.darkStrategy} dark
        </span>
        <span className="statusbar-right">
          {audit.modes.light.score}% light · {audit.modes.dark.score}% dark
        </span>
      </footer>
    </div>
  );
}
