import { useEffect, useMemo, useState } from "react";
import { PERSONALITY_PROFILES, canvasSwatches } from "@theme-helper/color-engine";
import { DARK_STRATEGIES, PERSONALITIES, type DarkStrategy } from "@theme-helper/theme-ir";
import {
  CANVAS_OPTIONS,
  DARK_STRATEGY_LABELS,
  DEFAULT_SETTINGS,
  PRESETS,
  isHex,
  type Settings,
} from "../lib/settings.js";

interface ControlsProps {
  readonly settings: Settings;
  readonly onChange: (patch: Partial<Settings>) => void;
  readonly onReset: () => void;
}

interface RangeFieldProps {
  readonly label: string;
  readonly value: number;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly display: string;
  readonly disabled?: boolean;
  readonly onChange: (value: number) => void;
}

function RangeField({
  label,
  value,
  min,
  max,
  step,
  display,
  disabled,
  onChange,
}: RangeFieldProps) {
  return (
    <label className="field range-field">
      <span className="field-label">
        {label}
        <span className="field-value">{display}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

export function Controls({ settings, onChange, onReset }: ControlsProps) {
  const [hexDraft, setHexDraft] = useState(settings.seed);
  const [error, setError] = useState<string | null>(null);
  const canvasPreview = useMemo(
    () =>
      canvasSwatches({
        seed: settings.seed,
        personality: settings.personality,
        contrast: settings.contrast,
        darkStrategy: settings.darkStrategy,
        radius: settings.radius,
        canvas: settings.canvas,
        neutralTint: settings.neutralTint,
        accentHueShift: settings.accentHueShift,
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
    ],
  );

  useEffect(() => {
    setHexDraft(settings.seed);
    setError(null);
  }, [settings.seed]);

  const commitHex = () => {
    const value = hexDraft.trim();
    if (isHex(value)) {
      onChange({ seed: value.toLowerCase() });
      setError(null);
    } else {
      setError("Use a 6-digit hex color.");
      setHexDraft(settings.seed);
    }
  };

  return (
    <aside className="controls" aria-label="Theme controls">
      <div className="controls-scroll">
        <section className="control-section">
          <div className="section-heading">
            <h2>Brand</h2>
            <button
              type="button"
              className="text-button"
              onClick={onReset}
              title="Reset all theme settings"
            >
              Reset all
            </button>
          </div>

          <div className={`seed-row ${error ? "has-error" : ""}`}>
            <label className="seed-swatch" title="Pick a brand color">
              <input
                type="color"
                value={settings.seed}
                onChange={(event) => onChange({ seed: event.target.value })}
                aria-label="Brand color picker"
              />
              <span style={{ background: settings.seed }} />
            </label>
            <input
              className="seed-input"
              value={hexDraft}
              spellCheck={false}
              aria-label="Brand hex color"
              onChange={(event) => setHexDraft(event.target.value)}
              onBlur={commitHex}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.currentTarget.blur();
                }
              }}
            />
          </div>
          {error ? <p className="field-error">{error}</p> : null}

          <div className="presets" role="group" aria-label="Color presets">
            {PRESETS.map((preset) => (
              <button
                key={preset.seed}
                type="button"
                className={`preset ${settings.seed === preset.seed ? "is-active" : ""}`}
                onClick={() => onChange({ seed: preset.seed })}
                title={preset.name}
                aria-label={`${preset.name} ${preset.seed}`}
              >
                <span style={{ background: preset.seed }} />
              </button>
            ))}
          </div>

          <div className="brand-hue">
            <RangeField
              label="Accent hue"
              value={settings.accentHueShift}
              min={-60}
              max={60}
              step={1}
              display={`${settings.accentHueShift}°`}
              onChange={(accentHueShift) => onChange({ accentHueShift })}
            />
          </div>
        </section>

        <section className="control-section">
          <div className="section-heading">
            <h2>Canvas</h2>
            <button
              type="button"
              className="text-button"
              onClick={() =>
                onChange({
                  canvas: DEFAULT_SETTINGS.canvas,
                  neutralTint: DEFAULT_SETTINGS.neutralTint,
                })
              }
            >
              Reset
            </button>
          </div>
          <div className="canvas-options" role="group" aria-label="Canvas presets">
            {CANVAS_OPTIONS.map((option) => {
              const swatch = canvasPreview[option.id];
              const active = settings.canvas === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  className={`canvas-option ${active ? "is-active" : ""}`}
                  onClick={() => onChange({ canvas: option.id })}
                  aria-pressed={active}
                  title={`${option.label}: ${option.hint}`}
                >
                  <span className="canvas-swatch" aria-hidden="true">
                    <span style={{ background: swatch.light }} />
                    <span style={{ background: swatch.dark }} />
                  </span>
                  <span className="canvas-copy">
                    <span className="canvas-name">{option.label}</span>
                    <span className="canvas-hint">{option.hint}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <RangeField
            label="Strength"
            value={settings.neutralTint}
            min={0}
            max={1}
            step={0.01}
            display={
              settings.canvas === "neutral"
                ? "Off"
                : `${Math.round(settings.neutralTint * 100)}%`
            }
            disabled={settings.canvas === "neutral"}
            onChange={(neutralTint) => onChange({ neutralTint })}
          />
          <p className="field-note">
            {settings.canvas === "neutral"
              ? "Neutral keeps surfaces achromatic. Pick another canvas to use strength."
              : "Strength scales the canvas hue. Auto follows the brand hue; achromatic brands stay neutral. Text and control contrast are recalculated at every level."}
          </p>
        </section>

        <section className="control-section">
          <div className="section-heading">
            <h2>Taste</h2>
          </div>
          <div className="personality-grid">
            {PERSONALITIES.map((personality) => {
              const profile = PERSONALITY_PROFILES[personality];
              return (
                <button
                  key={personality}
                  type="button"
                  className={`personality ${settings.personality === personality ? "is-active" : ""}`}
                  onClick={() => onChange({ personality })}
                  title={profile.description}
                >
                  <span className="personality-name">{profile.label}</span>
                  <span className="personality-hint">{profile.description}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="control-section">
          <div className="section-heading">
            <h2>Contrast</h2>
            <span className="section-hint">APCA + WCAG</span>
          </div>
          <RangeField
            label="Intensity"
            value={settings.contrast}
            min={0}
            max={100}
            step={1}
            display={`${settings.contrast}`}
            onChange={(contrast) => onChange({ contrast })}
          />
          <p className="field-note">
            Higher values push foregrounds further from their surfaces. WCAG AA 4.5:1
            stays enforced at every level.
          </p>
        </section>

        <section className="control-section">
          <div className="section-heading">
            <h2>Dark mode</h2>
          </div>
          <div className="strategy-list">
            {DARK_STRATEGIES.map((strategy: DarkStrategy) => {
              const meta = DARK_STRATEGY_LABELS[strategy];
              return (
                <button
                  key={strategy}
                  type="button"
                  className={`strategy ${settings.darkStrategy === strategy ? "is-active" : ""}`}
                  onClick={() => onChange({ darkStrategy: strategy })}
                >
                  <span className="strategy-radio" aria-hidden="true" />
                  <span>
                    <strong>{meta.label}</strong>
                    <small>{meta.hint}</small>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="control-section">
          <div className="section-heading">
            <h2>Shape</h2>
            <button
              type="button"
              className="text-button"
              onClick={() => onChange({ radius: DEFAULT_SETTINGS.radius })}
            >
              Reset
            </button>
          </div>
          <RangeField
            label="Radius"
            value={settings.radius}
            min={0}
            max={24}
            step={1}
            display={`${settings.radius}px`}
            onChange={(radius) => onChange({ radius })}
          />
        </section>

      </div>
    </aside>
  );
}
