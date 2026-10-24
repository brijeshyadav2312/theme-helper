import { Icon } from "./Icons.js";

interface NavItem {
  readonly icon: "grid" | "folder" | "users" | "chart" | "settings";
  readonly label: string;
  readonly active?: boolean;
}

const NAV: readonly NavItem[] = [
  { icon: "grid", label: "Overview", active: true },
  { icon: "folder", label: "Projects" },
  { icon: "users", label: "Team" },
  { icon: "chart", label: "Reports" },
  { icon: "settings", label: "Settings" },
];

const STATS = [
  { label: "Active projects", value: "24", delta: "+12.4%", tone: "success" },
  { label: "Tasks completed", value: "1,284", delta: "+8.1%", tone: "success" },
  { label: "Avg. cycle time", value: "2.4d", delta: "−0.6d", tone: "success" },
  { label: "Overdue", value: "7", delta: "+2", tone: "danger" },
] as const;

const CHART = [
  { label: "Mon", value: 42 },
  { label: "Tue", value: 58 },
  { label: "Wed", value: 46 },
  { label: "Thu", value: 74 },
  { label: "Fri", value: 66 },
  { label: "Sat", value: 32 },
  { label: "Sun", value: 24 },
];

const ACTIVITY = [
  { initials: "AK", name: "Ava Kim", action: "shipped the billing migration", time: "12m", tone: "success" },
  { initials: "MR", name: "Miles Reed", action: "commented on API limits", time: "48m", tone: "info" },
  { initials: "SJ", name: "Sana Joshi", action: "moved 3 tasks to review", time: "1h", tone: "accent" },
  { initials: "LN", name: "Leo Novak", action: "flagged a release blocker", time: "2h", tone: "danger" },
];

const ROWS = [
  { name: "Design system v2", owner: "Ava Kim", status: "On track", progress: 78, due: "Oct 28" },
  { name: "Billing migration", owner: "Miles Reed", status: "At risk", progress: 54, due: "Nov 02" },
  { name: "Mobile onboarding", owner: "Sana Joshi", status: "On track", progress: 91, due: "Oct 30" },
  { name: "Search relevance", owner: "Leo Novak", status: "Blocked", progress: 23, due: "Nov 11" },
];

function statusClass(status: string): string {
  if (status === "At risk") return "pa-badge pa-badge-warning";
  if (status === "Blocked") return "pa-badge pa-badge-danger";
  return "pa-badge pa-badge-success";
}

export function SampleApp() {
  return (
    <div className="pa" data-theme-role="background">
      <aside className="pa-sidebar" data-theme-role="surface-sunken">
        <div className="pa-brand">
          <span className="pa-brand-mark">T</span>
          <span>Threadline</span>
        </div>

        <nav className="pa-nav" aria-label="Sample app navigation">
          {NAV.map((item) => (
            <button
              key={item.label}
              type="button"
              className={`pa-nav-item ${item.active ? "is-active" : ""}`}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
              {item.label === "Projects" ? <span className="pa-nav-count">12</span> : null}
            </button>
          ))}
        </nav>

        <div className="pa-upgrade" data-theme-role="surface">
          <span className="pa-upgrade-icon">
            <Icon name="spark" size={16} />
          </span>
          <strong>Pro trial</strong>
          <p>18 days left. Unlock unlimited boards.</p>
          <button type="button" className="pa-btn pa-btn-accent pa-btn-sm">
            Upgrade
          </button>
        </div>

        <div className="pa-user">
          <span className="pa-avatar">BR</span>
          <span className="pa-user-meta">
            <strong>Brije R.</strong>
            <small>brije@threadline.app</small>
          </span>
        </div>
      </aside>

      <div className="pa-main">
        <header className="pa-topbar">
          <div>
            <p className="pa-eyebrow">Workspace / Overview</p>
            <h2>Good morning, Brije</h2>
            <p className="pa-subtitle">Here is what moved while you were away.</p>
          </div>
          <div className="pa-topbar-actions">
            <label className="pa-search" data-theme-role="input-bg">
              <Icon name="search" size={15} />
              <input placeholder="Search anything…" aria-label="Search" />
              <kbd>⌘K</kbd>
            </label>
            <button type="button" className="pa-btn pa-btn-ghost pa-icon-btn" aria-label="Notifications">
              <Icon name="bell" size={17} />
              <span className="pa-dot" />
            </button>
            <button type="button" className="pa-btn pa-btn-outline">
              Invite
            </button>
            <button type="button" className="pa-btn pa-btn-accent">
              <Icon name="plus" size={15} />
              New project
            </button>
          </div>
        </header>

        <div className="pa-stats">
          {STATS.map((stat) => (
            <article key={stat.label} className="pa-stat" data-theme-role="surface-raised">
              <p>{stat.label}</p>
              <div className="pa-stat-value">
                <strong>{stat.value}</strong>
                <span className={`pa-delta pa-delta-${stat.tone}`}>{stat.delta}</span>
              </div>
              <span className="pa-spark" aria-hidden="true">
                {[38, 52, 44, 61, 57, 72, 68].map((height, index) => (
                  <i key={index} style={{ height: `${height}%` }} />
                ))}
              </span>
            </article>
          ))}
        </div>

        <div className="pa-grid">
          <section className="pa-card" data-theme-role="surface-raised">
            <div className="pa-card-head">
              <div>
                <h3>Throughput</h3>
                <p>Completed tasks per day</p>
              </div>
              <div className="pa-segment">
                <button type="button" className="is-active">Week</button>
                <button type="button">Month</button>
              </div>
            </div>
            <div className="pa-chart">
              <div className="pa-chart-grid" aria-hidden="true">
                {[0, 1, 2, 3].map((line) => <span key={line} />)}
              </div>
              <div className="pa-bars">
                {CHART.map((bar, index) => (
                  <div key={bar.label} className="pa-bar-col">
                    <div className="pa-bar-track">
                      <span
                        className="pa-bar"
                        style={{
                          height: `${bar.value}%`,
                          background: index === 3 ? "var(--pv-chart-1)" : "var(--pv-chart-2)",
                        }}
                      />
                    </div>
                    <small>{bar.label}</small>
                  </div>
                ))}
              </div>
            </div>
            <div className="pa-legend">
              <span><i style={{ background: "var(--pv-chart-1)" }} /> Shipped</span>
              <span><i style={{ background: "var(--pv-chart-2)" }} /> In review</span>
              <span className="pa-legend-note">+18% vs last week</span>
            </div>
          </section>

          <section className="pa-card" data-theme-role="surface-raised">
            <div className="pa-card-head">
              <div>
                <h3>Recent activity</h3>
                <p>Across 8 projects</p>
              </div>
              <button type="button" className="pa-link">View all</button>
            </div>
            <ul className="pa-activity">
              {ACTIVITY.map((item) => (
                <li key={item.name}>
                  <span className={`pa-avatar pa-avatar-${item.tone}`}>{item.initials}</span>
                  <span className="pa-activity-text">
                    <strong>{item.name}</strong> {item.action}
                    <small>{item.time} ago</small>
                  </span>
                </li>
              ))}
            </ul>
            <div className="pa-callout">
              <Icon name="spark" size={15} />
              <span>Two projects need a status update today.</span>
              <button type="button" className="pa-link">Review</button>
            </div>
          </section>
        </div>

        <div className="pa-grid pa-grid-aside">
          <section className="pa-card pa-table-card" data-theme-role="surface-raised">
            <div className="pa-card-head">
              <div>
                <h3>Priority projects</h3>
                <p>Sorted by due date</p>
              </div>
              <button type="button" className="pa-btn pa-btn-outline pa-btn-sm">Filter</button>
            </div>
            <table className="pa-table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Owner</th>
                  <th>Status</th>
                  <th>Progress</th>
                  <th>Due</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((row) => (
                  <tr key={row.name}>
                    <td><strong>{row.name}</strong></td>
                    <td>{row.owner}</td>
                    <td><span className={statusClass(row.status)}>{row.status}</span></td>
                    <td>
                      <span className="pa-progress">
                        <span style={{ width: `${row.progress}%` }} />
                      </span>
                      <small>{row.progress}%</small>
                    </td>
                    <td>{row.due}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="pa-card" data-theme-role="surface-raised">
            <div className="pa-card-head">
              <div>
                <h3>Quick task</h3>
                <p>Draft and assign</p>
              </div>
            </div>
            <form
              className="pa-form"
              onSubmit={(event) => event.preventDefault()}
            >
              <label className="pa-field">
                <span>Title</span>
                <input defaultValue="Audit token contrast" />
              </label>
              <label className="pa-field">
                <span>Assignee</span>
                <select defaultValue="ava">
                  <option value="ava">Ava Kim</option>
                  <option value="miles">Miles Reed</option>
                  <option value="sana">Sana Joshi</option>
                </select>
              </label>
              <div className="pa-field">
                <span>Priority</span>
                <div className="pa-choice">
                  <button type="button" className="is-active">Normal</button>
                  <button type="button">High</button>
                  <button type="button">Urgent</button>
                </div>
              </div>
              <label className="pa-field">
                <span>Estimate <small>5 pts</small></span>
                <input type="range" defaultValue={5} min={1} max={8} />
              </label>
              <div className="pa-toggle-row">
                <span>
                  <strong>Notify watchers</strong>
                  <small>Send an update on status changes</small>
                </span>
                <span className="pa-switch" role="switch" aria-checked="true" tabIndex={0}>
                  <span />
                </span>
              </div>
              <div className="pa-form-actions">
                <button type="button" className="pa-btn pa-btn-outline">Cancel</button>
                <button type="submit" className="pa-btn pa-btn-accent">Create task</button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
