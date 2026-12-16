import { useEffect } from "react";
import "./PreferencesModal.css";
import { useMusic } from "../../hooks/useMusic";
import { useHaptics } from "../../hooks/useHaptics";
import { usePreferences } from "../../hooks/usePreferences";
import { triggerHaptic } from "../../utils/haptics";

function SegmentedOption({ options, value, onChange, label }) {
  return (
    <div className="prefs-segmented" role="group" aria-label={label}>
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            className={`prefs-seg-btn ${active ? "is-active" : ""}`}
            aria-pressed={active}
            onClick={() => {
              triggerHaptic("select");
              onChange(opt.value);
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function PreferencesModal({ open, onClose }) {
  const { enabled: musicEnabled, toggle: toggleMusic } = useMusic();
  const {
    enabled: hapticsEnabled,
    vibrationEnabled,
    toggle: toggleHaptics,
    toggleVibration
  } = useHaptics();
  const { websiteStyle, hudStyle, setWebsiteStyle, setHudStyle } = usePreferences();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        triggerHaptic("tap");
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="prefs-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="prefs-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          triggerHaptic("tap");
          onClose();
        }
      }}
    >
      <div className="prefs-panel">
        <header className="prefs-header">
          <div>
            <span className="prefs-eyebrow">PREFERENCES</span>
            <h2 id="prefs-modal-title">Game &amp; Display Settings</h2>
          </div>
          <button
            type="button"
            className="prefs-close-btn"
            aria-label="Close settings"
            onClick={() => {
              triggerHaptic("tap");
              onClose();
            }}
          >
            ✕
          </button>
        </header>

        <div className="prefs-list">
          <div className="prefs-row">
            <div className="prefs-info">
              <strong>Music</strong>
              <span>Party, night, day &amp; victory themes</span>
            </div>
            <SegmentedOption
              label="Music"
              value={musicEnabled ? "on" : "off"}
              onChange={(val) => {
                if ((val === "on") !== musicEnabled) toggleMusic();
              }}
              options={[
                { value: "on", label: "On" },
                { value: "off", label: "Off" }
              ]}
            />
          </div>

          <div className="prefs-row">
            <div className="prefs-info">
              <strong>Haptics</strong>
              <span>Tactile audio &amp; visual micro-impulses</span>
            </div>
            <SegmentedOption
              label="Haptics"
              value={hapticsEnabled ? "on" : "off"}
              onChange={(val) => {
                if ((val === "on") !== hapticsEnabled) toggleHaptics();
              }}
              options={[
                { value: "on", label: "On" },
                { value: "off", label: "Off" }
              ]}
            />
          </div>

          <div className="prefs-row">
            <div className="prefs-info">
              <strong>Vibration</strong>
              <span>Device hardware vibration motor (mobile)</span>
            </div>
            <SegmentedOption
              label="Vibration"
              value={vibrationEnabled ? "on" : "off"}
              onChange={(val) => {
                if ((val === "on") !== vibrationEnabled) toggleVibration();
              }}
              options={[
                { value: "on", label: "On" },
                { value: "off", label: "Off" }
              ]}
            />
          </div>

          <div className="prefs-row">
            <div className="prefs-info">
              <strong>Website Style</strong>
              <span>Interactive 3D scene or lightweight backdrop</span>
            </div>
            <SegmentedOption
              label="Website Style"
              value={websiteStyle}
              onChange={setWebsiteStyle}
              options={[
                { value: "3d", label: "3D" },
                { value: "simple", label: "Simple" }
              ]}
            />
          </div>

          <div className="prefs-row">
            <div className="prefs-info">
              <strong>Game HUD Style</strong>
              <span>Multi-panel tactical HUD or simple card view</span>
            </div>
            <SegmentedOption
              label="Game HUD Style"
              value={hudStyle}
              onChange={setHudStyle}
              options={[
                { value: "complex", label: "Complex" },
                { value: "simple", label: "Simple" }
              ]}
            />
          </div>
        </div>

        <footer className="prefs-footer">
          <span className="prefs-note">Settings are saved automatically on this device.</span>
          <button
            type="button"
            className="prefs-done-btn"
            onClick={() => {
              triggerHaptic("confirm");
              onClose();
            }}
          >
            Done
          </button>
        </footer>
      </div>
    </div>
  );
}

export default PreferencesModal;
