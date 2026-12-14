const CHAPTER_NAMES = ['GENESIS', 'GEOMETRY', 'EDITIONS', 'ATELIER LAB', 'ARCHIVE'];
const DOT_LABELS = ['01 Genesis', '02 Geometry', '03 Editions', '04 Atelier Lab', '05 Archive'];

export function HudOverlay({ activeChapter, scrollProgress, telemetry, onNavigate }) {
  return (
    <>
      {/* Left Live Telemetry HUD */}
      <aside className="hud-left" aria-hidden="true">
        <div className="hud-chapter">
          <span className="mono-accent">0{activeChapter + 1}</span>
          <span className="hud-divider">/</span>
          <span className="mono-muted">{CHAPTER_NAMES[activeChapter] || 'GENESIS'}</span>
        </div>
        <div className="hud-telemetry">
          <div className="telemetry-row">
            <span className="telemetry-key">AZM</span>
            <span className="telemetry-val">{telemetry.azm}°</span>
          </div>
          <div className="telemetry-row">
            <span className="telemetry-key">ELV</span>
            <span className="telemetry-val">{telemetry.elv}°</span>
          </div>
          <div className="telemetry-row">
            <span className="telemetry-key">FLUX</span>
            <span className="telemetry-val">{telemetry.flux}</span>
          </div>
          <div className="telemetry-row">
            <span className="telemetry-key">FPS</span>
            <span className="telemetry-val">{telemetry.fps}</span>
          </div>
        </div>
      </aside>

      {/* Right Chapter Progress Rail */}
      <aside className="hud-right" aria-label="Scroll progress">
        <div className="progress-rail">
          <div className="progress-rail-fill" style={{ height: `${(scrollProgress * 100).toFixed(2)}%` }} />
        </div>
        <div className="chapter-dots">
          {DOT_LABELS.map((label, idx) => (
            <button
              key={label}
              type="button"
              className={`chapter-dot${activeChapter === idx ? ' is-active' : ''}`}
              data-cursor={`0${idx + 1}`}
              aria-label={`Chapter ${label}`}
              onClick={() => onNavigate(idx)}
            >
              <span className="dot-tooltip">{label}</span>
            </button>
          ))}
        </div>
      </aside>

      {/* Subtle Interaction Hint (visible in Hero & Lab so it never collides with cards/footer) */}
      <div
        className={`interaction-hint${activeChapter === 0 || activeChapter === 3 ? ' is-shown' : ''}`}
        aria-hidden="true"
      >
        <span className="hint-icon">✦</span>
        <span>Click open canvas to shockwave · Drag to orbit</span>
      </div>
    </>
  );
}
