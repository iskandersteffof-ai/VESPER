const MORPH_OPTIONS = [
  { id: 'orrery', label: 'Orrery', cursor: 'ORRERY' },
  { id: 'torus', label: 'Torus', cursor: 'TORUS' },
  { id: 'helix', label: 'Helix', cursor: 'HELIX' },
  { id: 'matrix', label: 'Matrix', cursor: 'MATRIX' },
];

const PALETTE_OPTIONS = [
  { id: 'amber', label: 'Solar', swatch: 'swatch-amber', cursor: 'AMBER' },
  { id: 'cyan', label: 'Abyssal', swatch: 'swatch-cyan', cursor: 'CYAN' },
  { id: 'rose', label: 'Quartz', swatch: 'swatch-rose', cursor: 'ROSE' },
  { id: 'emerald', label: 'Borealis', swatch: 'swatch-emerald', cursor: 'EMERALD' },
];

export function AtelierLab({
  isVisible,
  morph,
  palette,
  turbulence,
  speed,
  bloom,
  expansion,
  wireframe,
  onMorphChange,
  onPaletteChange,
  onParamChange,
  onToggleWireframe,
  onPulse,
  onReset,
}) {
  return (
    <section id="chapter-4" className={`chapter chapter--lab${isVisible ? ' is-visible' : ''}`} data-chapter="3">
      <div className="chapter-inner lab-layout">
        <div className="lab-intro scrim-card">
          <div className="section-kicker reveal-fade">04 / INTERACTIVE ATELIER</div>
          <h2 className="section-title">
            <span className="mask-line">
              <span className="mask-inner">Sculpt The</span>
            </span>
            <span className="mask-line">
              <span className="mask-inner">
                <em>Live</em> Field
              </span>
            </span>
          </h2>
          <p className="section-body reveal-fade">
            Drag anywhere across the open viewport to inspect the sculpture from any angle, or tune the real-time
            shader parameters in the kinetic synthesizer.
          </p>
        </div>

        <div className="lab-console reveal-fade" aria-label="Interactive Three.js Controls">
          <div className="console-header">
            <span className="console-title">
              <span className="status-led" />
              KINETIC SYNTHESIZER
            </span>
            <button id="btn-reset-lab" className="console-reset" type="button" data-cursor="RESET" onClick={onReset}>
              Reset
            </button>
          </div>

          <div className="control-block">
            <span className="control-label">SHARD MORPHOLOGY</span>
            <div className="segmented-grid" role="group" aria-label="Morphology presets">
              {MORPH_OPTIONS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`seg-btn${morph === m.id ? ' is-active' : ''}`}
                  data-cursor={m.cursor}
                  onClick={() => onMorphChange(m.id)}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="control-block">
            <span className="control-label">LIGHT SPECTRUM</span>
            <div className="palette-pills" role="group" aria-label="Light palettes">
              {PALETTE_OPTIONS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`palette-btn${palette === p.id ? ' is-active' : ''}`}
                  data-cursor={p.cursor}
                  onClick={() => onPaletteChange(p.id)}
                >
                  <span className={`swatch-dot ${p.swatch}`} />
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="sliders-stack">
            <label className="slider-row">
              <div className="slider-head">
                <span>Core Turbulence</span>
                <span className="mono-val">{turbulence.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.05"
                max="1.35"
                step="0.01"
                value={turbulence}
                onChange={(e) => onParamChange('turbulence', parseFloat(e.target.value))}
              />
            </label>

            <label className="slider-row">
              <div className="slider-head">
                <span>Kinetic Tempo</span>
                <span className="mono-val">{speed.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="2.6"
                step="0.05"
                value={speed}
                onChange={(e) => onParamChange('speed', parseFloat(e.target.value))}
              />
            </label>

            <label className="slider-row">
              <div className="slider-head">
                <span>Bloom Halo</span>
                <span className="mono-val">{bloom.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="1.3"
                step="0.02"
                value={bloom}
                onChange={(e) => onParamChange('bloom', parseFloat(e.target.value))}
              />
            </label>

            <label className="slider-row">
              <div className="slider-head">
                <span>Orbit Expansion</span>
                <span className="mono-val">{expansion.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.65"
                max="1.85"
                step="0.02"
                value={expansion}
                onChange={(e) => onParamChange('expansion', parseFloat(e.target.value))}
              />
            </label>
          </div>

          <div className="console-footer">
            <button
              id="btn-wireframe"
              className="toggle-btn"
              type="button"
              aria-pressed={wireframe}
              data-cursor="MESH"
              onClick={onToggleWireframe}
            >
              <span>Lattice X-Ray</span>
            </button>
            <button id="btn-lab-pulse" className="action-btn" type="button" data-cursor="SHOCKWAVE" onClick={onPulse}>
              <span>Trigger Shockwave</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
