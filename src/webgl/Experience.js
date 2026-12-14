import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import { createStudioEnvironment } from './environment.js';
import { KineticSculpture } from './KineticSculpture.js';
import { PALETTES } from './palettes.js';

// Camera & Sculpture Keyframes across the 5 scroll chapters (0.0 -> 1.0)
const KEYFRAMES = [
  { t: 0.0, cam: [0.35, 0.3, 8.1], look: [-0.95, 0.0, 0.0], sculptPos: [2.15, 0.05, -0.25], fov: 44 },
  { t: 0.25, cam: [-1.4, 1.65, 7.2], look: [0.65, -0.05, 0.0], sculptPos: [2.1, -0.05, -0.2], fov: 45 },
  { t: 0.5, cam: [0.0, 1.25, 7.8], look: [0.0, 0.25, 0.0], sculptPos: [0.0, 2.05, -1.5], fov: 46 },
  { t: 0.75, cam: [0.95, 0.35, 8.1], look: [0.35, 0.0, 0.0], sculptPos: [-0.65, 0.15, -0.3], fov: 45 },
  { t: 1.0, cam: [0.0, 1.35, 11.2], look: [0.0, 0.35, 0.0], sculptPos: [0.0, 1.75, -0.6], fov: 43 },
];

export class Experience {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.pixelRatio = Math.min(window.devicePixelRatio, 2);

    // State parameters
    this.params = {
      turbulence: 0.42,
      speed: 1.0,
      bloom: 0.48,
      expansion: 1.0,
      scrollProgress: 0.0,
      pointer: new THREE.Vector2(0, 0),
    };
    this.targetScroll = 0.0;
    this.targetPointer = new THREE.Vector2(0, 0);

    // Interactive Drag Orbit state
    this.isDragging = false;
    this.dragStart = { x: 0, y: 0 };
    this.dragMoved = 0;
    this.orbitYaw = 0;
    this.orbitPitch = 0;
    this.targetOrbitYaw = 0;
    this.targetOrbitPitch = 0;

    // Telemetry tracking
    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this.fpsFrames = 0;
    this.fpsAccum = 0;
    this.currentFps = 60;
    this.raycaster = new THREE.Raycaster();
    this._tmpCamPos = new THREE.Vector3();
    this._tmpLookAt = new THREE.Vector3();
    this._tmpSculptPos = new THREE.Vector3();
    this._bgColor = new THREE.Color('#05060b');

    this._initRenderer();
    this._initScene();
    this._initPostProcessing();
    this._bindEvents();

    this._rafId = null;
    this.start();
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = this._bgColor;
    this.scene.fog = new THREE.FogExp2('#05060b', 0.036);

    // Procedural HDRI reflections
    this.envRenderTarget = createStudioEnvironment(this.renderer);
    this.scene.environment = this.envRenderTarget.texture;

    this.camera = new THREE.PerspectiveCamera(44, this.width / this.height, 0.1, 60);
    this.camera.position.set(0.4, 0.35, 7.6);

    // Studio & Rim Lighting
    this.ambientLight = new THREE.AmbientLight('#8899bb', 0.55);
    this.scene.add(this.ambientLight);

    this.keyLight = new THREE.DirectionalLight(PALETTES.amber.keyLight, 2.4);
    this.keyLight.position.set(5, 6, 5);
    this.scene.add(this.keyLight);

    this.fillLight = new THREE.DirectionalLight(PALETTES.amber.fillLight, 1.4);
    this.fillLight.position.set(-6, -3, 3);
    this.scene.add(this.fillLight);

    this.corePointLight = new THREE.PointLight(PALETTES.amber.coreB, 3.2, 14, 1.6);
    this.corePointLight.position.set(0, 0, 0);
    this.scene.add(this.corePointLight);

    // Kinetic Sculpture
    this.sculpture = new KineticSculpture();
    this.scene.add(this.sculpture.root);
    this.sculpture.root.add(this.corePointLight);
  }

  _initPostProcessing() {
    this.composer = new EffectComposer(this.renderer);
    this.renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(this.renderPass);

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(this.width, this.height),
      this.params.bloom,
      0.6,
      0.68
    );
    this.composer.addPass(this.bloomPass);

    this.outputPass = new OutputPass();
    this.composer.addPass(this.outputPass);
  }

  _bindEvents() {
    this._onResize = () => {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.pixelRatio = Math.min(window.devicePixelRatio, 2);

      this.camera.aspect = this.width / this.height;
      this.camera.updateProjectionMatrix();

      this.renderer.setSize(this.width, this.height);
      this.renderer.setPixelRatio(this.pixelRatio);
      this.composer.setSize(this.width, this.height);
      this.bloomPass.setSize(this.width, this.height);
      this.sculpture.setPixelRatio(this.pixelRatio);
    };

    this._onPointerMove = (e) => {
      const nx = (e.clientX / this.width) * 2 - 1;
      const ny = -(e.clientY / this.height) * 2 + 1;
      this.targetPointer.set(nx, ny);

      if (this.isDragging) {
        const dx = e.clientX - this.dragStart.x;
        const dy = e.clientY - this.dragStart.y;
        this.dragMoved += Math.hypot(dx, dy);
        this.dragStart.x = e.clientX;
        this.dragStart.y = e.clientY;

        this.targetOrbitYaw += dx * 0.0075;
        this.targetOrbitPitch = THREE.MathUtils.clamp(this.targetOrbitPitch + dy * 0.0055, -0.85, 0.85);
      }
    };

    this._onPointerDown = (e) => {
      // Only start canvas drag when interacting directly with open canvas (not UI buttons/cards)
      if (e.target !== this.canvas) return;
      this.isDragging = true;
      this.dragMoved = 0;
      this.dragStart.x = e.clientX;
      this.dragStart.y = e.clientY;
      document.body.classList.add('cursor-dragging');
    };

    this._onPointerUp = (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      document.body.classList.remove('cursor-dragging');

      // Short click on canvas triggers shockwave (raycast against sculpture hit sphere)
      if (this.dragMoved < 8) {
        const ndc = new THREE.Vector2(
          (e.clientX / this.width) * 2 - 1,
          -(e.clientY / this.height) * 2 + 1
        );
        this.raycaster.setFromCamera(ndc, this.camera);
        const hits = this.raycaster.intersectObject(this.sculpture.hitSphere);
        const origin = hits.length > 0 ? hits[0].point : null;
        this.triggerPulse(origin);
      }
    };

    window.addEventListener('resize', this._onResize);
    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    window.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointerup', this._onPointerUp);
  }

  setScrollProgress(progress) {
    this.targetScroll = THREE.MathUtils.clamp(progress, 0, 1);
  }

  setMorph(morphKey) {
    this.sculpture.setMorph(morphKey);
  }

  setPalette(paletteKey) {
    this.sculpture.setPalette(paletteKey);
  }

  setWireframe(enabled) {
    this.sculpture.setWireframe(enabled);
  }

  setParameter(key, value) {
    if (key in this.params) {
      this.params[key] = value;
    }
  }

  triggerPulse(worldOrigin = null) {
    this.sculpture.triggerPulse(worldOrigin);
    if (this.callbacks.onPulse) {
      this.callbacks.onPulse();
    }
  }

  _sampleKeyframes(t) {
    const mobileFactor = this.width < 720 ? 0.2 : this.width < 1024 ? 0.85 : 1.0;

    let a = KEYFRAMES[0];
    let b = KEYFRAMES[KEYFRAMES.length - 1];
    for (let i = 0; i < KEYFRAMES.length - 1; i++) {
      if (t >= KEYFRAMES[i].t && t <= KEYFRAMES[i + 1].t) {
        a = KEYFRAMES[i];
        b = KEYFRAMES[i + 1];
        break;
      }
    }

    const span = Math.max(0.0001, b.t - a.t);
    const local = THREE.MathUtils.clamp((t - a.t) / span, 0, 1);
    // Smoothstep easing between chapter keyframes
    const ease = local * local * (3 - 2 * local);

    this._tmpCamPos.set(
      THREE.MathUtils.lerp(a.cam[0], b.cam[0], ease) * mobileFactor,
      THREE.MathUtils.lerp(a.cam[1], b.cam[1], ease),
      THREE.MathUtils.lerp(a.cam[2], b.cam[2], ease) + (this.width < 720 ? 1.5 : 0)
    );
    this._tmpLookAt.set(
      THREE.MathUtils.lerp(a.look[0], b.look[0], ease) * mobileFactor,
      THREE.MathUtils.lerp(a.look[1], b.look[1], ease),
      THREE.MathUtils.lerp(a.look[2], b.look[2], ease)
    );
    this._tmpSculptPos.set(
      THREE.MathUtils.lerp(a.sculptPos[0], b.sculptPos[0], ease) * mobileFactor,
      THREE.MathUtils.lerp(a.sculptPos[1], b.sculptPos[1], ease),
      THREE.MathUtils.lerp(a.sculptPos[2], b.sculptPos[2], ease)
    );

    const targetFov = THREE.MathUtils.lerp(a.fov, b.fov, ease);
    if (Math.abs(this.camera.fov - targetFov) > 0.02) {
      this.camera.fov = targetFov;
      this.camera.updateProjectionMatrix();
    }
  }

  _tick = () => {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.elapsed += dt;

    // Smooth scroll, pointer, and interactive drag orbit
    this.params.scrollProgress += (this.targetScroll - this.params.scrollProgress) * Math.min(1, dt * 6.5);
    this.params.pointer.lerp(this.targetPointer, Math.min(1, dt * 6.0));

    if (!this.isDragging) {
      // Gently decay manual pitch back toward horizon while keeping yaw fluid
      this.targetOrbitPitch *= Math.pow(0.92, dt * 60 * 0.04);
    }
    this.orbitYaw += (this.targetOrbitYaw - this.orbitYaw) * Math.min(1, dt * 7.5);
    this.orbitPitch += (this.targetOrbitPitch - this.orbitPitch) * Math.min(1, dt * 7.5);

    // Sample camera & sculpture spline
    this._sampleKeyframes(this.params.scrollProgress);

    // Apply subtle parallax + floating breath to camera
    this.camera.position.set(
      this._tmpCamPos.x + this.params.pointer.x * 0.42 + Math.sin(this.elapsed * 0.32) * 0.14,
      this._tmpCamPos.y + this.params.pointer.y * 0.3 + Math.cos(this.elapsed * 0.27) * 0.12,
      this._tmpCamPos.z
    );
    this.camera.lookAt(this._tmpLookAt);

    // Position and rotate sculpture group with interactive orbit offset
    this.sculpture.sculptureGroup.position.lerp(this._tmpSculptPos, Math.min(1, dt * 6.0));
    this.sculpture.sculptureGroup.rotation.y = this.orbitYaw + this.params.pointer.x * 0.22;
    this.sculpture.sculptureGroup.rotation.x = this.orbitPitch - this.params.pointer.y * 0.15;

    // Smoothly transition lights & subtle background atmosphere
    const pal = this.sculpture.activePalette;
    const lightLerp = Math.min(1, dt * 3.8);
    this.keyLight.color.lerp(pal.keyLight, lightLerp);
    this.fillLight.color.lerp(pal.fillLight, lightLerp);
    this.corePointLight.color.lerp(pal.coreB, lightLerp);
    this.corePointLight.intensity = 2.8 + this.sculpture.pulseEnergy * 3.6;

    this._bgColor.lerp(pal.bgGlow, lightLerp);
    this.scene.fog.color.copy(this._bgColor);

    // Update Bloom intensity smoothly
    const targetBloom = this.params.bloom + this.sculpture.pulseEnergy * 0.48;
    this.bloomPass.strength += (targetBloom - this.bloomPass.strength) * Math.min(1, dt * 6.5);

    // Update 3D sculpture
    this.sculpture.update(dt, this.elapsed, this.params);

    // Render post-processed frame
    this.composer.render();

    // Update FPS & telemetry callback (~6 times/sec)
    this.fpsFrames++;
    this.fpsAccum += dt;
    if (this.fpsAccum >= 0.25) {
      this.currentFps = Math.round(this.fpsFrames / this.fpsAccum);
      this.fpsFrames = 0;
      this.fpsAccum = 0;

      if (this.callbacks.onTelemetry) {
        const azm = (((this.sculpture.sculptureGroup.rotation.y * 180) / Math.PI) % 360 + 360) % 360;
        const elv = (this.sculpture.sculptureGroup.rotation.x * 180) / Math.PI;
        const flux = this.params.turbulence + this.sculpture.pulseEnergy;
        this.callbacks.onTelemetry({
          azm: azm.toFixed(1).padStart(5, '0'),
          elv: `${elv >= 0 ? '+' : ''}${elv.toFixed(1)}`,
          flux: flux.toFixed(2),
          fps: this.currentFps,
        });
      }
    }

    this._rafId = requestAnimationFrame(this._tick);
  };

  start() {
    if (!this._rafId) {
      this.clock.start();
      this._rafId = requestAnimationFrame(this._tick);
    }
  }

  dispose() {
    cancelAnimationFrame(this._rafId);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointerup', this._onPointerUp);
    this.envRenderTarget.dispose();
    this.composer.dispose();
    this.renderer.dispose();
  }
}
