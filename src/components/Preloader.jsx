import { useEffect, useState } from 'react';

export function Preloader({ runKey, onDone }) {
  const [progress, setProgress] = useState(0);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    setIsDone(false);
    setProgress(0);
    document.body.classList.add('is-loading');

    const duration = 900;
    const start = performance.now();
    let rafId = null;
    let timeoutId = null;

    const step = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 2.2);
      setProgress(Math.round(eased * 100));

      if (p < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        timeoutId = setTimeout(() => {
          setIsDone(true);
          document.body.classList.remove('is-loading');
          onDone?.();
        }, 160);
      }
    };

    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timeoutId);
      document.body.classList.remove('is-loading');
    };
  }, [runKey, onDone]);

  const circumference = 214;
  const dashOffset = circumference * (1 - progress / 100);

  return (
    <div id="preloader" className={`preloader${isDone ? ' is-done' : ''}`} aria-live="polite">
      <div className="preloader-inner">
        <div className="preloader-emblem">
          <svg viewBox="0 0 80 80" width="64" height="64" fill="none">
            <circle cx="40" cy="40" r="34" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
            <circle
              cx="40"
              cy="40"
              r="34"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="214"
              strokeDashoffset={dashOffset}
            />
            <polygon points="40,14 66,40 40,66 14,40" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1" />
            <circle cx="40" cy="40" r="4" fill="currentColor" />
          </svg>
        </div>
        <div className="preloader-meta">
          <span className="mono-label">INITIALIZING REACT · WEBGL</span>
          <span className="preloader-percent">{String(progress).padStart(3, '0')}%</span>
        </div>
        <div className="preloader-bar-track">
          <div className="preloader-bar-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  );
}
