export function ArchiveSection({ isVisible, onReturnZenith, onReplayIntro }) {
  return (
    <section id="chapter-5" className={`chapter chapter--epilogue${isVisible ? ' is-visible' : ''}`} data-chapter="4">
      <div className="chapter-inner epilogue-layout">
        <div className="epilogue-scrim">
          <div className="section-kicker reveal-fade">05 / PERMANENT EXHIBITION</div>
          <h2 className="epilogue-title">
            <span className="mask-line">
              <span className="mask-inner">Light Remembers</span>
            </span>
            <span className="mask-line">
              <span className="mask-inner">
                <em>Every Motion</em>
              </span>
            </span>
          </h2>
          <p className="epilogue-subtitle reveal-fade">
            Rendered entirely in real time with React, custom GLSL simplex displacement, thin-film iridescence,
            procedural studio PMREM reflections, and instanced spatial geometry.
          </p>

          <div className="epilogue-actions reveal-fade">
            <button type="button" className="cta-primary" data-cursor="ZENITH" onClick={onReturnZenith}>
              <span>Return to Zenith</span>
            </button>
            <button
              id="btn-replay-intro"
              type="button"
              className="cta-secondary"
              data-cursor="REPLAY"
              onClick={onReplayIntro}
            >
              <span>Replay Opening Curtain</span>
            </button>
          </div>

          <footer className="site-footer reveal-fade">
            <div className="footer-col">
              <span className="mono-label">INSTALLATION</span>
              <span>VESPER · Exhibition 04</span>
            </div>
            <div className="footer-col">
              <span className="mono-label">ENGINE</span>
              <span>React · Three.js · GLSL</span>
            </div>
            <div className="footer-col">
              <span className="mono-label">INTERACTION</span>
              <span>Scroll · Drag Orbit · Click Shockwave</span>
            </div>
          </footer>
        </div>
      </div>
    </section>
  );
}
