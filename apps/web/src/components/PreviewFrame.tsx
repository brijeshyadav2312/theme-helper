import { useState, type MouseEvent } from "react";
import type { EditableSurfaceRole, ThemeIR } from "@theme-helper/theme-ir";
import {
  PREVIEW_TABS,
  type Settings,
  type ViewMode,
} from "../lib/settings.js";
import { previewStyle } from "../lib/preview.js";
import { SampleApp } from "./preview/SampleApp.js";
import { ComponentGallery } from "./preview/ComponentGallery.js";
import { MarketingPage } from "./preview/MarketingPage.js";

interface PreviewFrameProps {
  readonly theme: ThemeIR;
  readonly settings: Settings;
  readonly onChange: (patch: Partial<Settings>) => void;
  readonly onSelectSurfaceRole: (role: EditableSurfaceRole) => void;
}

export function PreviewFrame({ theme, settings, onChange, onSelectSurfaceRole }: PreviewFrameProps) {
  const [width, setWidth] = useState<"desktop" | "mobile">("desktop");
  const mode: ViewMode = settings.viewMode;

  const onPreviewClick = (event: MouseEvent<HTMLDivElement>) => {
    const element = (event.target as HTMLElement).closest<HTMLElement>("[data-theme-role]");
    const role = element?.dataset.themeRole as EditableSurfaceRole | undefined;
    if (role) onSelectSurfaceRole(role);
  };

  return (
    <section className="stage" aria-label="Theme preview">
      <div className="stage-toolbar">
        <div className="preview-tabs" role="tablist" aria-label="Preview">
          {PREVIEW_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={settings.previewTab === tab.id}
              className={settings.previewTab === tab.id ? "is-active" : ""}
              onClick={() => onChange({ previewTab: tab.id })}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="stage-actions">
          <div className="segmented" role="group" aria-label="Preview width">
            <button
              type="button"
              className={width === "desktop" ? "is-active" : ""}
              onClick={() => setWidth("desktop")}
            >
              Desktop
            </button>
            <button
              type="button"
              className={width === "mobile" ? "is-active" : ""}
              onClick={() => setWidth("mobile")}
            >
              Mobile
            </button>
          </div>
          <div className="mode-toggle" role="group" aria-label="Preview color mode">
            <button
              type="button"
              className={mode === "light" ? "is-active" : ""}
              onClick={() => onChange({ viewMode: "light" })}
            >
              Light
            </button>
            <button
              type="button"
              className={mode === "dark" ? "is-active" : ""}
              onClick={() => onChange({ viewMode: "dark" })}
            >
              Dark
            </button>
          </div>
        </div>
      </div>

      <div className={`frame-shell ${width === "mobile" ? "is-mobile" : ""}`}>
        <div className="window-bar" aria-hidden="true">
          <span className="window-dots"><i /><i /><i /></span>
          <span className="window-url">
            {width === "mobile" ? "m.palette.app" : "app.palette.app"}
          </span>
          <span className="window-mode">{mode}</span>
        </div>
        <div
          className={`preview-surface preview-${settings.previewTab}`}
          style={previewStyle(theme, mode)}
          data-mode={mode}
          onClick={onPreviewClick}
        >
          {settings.previewTab === "app" ? <SampleApp /> : null}
          {settings.previewTab === "components" ? <ComponentGallery /> : null}
          {settings.previewTab === "marketing" ? <MarketingPage /> : null}
        </div>
      </div>
    </section>
  );
}
