import { useRef, useState } from "react";
import { triggerHaptic } from "../../utils/haptics";

function TiltRoleCard({ role, portrait, symbol, teamLabel, categoryLabel }) {
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const [flipped, setFlipped] = useState(false);

  const handlePointerMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 16,
      ry: (px - 0.5) * 18,
      gx: px * 100,
      gy: py * 100
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  const handleToggleFlip = () => {
    triggerHaptic(flipped ? "tap" : "reveal");
    setFlipped((prev) => !prev);
  };

  return (
    <div
      ref={cardRef}
      className={`tilt-card-outer ${role.team}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleToggleFlip}
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleToggleFlip();
        }
      }}
      style={{
        "--rx": `${tilt.rx.toFixed(2)}deg`,
        "--ry": `${tilt.ry.toFixed(2)}deg`,
        "--gx": `${tilt.gx.toFixed(1)}%`,
        "--gy": `${tilt.gy.toFixed(1)}%`
      }}
    >
      <div className={`tilt-card-inner ${flipped ? "is-flipped" : ""}`}>
        <div className="tilt-card-face tilt-card-front">
          <div className="tilt-card-sheen" />
          <div className="tilt-card-top">
            <div className="tilt-card-badges">
              <span className={`tilt-team-pill ${role.team}`}>{teamLabel}</span>
              {categoryLabel && (
                <span className="tilt-category-pill">{categoryLabel}</span>
              )}
            </div>
            {symbol && <img src={symbol} alt="" className="tilt-symbol-mini" />}
          </div>
          <div className="tilt-portrait-wrap">
            {portrait && <img src={portrait} alt={role.name} className="tilt-portrait-img" />}
          </div>
          <div className="tilt-card-meta">
            <h3>{role.name}</h3>
            <span className="tilt-flip-hint">Tap to inspect dossier ↻</span>
          </div>
        </div>

        <div className="tilt-card-face tilt-card-back">
          <div className="tilt-card-sheen" />
          <div className="tilt-card-top">
            <span className={`tilt-team-pill ${role.team}`}>{role.name}</span>
            {categoryLabel && (
              <span className="tilt-category-pill">{categoryLabel}</span>
            )}
          </div>
          <p className="tilt-back-desc">{role.description}</p>
          <div className="tilt-back-ability">
            <span>{role.action ? "NIGHT ABILITY" : "PASSIVE TRAIT"}</span>
            <strong>{role.action ? role.action.label : "Always Active"}</strong>
            <p>
              {role.action
                ? role.action.description
                : "Triggers automatically without selecting a night target."}
            </p>
          </div>
          <span className="tilt-flip-hint">Tap to flip back ↻</span>
        </div>
      </div>
    </div>
  );
}

export default TiltRoleCard;
