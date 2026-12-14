import { useCallback, useEffect, useRef, useState } from 'react';
import { applyCssPalette } from './webgl/palettes.js';
import { SoundEngine } from './audio/SoundEngine.js';
import { ThreeViewport } from './components/ThreeViewport.jsx';
import { CustomCursor } from './components/CustomCursor.jsx';
import { Preloader } from './components/Preloader.jsx';
import { Header } from './components/Header.jsx';
import { HudOverlay } from './components/HudOverlay.jsx';
import { HeroSection } from './components/HeroSection.jsx';
import { GeometrySection } from './components/GeometrySection.jsx';
import { EditionsSection } from './components/EditionsSection.jsx';
import { AtelierLab } from './components/AtelierLab.jsx';
import { ArchiveSection } from './components/ArchiveSection.jsx';

const DEFAULT_PARAMS = {
  morph: 'orrery',
  palette: 'amber',
  turbulence: 0.42,
  speed: 1.0,
  bloom: 0.48,
  expansion: 1.0,
  wireframe: false,
};

export function App() {
  const viewportRef = useRef(null);
  const soundRef = useRef(null);

  if (!soundRef.current) {
    soundRef.current = new SoundEngine();
  }

  const [preloaderKey, setPreloaderKey] = useState(0);
  const [introDone, setIntroDone] = useState(false);

  const [activeChapter, setActiveChapter] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [visibleChapters, setVisibleChapters] = useState(() => new Set());

  const [morph, setMorph] = useState(DEFAULT_PARAMS.morph);
  const [palette, setPalette] = useState(DEFAULT_PARAMS.palette);
  const [turbulence, setTurbulence] = useState(DEFAULT_PARAMS.turbulence);
  const [speed, setSpeed] = useState(DEFAULT_PARAMS.speed);
  const [bloom, setBloom] = useState(DEFAULT_PARAMS.bloom);
  const [expansion, setExpansion] = useState(DEFAULT_PARAMS.expansion);
  const [wireframe, setWireframe] = useState(DEFAULT_PARAMS.wireframe);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const [telemetry, setTelemetry] = useState({
    azm: '000.0',
    elv: '+00.0',
    flux: '0.42',
    fps: 60,
  });

  // Sync CSS palette variables whenever palette changes
  useEffect(() => {
    applyCssPalette(palette);
  }, [palette]);

  // Track scroll progress & active chapter
  useEffect(() => {
    const updateScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      setScrollProgress(progress);

      const chapters = document.querySelectorAll('.chapter');
      const mid = window.scrollY + window.innerHeight * 0.45;
      let currentIdx = 0;
      chapters.forEach((sec, idx) => {
        if (mid >= sec.offsetTop) currentIdx = idx;
      });
      setActiveChapter(currentIdx);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        setVisibleChapters((prev) => {
          const next = new Set(prev);
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const idx = Number(entry.target.getAttribute('data-chapter'));
              if (!Number.isNaN(idx)) next.add(idx);
            }
          });
          return next;
        });
      },
      { threshold: 0.14 }
    );

    document.querySelectorAll('.chapter').forEach((sec) => observer.observe(sec));
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    updateScroll();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  const handlePreloaderDone = useCallback(() => {
    setIntroDone(true);
    setVisibleChapters((prev) => new Set(prev).add(0));
    viewportRef.current?.triggerPulse();
  }, []);

  const scrollToChapter = useCallback((idx) => {
    const el = document.querySelector(`.chapter[data-chapter="${idx}"]`);
    if (!el) return;
    setVisibleChapters((prev) => new Set(prev).add(idx));
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handlePulse = useCallback(() => {
    viewportRef.current?.triggerPulse();
  }, []);

  const handleAudioPulse = useCallback(() => {
    soundRef.current?.playChime(1.0);
  }, []);

  const handleToggleSound = useCallback(() => {
    const enabled = soundRef.current?.toggle() ?? false;
    setSoundEnabled(enabled);
  }, []);

  const handleMorphChange = useCallback((nextMorph) => {
    setMorph(nextMorph);
    soundRef.current?.playMorphTick();
  }, []);

  const handlePaletteChange = useCallback((nextPalette) => {
    setPalette(nextPalette);
    soundRef.current?.playChime(0.65);
  }, []);

  const handleSelectEdition = useCallback((nextPalette, nextMorph, withPulse) => {
    setPalette(nextPalette);
    if (nextMorph) setMorph(nextMorph);
    if (withPulse) {
      soundRef.current?.playChime(0.75);
      viewportRef.current?.triggerPulse();
    }
  }, []);

  const handleParamChange = useCallback((key, val) => {
    if (key === 'turbulence') setTurbulence(val);
    if (key === 'speed') setSpeed(val);
    if (key === 'bloom') setBloom(val);
    if (key === 'expansion') setExpansion(val);
  }, []);

  const handleToggleWireframe = useCallback(() => {
    setWireframe((w) => !w);
    soundRef.current?.playMorphTick();
  }, []);

  const handleResetLab = useCallback(() => {
    setMorph(DEFAULT_PARAMS.morph);
    setPalette(DEFAULT_PARAMS.palette);
    setTurbulence(DEFAULT_PARAMS.turbulence);
    setSpeed(DEFAULT_PARAMS.speed);
    setBloom(DEFAULT_PARAMS.bloom);
    setExpansion(DEFAULT_PARAMS.expansion);
    setWireframe(DEFAULT_PARAMS.wireframe);
    soundRef.current?.playChime(0.8);
    viewportRef.current?.triggerPulse();
  }, []);

  const handleReplayIntro = useCallback(() => {
    setIntroDone(false);
    scrollToChapter(0);
    setTimeout(() => {
      setPreloaderKey((k) => k + 1);
    }, 320);
  }, [scrollToChapter]);

  // Subtle automatic expansion breathe in Geometry chapter unless user set custom value
  const effectiveExpansion = activeChapter === 1 && expansion === DEFAULT_PARAMS.expansion ? 1.15 : expansion;

  return (
    <>
      <ThreeViewport
        ref={viewportRef}
        palette={palette}
        morph={morph}
        turbulence={turbulence}
        speed={speed}
        bloom={bloom}
        expansion={effectiveExpansion}
        wireframe={wireframe}
        scrollProgress={scrollProgress}
        onPulse={handleAudioPulse}
        onTelemetry={setTelemetry}
      />

      <div className="ambient-vignette" aria-hidden="true" />
      <div className="ambient-grain" aria-hidden="true" />

      <CustomCursor />

      <Preloader runKey={preloaderKey} onDone={handlePreloaderDone} />

      <Header
        activeChapter={activeChapter}
        onNavigate={scrollToChapter}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onPulse={handlePulse}
      />

      <HudOverlay
        activeChapter={activeChapter}
        scrollProgress={scrollProgress}
        telemetry={telemetry}
        onNavigate={scrollToChapter}
      />

      <main id="smooth-wrapper">
        <div id="smooth-content">
          <HeroSection
            isVisible={introDone && visibleChapters.has(0)}
            onEnterLab={() => scrollToChapter(3)}
            onPulse={handlePulse}
            onScrollNext={() => scrollToChapter(1)}
          />

          <GeometrySection
            isVisible={visibleChapters.has(1)}
            morph={morph}
            onMorphChange={handleMorphChange}
          />

          <EditionsSection
            isVisible={visibleChapters.has(2)}
            palette={palette}
            onSelectEdition={handleSelectEdition}
          />

          <AtelierLab
            isVisible={visibleChapters.has(3)}
            morph={morph}
            palette={palette}
            turbulence={turbulence}
            speed={speed}
            bloom={bloom}
            expansion={expansion}
            wireframe={wireframe}
            onMorphChange={handleMorphChange}
            onPaletteChange={handlePaletteChange}
            onParamChange={handleParamChange}
            onToggleWireframe={handleToggleWireframe}
            onPulse={handlePulse}
            onReset={handleResetLab}
          />

          <ArchiveSection
            isVisible={visibleChapters.has(4)}
            onReturnZenith={() => scrollToChapter(0)}
            onReplayIntro={handleReplayIntro}
          />
        </div>
      </main>
    </>
  );
}

export default App;
