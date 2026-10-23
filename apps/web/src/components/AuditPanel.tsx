import type { AuditReport } from "@theme-helper/audit";
import type { ThemeIR } from "@theme-helper/theme-ir";

interface AuditPanelProps {
  readonly report: AuditReport;
  readonly theme: ThemeIR;
}

const SEVERITY_ORDER = ["error", "warning", "info"] as const;

export function AuditPanel({ report, theme }: AuditPanelProps) {
  return (
    <div className="audit">
      <div className="audit-score">
        <div className={`audit-ring ${report.passed ? "is-pass" : "is-fail"}`}>
          <span>{report.score.toFixed(1)}</span>
          <small>/ 100</small>
        </div>
        <div>
          <h3>{report.passed ? "Contrast contract satisfied" : "Contrast issues found"}</h3>
          <p>
            {report.counts.error} errors · {report.counts.warning} warnings ·{" "}
            {report.counts.info} notes
          </p>
          <span className="audit-seed">
            seed {theme.config.seed} · {theme.config.personality} · contrast {theme.config.contrast}
          </span>
        </div>
      </div>

      <div className="audit-modes">
        {(["light", "dark"] as const).map((mode) => {
          const summary = report.modes[mode];
          return (
            <div key={mode} className="audit-mode">
              <div className="audit-mode-head">
                <span>{mode}</span>
                <strong>{summary.score}%</strong>
              </div>
              <div className="audit-bar">
                <span style={{ width: `${summary.score}%` }} />
              </div>
              <small>
                {summary.passed} of {summary.total} role pairs pass
              </small>
            </div>
          );
        })}
      </div>

      <div className="audit-rules">
        <div className="audit-rules-head">
          <h3>Issues</h3>
          <span>
            {report.issues.length === 0 ? "No issues" : `${report.issues.length} total`}
          </span>
        </div>

        {report.issues.length === 0 ? (
          <div className="audit-empty">
            <strong>All checks passed.</strong>
            <p>
              Every text, border, control, status, chart, and overlay pair meets
              its APCA target and the WCAG AA floor in both modes.
            </p>
          </div>
        ) : (
          <div className="audit-issue-list">
            {[...report.issues]
              .sort(
                (a, b) =>
                  SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity),
              )
              .map((issue, index) => (
                <article key={`${issue.code}-${index}`} className={`audit-issue is-${issue.severity}`}>
                  <span className="audit-severity">{issue.severity}</span>
                  <div>
                    <strong>{issue.code}</strong>
                    <p>{issue.message}</p>
                    {issue.mode || issue.role ? (
                      <small>
                        {[issue.mode, issue.role].filter(Boolean).join(" · ")}
                      </small>
                    ) : null}
                  </div>
                </article>
              ))}
          </div>
        )}
      </div>

      <div className="audit-notes">
        <h3>How this is checked</h3>
        <ul>
          <li>APCA targets scale with the contrast control, capped at Lc 82 for tinted surfaces.</li>
          <li>WCAG 2.2 AA ratios remain a hard floor: 4.5:1 for text, 3:1 for UI and borders.</li>
          <li>Palette ladders are checked for monotonic lightness, valid gamut, and duplicate steps.</li>
          <li>Disabled text is exempt from WCAG but still requires a visible APCA floor.</li>
        </ul>
      </div>
    </div>
  );
}
