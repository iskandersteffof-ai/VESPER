import { useEffect, useRef, useState } from 'react';

const PREVIEW_MORPHS = [
  { id: 'orrery', label: 'Orrery' },
  { id: 'torus', label: 'Astral Torus' },
  { id: 'helix', label: 'Helix Vortex' },
];

export function GeometrySection({ isVisible, morph, onMorphChange }) {
  const [counts, setCounts] = useState({ shards: 320, motes: 2600, gimbals: 4 });
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (!isVisible || hasAnimatedRef.current) return;

    let start = null;
    const duration = 900;
    let rafId = null;
    let completed = false;

    const tick = (now) => {
      if (start === null) start = now;
      const p = Math.max(0, Math.min(1, (now - start) / duration));
      const eased = 1 - Math.pow(1 - p, 3);
      setCounts({
        shards: Math.round(320 * eased),
        motes: Math.round(2600 * eased),
        gimbals: Math.max(1, Math.round(4 * eased)),
      });
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        completed = true;
        hasAnimatedRef.current = true;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      if (completed) hasAnimatedRef.current = true;
    };
  }, [isVisible]);

  return (
    <section id="chapter-2" className={`chapter chapter--split${isVisible ? ' is-visible' : ''}`} data-chapter="1">
      <div className="chapter-inner split-left">
        <div className="section-kicker reveal-fade">02 / SPATIAL CHOREOGRAPHY</div>
        <h2 className="section-title">
          <span className="mask-line">
            <span className="mask-inner">Precision Rings</span>
          </span>
          <span className="mask-line">
            <span className="mask-inner">
              In <em>Harmonic</em>
            </span>
          </span>
          <span className="mask-line">
            <span className="mask-inner">Suspension</span>
          </span>
        </h2>
        <p className="section-body reveal-fade">
          Inspired by Renaissance armillary spheres and contemporary kinetic architecture, four counter-rotating gimbals
          suspend an oscillating plasma core. As your scroll deepens, the crystalline constellation expands into an
          orbital wave.
        </p>

        <div className="metrics-grid reveal-fade">
          <div className="metric-card">
            <span className="metric-num">{counts.shards}</span>
            <span className="metric-desc">Instanced Crystal Shards</span>
          </div>
          <div className="metric-card">
            <span className="metric-num">{counts.motes.toLocaleString('en-US')}</span>
            <span className="metric-desc">Volumetric Light Motes</span>
          </div>
          <div className="metric-card">
            <span className="metric-num">{`0${counts.gimbals}`}</span>
            <span className="metric-desc">Kinetic Gimbal Assemblies</span>
          </div>
        </div>

        <div className="quick-morph-bar reveal-fade">
          <span className="mono-label">PREVIEW FORM:</span>
          {PREVIEW_MORPHS.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`chip-btn${morph === m.id ? ' is-active' : ''}`}
              data-cursor="MORPH"
              onClick={() => onMorphChange(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
