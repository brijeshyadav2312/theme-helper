import { Icon } from "./Icons.js";

const FEATURES = [
  {
    icon: "spark",
    title: "One seed, full system",
    body: "Twelve-step ramps, semantic roles, and interaction states generated together.",
  },
  {
    icon: "check",
    title: "Contrast guaranteed",
    body: "APCA targets and WCAG 2.2 AA floors are enforced for every role pair.",
  },
  {
    icon: "chart",
    title: "Taste you can tune",
    body: "Personality presets shape chroma, neutrals, and lightness without guesswork.",
  },
] as const;

const TIERS = [
  {
    name: "Starter",
    price: "$0",
    note: "For side projects",
    features: ["1 workspace", "CSS + JSON export", "Community support"],
    cta: "Start free",
    featured: false,
  },
  {
    name: "Studio",
    price: "$24",
    note: "Per editor / month",
    features: ["Unlimited workspaces", "All framework exports", "Agent skill + CLI", "Priority support"],
    cta: "Start 14-day trial",
    featured: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    note: "For design systems teams",
    features: ["SSO and audit logs", "Private registry sync", "Dedicated onboarding"],
    cta: "Talk to sales",
    featured: false,
  },
];

export function MarketingPage() {
  return (
    <div className="mk" data-theme-role="background">
      <header className="mk-nav" data-theme-role="surface">
        <div className="mk-logo">
          <span>◈</span> Palette
        </div>
        <nav aria-label="Marketing navigation">
          <a href="#product">Product</a>
          <a href="#features">Features</a>
          <a href="#pricing">Pricing</a>
          <a href="#docs">Docs</a>
        </nav>
        <div className="mk-nav-actions">
          <button type="button" className="mk-btn mk-btn-ghost">Sign in</button>
          <button type="button" className="mk-btn mk-btn-primary">Get started</button>
        </div>
      </header>

      <section className="mk-hero" id="product">
        <span className="mk-pill">
          <Icon name="spark" size={14} /> New — agent-ready token export
        </span>
        <h1>
          Color systems that
          <span> hold up in production.</span>
        </h1>
        <p>
          Turn one brand color into a complete, accessible theme. Every button,
          badge, input, and chart series — in light and dark — with contrast you
          can audit.
        </p>
        <div className="mk-hero-actions">
          <button type="button" className="mk-btn mk-btn-primary mk-btn-lg">
            Generate a theme <Icon name="arrow" size={16} />
          </button>
          <button type="button" className="mk-btn mk-btn-outline mk-btn-lg">View the docs</button>
        </div>
        <div className="mk-proof">
          <span>Trusted by teams at</span>
          <strong>Northwind</strong>
          <strong>Lumen</strong>
          <strong>Acme</strong>
          <strong>Orbit</strong>
        </div>

        <div className="mk-window" data-theme-role="surface-raised">
          <div className="mk-window-bar" data-theme-role="surface-sunken">
            <i /><i /><i />
            <span>theme.palette.app</span>
          </div>
          <div className="mk-window-body">
            <aside>
              <div className="mk-mini-brand"><span /> Palette</div>
              {["Overview", "Surfaces", "Contrast", "Tokens"].map((item, index) => (
                <span key={item} className={index === 0 ? "is-active" : ""}>{item}</span>
              ))}
            </aside>
            <div className="mk-mini-main">
              <div className="mk-mini-head">
                <div>
                  <small>Semantic roles</small>
                  <strong>Indigo / precise</strong>
                </div>
                <span className="mk-mini-score">100 · AA</span>
              </div>
              <div className="mk-mini-cards">
                {["Background", "Surface", "Accent", "Danger"].map((label, index) => (
                  <div key={label} className={`mk-mini-card mk-tone-${index + 1}`}>
                    <span>{label}</span>
                    <small>checked</small>
                  </div>
                ))}
              </div>
              <div className="mk-mini-rows">
                {[72, 54, 86, 44].map((width, index) => (
                  <div key={index}>
                    <span style={{ width: `${width}%` }} />
                    <small>{["--text", "--accent", "--success", "--border"][index]}</small>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mk-features" id="features">
        {FEATURES.map((feature) => (
          <article key={feature.title}>
            <span className="mk-feature-icon"><Icon name={feature.icon} size={18} /></span>
            <h3>{feature.title}</h3>
            <p>{feature.body}</p>
          </article>
        ))}
      </section>

      <section className="mk-quote">
        <blockquote>
          “We replaced three spreadsheets and a week of QA with one export. The
          dark theme passed review on the first try.”
        </blockquote>
        <div>
          <span className="mk-quote-avatar">AK</span>
          <span>
            <strong>Ava Kim</strong>
            <small>Design systems lead, Northwind</small>
          </span>
        </div>
      </section>

      <section className="mk-pricing" id="pricing">
        <div className="mk-pricing-head">
          <span className="mk-pill">Pricing</span>
          <h2>Start free. Scale when the system does.</h2>
          <p>Every plan includes light and dark modes with contrast auditing.</p>
        </div>
        <div className="mk-tiers">
          {TIERS.map((tier) => (
            <article key={tier.name} className={`mk-tier ${tier.featured ? "is-featured" : ""}`} data-theme-role="surface-raised">
              {tier.featured ? <span className="mk-tier-flag">Most popular</span> : null}
              <h3>{tier.name}</h3>
              <p className="mk-price">{tier.price}<small>{tier.note}</small></p>
              <ul>
                {tier.features.map((feature) => (
                  <li key={feature}><Icon name="check" size={14} /> {feature}</li>
                ))}
              </ul>
              <button
                type="button"
                className={`mk-btn mk-btn-lg ${tier.featured ? "mk-btn-primary" : "mk-btn-outline"}`}
              >
                {tier.cta}
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="mk-cta" id="docs">
        <div>
          <h2>Ship the theme, not the contrast tickets.</h2>
          <p>Generate your first system in under a minute.</p>
        </div>
        <button type="button" className="mk-btn mk-btn-primary mk-btn-lg">
          Open the generator <Icon name="arrow" size={16} />
        </button>
      </section>

      <footer className="mk-footer">
        <div className="mk-logo"><span>◈</span> Palette</div>
        <p>Accessible color infrastructure for product teams.</p>
        <div className="mk-footer-links">
          <a href="#product">Product</a>
          <a href="#pricing">Pricing</a>
          <a href="#docs">Docs</a>
          <a href="#privacy">Privacy</a>
        </div>
        <small>© 2026 Palette Systems. All rights reserved.</small>
      </footer>
    </div>
  );
}
