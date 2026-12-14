export function HeroSection({ isVisible, onEnterLab, onPulse, onScrollNext }) {
  return (
    <section id="chapter-1" className={`chapter chapter--hero${isVisible ? ' is-visible' : ''}`} data-chapter="0">
      <div className="chapter-inner hero-layout">
        <div className="hero-scrim">
          <div className="hero-eyebrow reveal-line">
            <span className="eyebrow-badge">INTERACTIVE WEBGL SCULPTURE · REAL-TIME GLSL</span>
          </div>

          <h1 className="hero-title">
            <span className="mask-line">
              <span className="mask-inner">Where Gravity</span>
            </span>
            <span className="mask-line">
              <span className="mask-inner">
                <em>Bends Light</em> Into
              </span>
            </span>
            <span className="mask-line">
              <span className="mask-inner">Living Form</span>
            </span>
          </h1>

          <p className="hero-subtitle reveal-fade">
            A kinetic astrolabe sculpted in real-time shaders, orbital titanium rings, and 320 refractive crystal
            shards. Scroll to choreograph the installation or touch the core to send light rippling through space.
          </p>

          <div className="hero-cta-row reveal-fade">
            <button type="button" className="cta-primary" data-cursor="OPEN LAB" onClick={onEnterLab}>
              <span>Enter Kinetic Atelier</span>
              <svg viewBox="0 0 20 20" width="16" height="16" fill="none">
                <path
                  d="M4 10H16M16 10L11 5M16 10L11 15"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button type="button" className="cta-secondary" data-cursor="PULSE" onClick={onPulse}>
              <span>Ignite Harmonic Core</span>
            </button>
          </div>
        </div>
      </div>

      <button type="button" className="scroll-cue" data-cursor="SCROLL" onClick={onScrollNext}>
        <span className="scroll-cue-text">SCROLL TO CHOREOGRAPH</span>
        <span className="scroll-cue-line">
          <span />
        </span>
      </button>
    </section>
  );
}
