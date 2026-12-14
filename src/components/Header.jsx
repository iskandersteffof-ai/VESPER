const NAV_ITEMS = [
  { label: 'Genesis', cursor: '01' },
  { label: 'Geometry', cursor: '02' },
  { label: 'Editions', cursor: '03' },
  { label: 'Atelier', cursor: '04' },
  { label: 'Archive', cursor: '05' },
];

export function Header({ activeChapter, onNavigate, soundEnabled, onToggleSound, onPulse }) {
  return (
    <header className="site-header">
      <a
        href="#chapter-1"
        className="brand"
        data-cursor="TOP"
        onClick={(e) => {
          e.preventDefault();
          onNavigate(0);
        }}
      >
        <span className="brand-glyph" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
            <path d="M12 2L22 12L12 22L2 12L12 2Z" stroke="currentColor" strokeWidth="1.4" />
            <circle cx="12" cy="12" r="3" fill="currentColor" />
          </svg>
        </span>
        <span className="brand-text">VESPER</span>
        <span className="brand-tag">EXHIBITION 04</span>
      </a>

      <nav className="main-nav" aria-label="Chapters">
        {NAV_ITEMS.map((item, idx) => (
          <button
            key={item.label}
            type="button"
            className={`nav-link${activeChapter === idx ? ' is-active' : ''}`}
            data-cursor={item.cursor}
            onClick={() => onNavigate(idx)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="header-actions">
        <button
          id="btn-sound"
          className="pill-btn pill-btn--ghost"
          type="button"
          data-cursor="AUDIO"
          aria-pressed={soundEnabled}
          onClick={onToggleSound}
        >
          <span className="sound-bars" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </span>
          <span>{soundEnabled ? 'Sound: On' : 'Sound: Off'}</span>
        </button>
        <button
          id="btn-pulse-header"
          className="pill-btn pill-btn--accent"
          type="button"
          data-cursor="PULSE"
          onClick={onPulse}
        >
          <span className="pulse-dot" aria-hidden="true" />
          <span>Emit Pulse</span>
        </button>
      </div>
    </header>
  );
}
