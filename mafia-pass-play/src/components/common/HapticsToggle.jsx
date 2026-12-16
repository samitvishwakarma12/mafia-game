import { useHaptics } from "../../hooks/useHaptics";

function HapticsToggle({ compact = false }) {
  const { enabled, toggle } = useHaptics();

  return (
    <button
      type="button"
      className={`haptics-toggle ${enabled ? "is-on" : "is-off"} ${compact ? "is-compact" : ""}`}
      onClick={toggle}
      aria-pressed={enabled}
      title={enabled ? "Disable tactile haptics" : "Enable tactile haptics"}
    >
      <span className="haptics-dot" aria-hidden="true" />
      <span>{compact ? (enabled ? "Haptics" : "Muted") : `Haptics: ${enabled ? "On" : "Off"}`}</span>
    </button>
  );
}

export default HapticsToggle;
