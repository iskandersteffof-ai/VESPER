import { useEffect, useRef } from 'react';

export function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const labelRef = useRef(null);

  useEffect(() => {
    const dot = dotRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;

    if (!dot || !ring || window.matchMedia('(pointer: coarse)').matches) {
      return;
    }

    const mouse = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100 };
    let visible = false;
    let rafId = null;

    const handleMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      visible = true;

      const target = e.target?.closest?.('[data-cursor]');
      if (target) {
        document.body.classList.add('cursor-active');
        if (label) label.textContent = target.dataset.cursor || '';
      } else {
        document.body.classList.remove('cursor-active');
        if (label) label.textContent = '';
      }
    };

    const handleLeave = () => {
      dot.style.opacity = '0';
      ring.style.opacity = '0';
    };

    const handleEnter = () => {
      dot.style.opacity = '1';
      ring.style.opacity = '1';
    };

    const tick = () => {
      if (visible) {
        ringPos.x += (mouse.x - ringPos.x) * 0.18;
        ringPos.y += (mouse.y - ringPos.y) * 0.18;
        dot.style.transform = `translate3d(${mouse.x}px, ${mouse.y}px, 0)`;
        ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('mouseleave', handleLeave);
    window.addEventListener('mouseenter', handleEnter);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('mouseleave', handleLeave);
      window.removeEventListener('mouseenter', handleEnter);
    };
  }, []);

  return (
    <>
      <div ref={dotRef} id="cursor-dot" className="cursor-dot" aria-hidden="true" />
      <div ref={ringRef} id="cursor-ring" className="cursor-ring" aria-hidden="true">
        <span ref={labelRef} id="cursor-label" className="cursor-label" />
      </div>
    </>
  );
}
