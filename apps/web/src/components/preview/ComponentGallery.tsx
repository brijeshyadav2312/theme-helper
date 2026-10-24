import { Icon } from "./Icons.js";

function Section({
  title,
  subtitle,
  children,
}: {
  readonly title: string;
  readonly subtitle: string;
  readonly children: React.ReactNode;
}) {
  return (
    <section className="cg-section" data-theme-role="surface-raised">
      <div className="cg-section-head" data-theme-role="surface">
        <h3>{title}</h3>
        <p>{subtitle}</p>
      </div>
      <div className="cg-section-body">{children}</div>
    </section>
  );
}

export function ComponentGallery() {
  return (
    <div className="cg" data-theme-role="background">
      <header className="cg-header">
        <p className="pa-eyebrow">Component gallery</p>
        <h2>Every element, checked</h2>
        <p>
          Resting, hover, focus, disabled, and semantic states rendered with the
          generated tokens.
        </p>
      </header>

      <Section title="Buttons" subtitle="Solid, outline, ghost, destructive, and loading.">
        <div className="cg-row">
          <button type="button" className="cg-btn cg-btn-primary">
            Primary action
            <Icon name="arrow" size={15} />
          </button>
          <button type="button" className="cg-btn cg-btn-secondary">Secondary</button>
          <button type="button" className="cg-btn cg-btn-outline">Outline</button>
          <button type="button" className="cg-btn cg-btn-ghost">Ghost</button>
          <button type="button" className="cg-btn cg-btn-danger">Delete</button>
          <button type="button" className="cg-btn cg-btn-primary" disabled>Disabled</button>
          <button type="button" className="cg-btn cg-btn-primary cg-btn-loading">
            <span className="cg-spinner" /> Saving
          </button>
          <button type="button" className="cg-btn cg-btn-icon" aria-label="Add">
            <Icon name="plus" size={16} />
          </button>
        </div>
      </Section>

      <Section title="Form controls" subtitle="Labels, hints, errors, and disabled fields.">
        <div className="cg-form-grid">
          <label className="cg-field">
            <span className="cg-label">Work email</span>
            <input defaultValue="brije@threadline.app" data-theme-role="input-bg" />
            <small className="cg-hint">We only use this for receipts.</small>
          </label>
          <label className="cg-field">
            <span className="cg-label">Search</span>
            <span className="cg-input-icon">
              <Icon name="search" size={15} />
              <input placeholder="Search projects…" data-theme-role="input-bg" />
            </span>
          </label>
          <label className="cg-field cg-field-error">
            <span className="cg-label">Workspace slug</span>
            <input defaultValue="thread line" aria-invalid="true" data-theme-role="input-bg" />
            <small className="cg-error">Use lowercase letters and hyphens only.</small>
          </label>
          <label className="cg-field">
            <span className="cg-label">Role</span>
            <select defaultValue="designer" data-theme-role="input-bg">
              <option value="designer">Product designer</option>
              <option value="engineer">Engineer</option>
              <option value="pm">Product manager</option>
            </select>
          </label>
          <label className="cg-field">
            <span className="cg-label">Notes</span>
            <textarea defaultValue="Ship the contrast audit before Friday." rows={3} data-theme-role="input-bg" />
          </label>
          <label className="cg-field cg-field-disabled">
            <span className="cg-label">Billing ID</span>
            <input defaultValue="cus_9f2a" disabled data-theme-role="input-bg" />
            <small className="cg-hint">Managed by your admin.</small>
          </label>
        </div>
      </Section>

      <Section title="Selection controls" subtitle="Checkboxes, radios, switches, and ranges.">
        <div className="cg-selection">
          <label className="cg-check"><input type="checkbox" defaultChecked /> Email digest</label>
          <label className="cg-check"><input type="checkbox" /> Weekly report</label>
          <label className="cg-check"><input type="radio" name="plan" defaultChecked /> Monthly plan</label>
          <label className="cg-check"><input type="radio" name="plan" /> Annual plan</label>
          <label className="cg-switch-row">
            <span>
              <strong>Two-factor auth</strong>
              <small>Require a code at sign-in</small>
            </span>
            <span className="cg-switch" role="switch" aria-checked="true" tabIndex={0}><span /></span>
          </label>
          <label className="cg-switch-row">
            <span>
              <strong>Public profile</strong>
              <small>Anyone can view your work</small>
            </span>
            <span className="cg-switch" role="switch" aria-checked="false" tabIndex={0}><span /></span>
          </label>
          <label className="cg-range">
            <span>Seats <small>8 of 20</small></span>
            <input type="range" defaultValue={8} min={1} max={20} />
          </label>
        </div>
      </Section>

      <Section title="Status" subtitle="Badges, alerts, and inline messages.">
        <div className="cg-row">
          <span className="cg-badge cg-badge-neutral">Draft</span>
          <span className="cg-badge cg-badge-accent">In review</span>
          <span className="cg-badge cg-badge-success">Shipped</span>
          <span className="cg-badge cg-badge-warning">At risk</span>
          <span className="cg-badge cg-badge-danger">Blocked</span>
          <span className="cg-badge cg-badge-info">Info</span>
        </div>
        <div className="cg-alerts">
          <div className="cg-alert cg-alert-success">
            <Icon name="check" size={16} />
            <span><strong>Saved.</strong> Your tokens are up to date.</span>
          </div>
          <div className="cg-alert cg-alert-warning">
            <Icon name="bell" size={16} />
            <span><strong>Heads up.</strong> Two projects are overdue.</span>
          </div>
          <div className="cg-alert cg-alert-danger">
            <Icon name="spark" size={16} />
            <span><strong>Deploy failed.</strong> Check the build logs.</span>
          </div>
          <div className="cg-alert cg-alert-info">
            <Icon name="spark" size={16} />
            <span><strong>New.</strong> Dark mode tokens are available.</span>
          </div>
        </div>
      </Section>

      <Section title="Navigation & data" subtitle="Tabs, breadcrumbs, progress, and loading.">
        <div className="cg-tabs" role="tablist">
          <button type="button" role="tab" aria-selected="true">Overview</button>
          <button type="button" role="tab" aria-selected="false">Members</button>
          <button type="button" role="tab" aria-selected="false">Billing</button>
          <button type="button" role="tab" aria-selected="false">Webhooks</button>
        </div>

        <div className="cg-data-grid">
          <div className="cg-metric">
            <span>Monthly revenue</span>
            <strong>$48,320</strong>
            <small className="cg-positive">+14.2% vs last month</small>
          </div>
          <div className="cg-progress-stack">
            <div>
              <span>Storage <small>64%</small></span>
              <div className="cg-progress"><span style={{ width: "64%" }} /></div>
            </div>
            <div>
              <span>Seats <small>40%</small></span>
              <div className="cg-progress"><span style={{ width: "40%" }} /></div>
            </div>
            <div>
              <span>API calls <small>86%</small></span>
              <div className="cg-progress cg-progress-warning"><span style={{ width: "86%" }} /></div>
            </div>
          </div>
          <div className="cg-skeletons" aria-label="Loading example">
            <div className="cg-skeleton-head" />
            <div className="cg-skeleton-line" />
            <div className="cg-skeleton-line short" />
            <div className="cg-skeleton-block" />
          </div>
        </div>
      </Section>

      <Section title="Code & tooltips" subtitle="Inline code, blocks, keyboard hints, and overlays.">
        <div className="cg-code-grid">
          <div className="cg-code">
            <div className="cg-code-head">
              <span>install.sh</span>
              <button type="button">Copy</button>
            </div>
            <pre><code>npx theme-helper generate --seed "#5b6cff"</code></pre>
          </div>
          <div className="cg-tooltip-demo">
            <span className="cg-tooltip-trigger">Hover for details</span>
            <div className="cg-tooltip" role="tooltip">
              Tokens are contrast-checked in both modes.
            </div>
            <p>Inline <code>--accent-contrast</code> resolves per mode.</p>
            <div className="cg-keys">
              <kbd>⌘</kbd><kbd>K</kbd>
              <span>to open the command menu</span>
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
}
