import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { Experience } from '../webgl/Experience.js';

export const ThreeViewport = forwardRef(function ThreeViewport(
  {
    palette,
    morph,
    turbulence,
    speed,
    bloom,
    expansion,
    wireframe,
    scrollProgress,
    onPulse,
    onTelemetry,
  },
  ref
) {
  const canvasRef = useRef(null);
  const experienceRef = useRef(null);
  const callbacksRef = useRef({ onPulse, onTelemetry });

  useEffect(() => {
    callbacksRef.current = { onPulse, onTelemetry };
  }, [onPulse, onTelemetry]);

  useImperativeHandle(
    ref,
    () => ({
      triggerPulse(origin = null) {
        experienceRef.current?.triggerPulse(origin);
      },
    }),
    []
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let instance = null;
    try {
      instance = new Experience(canvas, {
        onPulse: () => callbacksRef.current.onPulse?.(),
        onTelemetry: (data) => callbacksRef.current.onTelemetry?.(data),
      });
      experienceRef.current = instance;
    } catch (err) {
      console.warn('WebGL initialization issue:', err);
    }

    return () => {
      instance?.dispose();
      experienceRef.current = null;
    };
  }, []);

  useEffect(() => {
    experienceRef.current?.setPalette(palette);
  }, [palette]);

  useEffect(() => {
    experienceRef.current?.setMorph(morph);
  }, [morph]);

  useEffect(() => {
    experienceRef.current?.setParameter('turbulence', turbulence);
  }, [turbulence]);

  useEffect(() => {
    experienceRef.current?.setParameter('speed', speed);
  }, [speed]);

  useEffect(() => {
    experienceRef.current?.setParameter('bloom', bloom);
  }, [bloom]);

  useEffect(() => {
    experienceRef.current?.setParameter('expansion', expansion);
  }, [expansion]);

  useEffect(() => {
    experienceRef.current?.setWireframe(wireframe);
  }, [wireframe]);

  useEffect(() => {
    experienceRef.current?.setScrollProgress(scrollProgress);
  }, [scrollProgress]);

  return <canvas ref={canvasRef} id="webgl-canvas" aria-label="Interactive 3D Kinetic Sculpture" />;
});
