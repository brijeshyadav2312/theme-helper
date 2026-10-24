import { useMemo, useState } from "react";
import {
  EXPORT_FORMATS,
  EXPORT_LABELS,
  exportTheme,
  type ExportFormat,
} from "@theme-helper/exporters";
import type { ThemeIR } from "@theme-helper/theme-ir";
import { copyText, downloadText } from "../lib/preview.js";

interface ExportPanelProps {
  readonly theme: ThemeIR;
}

export function ExportPanel({ theme }: ExportPanelProps) {
  const [format, setFormat] = useState<ExportFormat>("css");
  const [prefix, setPrefix] = useState("th");
  const [includePalettes, setIncludePalettes] = useState(true);
  const [systemFallback, setSystemFallback] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

  const result = useMemo(
    () =>
      exportTheme(theme, format, {
        prefix,
        includePalettes,
        includeSystemFallback: systemFallback,
      }),
    [theme, format, prefix, includePalettes, systemFallback],
  );

  const copy = () => {
    void copyText(result.content)
      .then(() => {
        setCopyState("copied");
        window.setTimeout(() => setCopyState("idle"), 1400);
      })
      .catch(() => {
        setCopyState("failed");
        window.setTimeout(() => setCopyState("idle"), 1800);
      });
  };

  return (
    <div className="exporter">
      <div className="export-formats" role="tablist" aria-label="Export format">
        {EXPORT_FORMATS.map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={format === item}
            className={format === item ? "is-active" : ""}
            onClick={() => setFormat(item)}
          >
            {EXPORT_LABELS[item]}
          </button>
        ))}
      </div>

      {format === "css" || format === "tailwind" ? (
        <div className="export-options">
          <label className="export-option">
            <span>Variable prefix</span>
            <input
              value={prefix}
              onChange={(event) => setPrefix(event.target.value.replace(/[^a-zA-Z0-9-_]/g, ""))}
              placeholder="th"
            />
          </label>
          <label className="export-check">
            <input
              type="checkbox"
              checked={includePalettes}
              onChange={(event) => setIncludePalettes(event.target.checked)}
            />
            Include 12-step palettes
          </label>
          <label className="export-check">
            <input
              type="checkbox"
              checked={systemFallback}
              onChange={(event) => setSystemFallback(event.target.checked)}
            />
            System dark fallback
          </label>
        </div>
      ) : null}

      <div className="export-meta">
        <code>{result.filename}</code>
        <span>{result.content.length.toLocaleString()} bytes</span>
        <div className="export-actions">
          <button type="button" className="panel-button" onClick={copy}>
            {copyState === "copied" ? "Copied" : copyState === "failed" ? "Copy failed" : "Copy"}
          </button>
          <button
            type="button"
            className="panel-button is-primary"
            onClick={() => downloadText(result.filename, result.content)}
          >
            Download
          </button>
        </div>
      </div>

      <pre className="export-code"><code>{result.content}</code></pre>

      <div className="export-note">
        <strong>Drop-in ready.</strong>
        <p>
          CSS and Tailwind exports are self-contained. Framework exports map the
          same semantic roles onto each library's token names.
        </p>
      </div>
    </div>
  );
}
