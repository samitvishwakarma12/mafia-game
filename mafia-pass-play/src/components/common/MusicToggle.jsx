import { useMusic } from "../../hooks/useMusic";
import { triggerHaptic } from "../../utils/haptics";

function MusicToggle({ compact = false }) {
  const { enabled, toggle } = useMusic();

  return (
    <button
      type="button"
      className={`music-toggle ${enabled ? "is-on" : "is-off"} ${compact ? "is-compact" : ""}`}
      onClick={() => {
        triggerHaptic("tap");
        toggle();
      }}
      aria-pressed={enabled}
      title={enabled ? "Mute game music" : "Enable game music"}
    >
      <span className="music-icon" aria-hidden="true">
        {enabled ? "♪" : "✕"}
      </span>
      <span>{compact ? (enabled ? "Music" : "Muted") : `Music: ${enabled ? "On" : "Off"}`}</span>
    </button>
  );
}

export default MusicToggle;
