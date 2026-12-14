const EDITIONS = [
  {
    id: 'amber',
    morph: 'orrery',
    code: 'EDITION I · 580 NM',
    title: 'Solar Corona',
    desc: 'Molten champagne gold, obsidian titanium, and amber plasma veins.',
    swatchClass: 'swatch-amber',
  },
  {
    id: 'cyan',
    morph: 'torus',
    code: 'EDITION II · 485 NM',
    title: 'Abyssal Glass',
    desc: 'Bioluminescent ice cyan paired with deep midnight cobalt refraction.',
    swatchClass: 'swatch-cyan',
  },
  {
    id: 'rose',
    morph: 'helix',
    code: 'EDITION III · 610 NM',
    title: 'Velvet Quartz',
    desc: 'Iridescent rose-violet thin-film interference and copper speculars.',
    swatchClass: 'swatch-rose',
  },
  {
    id: 'emerald',
    morph: 'matrix',
    code: 'EDITION IV · 525 NM',
    title: 'Borealis Matrix',
    desc: 'Emerald aurora luminescence locked inside a crystalline lattice.',
    swatchClass: 'swatch-emerald',
  },
];

export function EditionsSection({ isVisible, palette, onSelectEdition }) {
  return (
    <section id="chapter-3" className={`chapter chapter--editions${isVisible ? ' is-visible' : ''}`} data-chapter="2">
      <div className="chapter-inner editions-layout">
        <div className="editions-header scrim-card">
          <div className="section-kicker reveal-fade">03 / CHROMATIC SIGNATURES</div>
          <h2 className="section-title">
            <span className="mask-line">
              <span className="mask-inner">Four Studies In</span>
            </span>
            <span className="mask-line">
              <span className="mask-inner">
                <em>Thin-Film</em> Refraction
              </span>
            </span>
          </h2>
          <p className="section-body reveal-fade">
            Select or hover an edition to shift the live shader dispersion, studio HDRI reflections, and harmonic
            resonance of the installation in real time.
          </p>
        </div>

        <div className="editions-grid reveal-fade">
          {EDITIONS.map((ed) => (
            <article
              key={ed.id}
              className={`edition-card${palette === ed.id ? ' is-selected' : ''}`}
              data-cursor="APPLY"
              tabIndex={0}
              onMouseEnter={() => onSelectEdition(ed.id, ed.morph, false)}
              onClick={() => onSelectEdition(ed.id, ed.morph, true)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectEdition(ed.id, ed.morph, true);
                }
              }}
            >
              <div className={`edition-swatch ${ed.swatchClass}`} />
              <div className="edition-meta">
                <span className="mono-label">{ed.code}</span>
                <h3>{ed.title}</h3>
                <p>{ed.desc}</p>
              </div>
              <span className="edition-arrow">↗</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
