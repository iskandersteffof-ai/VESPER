import * as THREE from 'three';
import { coreVertexShader, coreFragmentShader, particleVertexShader, particleFragmentShader } from './shaders.js';
import { PALETTES } from './palettes.js';

const SHARD_COUNT = 320;
const PARTICLE_COUNT = 2600;
const MORPH_KEYS = ['orrery', 'torus', 'helix', 'matrix'];

export class KineticSculpture {
  constructor() {
    this.root = new THREE.Group();
    this.sculptureGroup = new THREE.Group();
    this.root.add(this.sculptureGroup);

    // Reusable scratch math objects (zero per-frame allocations)
    this._dummy = new THREE.Object3D();
    this._tmpVecA = new THREE.Vector3();
    this._tmpVecB = new THREE.Vector3();
    this._up = new THREE.Vector3(0, 1, 0);

    // Dynamic state & targets
    this.currentMorph = 'orrery';
    this.morphWeights = { orrery: 1, torus: 0, helix: 0, matrix: 0 };
    this.pulseAge = 10.0; // idle (> 3s means inactive)
    this.pulseEnergy = 0.0;
    this.wireframeTarget = 0.0;
    this.wireframeCurrent = 0.0;

    this.activePalette = PALETTES.amber;

    this._buildCore();
    this._buildGimbals();
    this._buildShards();
    this._buildShockwaves();
    this._buildParticles();
  }

  _buildCore() {
    this.coreUniforms = {
      uTime: { value: 0 },
      uTurbulence: { value: 0.42 },
      uPulseAge: { value: 10.0 },
      uPulseOrigin: { value: new THREE.Vector3(0, 0, 1) },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uColorA: { value: this.activePalette.coreA.clone() },
      uColorB: { value: this.activePalette.coreB.clone() },
      uColorRim: { value: this.activePalette.coreRim.clone() },
      uIridescence: { value: 0.78 },
    };

    const coreGeo = new THREE.IcosahedronGeometry(1.12, 64);
    const coreMat = new THREE.ShaderMaterial({
      vertexShader: coreVertexShader,
      fragmentShader: coreFragmentShader,
      uniforms: this.coreUniforms,
    });

    this.coreMesh = new THREE.Mesh(coreGeo, coreMat);
    this.coreMesh.name = 'HarmonicCore';
    this.sculptureGroup.add(this.coreMesh);

    // Subtle geometric lattice shell (illuminated in X-Ray mode or pulse)
    const cageGeo = new THREE.IcosahedronGeometry(1.28, 2);
    this.cageMat = new THREE.MeshBasicMaterial({
      color: this.activePalette.ringAccent.clone(),
      wireframe: true,
      transparent: true,
      opacity: 0.07,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.cageMesh = new THREE.Mesh(cageGeo, this.cageMat);
    this.sculptureGroup.add(this.cageMesh);

    // Invisible larger hit sphere for effortless raycast clicks
    this.hitSphere = new THREE.Mesh(
      new THREE.SphereGeometry(2.35, 16, 16),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.sculptureGroup.add(this.hitSphere);
  }

  _buildGimbals() {
    this.gimbalGroup = new THREE.Group();
    this.sculptureGroup.add(this.gimbalGroup);

    this.ringMetalMat = new THREE.MeshStandardMaterial({
      color: this.activePalette.ringMetal.clone(),
      metalness: 0.92,
      roughness: 0.22,
      envMapIntensity: 1.7,
    });

    this.ringAccentMat = new THREE.MeshStandardMaterial({
      color: this.activePalette.ringAccent.clone(),
      emissive: this.activePalette.ringAccent.clone(),
      emissiveIntensity: 0.55,
      metalness: 0.85,
      roughness: 0.16,
      envMapIntensity: 1.8,
    });

    this.beaconMat = new THREE.MeshBasicMaterial({
      color: this.activePalette.coreB.clone(),
    });

    // Ring 1: Inner Precision Astrolabe + 72 radial tick markers
    this.ring1 = new THREE.Group();
    const r1Mesh = new THREE.Mesh(new THREE.TorusGeometry(1.86, 0.028, 20, 140), this.ringMetalMat);
    this.ring1.add(r1Mesh);

    const tickGeo = new THREE.BoxGeometry(0.011, 0.068, 0.024);
    const ticks = new THREE.InstancedMesh(tickGeo, this.ringAccentMat, 72);
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const isMajor = i % 6 === 0;
      this._dummy.position.set(Math.cos(a) * 1.86, Math.sin(a) * 1.86, 0);
      this._dummy.rotation.set(0, 0, a + Math.PI / 2);
      this._dummy.scale.set(isMajor ? 1.6 : 0.85, isMajor ? 1.45 : 0.75, 1);
      this._dummy.updateMatrix();
      ticks.setMatrixAt(i, this._dummy.matrix);
    }
    ticks.instanceMatrix.needsUpdate = true;
    this.ring1.add(ticks);
    this.ring1.rotation.set(0.42, 0.2, 0.1);
    this.gimbalGroup.add(this.ring1);

    // Ring 2: Warm Champagne Band + 4 Orbiting Nodes
    this.ring2 = new THREE.Group();
    const r2Mesh = new THREE.Mesh(new THREE.TorusGeometry(2.34, 0.017, 18, 140), this.ringAccentMat);
    this.ring2.add(r2Mesh);

    const nodeGeo = new THREE.OctahedronGeometry(0.065, 1);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const node = new THREE.Mesh(nodeGeo, this.beaconMat);
      node.position.set(Math.cos(a) * 2.34, Math.sin(a) * 2.34, 0);
      this.ring2.add(node);
    }
    this.ring2.rotation.set(-0.58, 0.55, 0.25);
    this.gimbalGroup.add(this.ring2);

    // Ring 3: Outer Obsidian Gimbal + 6 Beacon Orbs
    this.ring3 = new THREE.Group();
    const r3Mesh = new THREE.Mesh(new THREE.TorusGeometry(2.86, 0.025, 20, 160), this.ringMetalMat);
    this.ring3.add(r3Mesh);

    const orbGeo = new THREE.SphereGeometry(0.048, 12, 12);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const orb = new THREE.Mesh(orbGeo, this.beaconMat);
      orb.position.set(Math.cos(a) * 2.86, Math.sin(a) * 2.86, 0);
      this.ring3.add(orb);
    }
    this.ring3.rotation.set(1.05, -0.35, 0.6);
    this.gimbalGroup.add(this.ring3);

    // Ring 4: Hairline Celestial Equator + 12 Degree Markers
    this.ring4 = new THREE.Group();
    const r4Mesh = new THREE.Mesh(new THREE.TorusGeometry(3.46, 0.011, 14, 180), this.ringAccentMat);
    this.ring4.add(r4Mesh);

    const markGeo = new THREE.BoxGeometry(0.022, 0.11, 0.018);
    const marks = new THREE.InstancedMesh(markGeo, this.ringMetalMat, 12);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      this._dummy.position.set(Math.cos(a) * 3.46, Math.sin(a) * 3.46, 0);
      this._dummy.rotation.set(0, 0, a + Math.PI / 2);
      this._dummy.scale.set(1, 1, 1);
      this._dummy.updateMatrix();
      marks.setMatrixAt(i, this._dummy.matrix);
    }
    marks.instanceMatrix.needsUpdate = true;
    this.ring4.add(marks);
    this.ring4.rotation.set(0.22, -0.78, -0.3);
    this.gimbalGroup.add(this.ring4);
  }

  _buildShards() {
    const shardGeo = new THREE.OctahedronGeometry(0.068, 0);
    shardGeo.scale(0.68, 2.25, 0.68);

    this.shardMat = new THREE.MeshPhysicalMaterial({
      color: this.activePalette.shardTint.clone(),
      emissive: this.activePalette.coreA.clone(),
      emissiveIntensity: 0.22,
      metalness: 0.35,
      roughness: 0.12,
      iridescence: 1.0,
      iridescenceIOR: 1.45,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.9,
    });

    this.shards = new THREE.InstancedMesh(shardGeo, this.shardMat, SHARD_COUNT);
    this.shards.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.sculptureGroup.add(this.shards);

    // Precompute exact target coordinates for all 4 morphologies
    this.morphTargets = {
      orrery: new Float32Array(SHARD_COUNT * 3),
      torus: new Float32Array(SHARD_COUNT * 3),
      helix: new Float32Array(SHARD_COUNT * 3),
      matrix: new Float32Array(SHARD_COUNT * 3),
    };
    this.shardMeta = new Float32Array(SHARD_COUNT * 2); // [phase, scale]
    this.shardCurrentPos = new Float32Array(SHARD_COUNT * 3);

    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < SHARD_COUNT; i++) {
      const t = i / SHARD_COUNT;
      this.shardMeta[i * 2] = t * Math.PI * 12 + (i % 7) * 0.4;
      this.shardMeta[i * 2 + 1] = 0.65 + ((i * 37) % 100) / 145;

      // 1. Orrery: Multi-band tilted Fibonacci orbital rings
      {
        const band = i % 3;
        const angle = i * goldenAngle * 3.1;
        const radius = 2.05 + band * 0.62 + Math.sin(i * 0.45) * 0.14;
        const tilt = band === 0 ? 0.45 : band === 1 ? -0.65 : 0.12;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const y = Math.sin(angle * 2.0 + band) * 0.42;
        const ry = y * Math.cos(tilt) - z * Math.sin(tilt);
        const rz = y * Math.sin(tilt) + z * Math.cos(tilt);
        this.morphTargets.orrery[i * 3] = x;
        this.morphTargets.orrery[i * 3 + 1] = ry;
        this.morphTargets.orrery[i * 3 + 2] = rz;

        // Initial position = orrery
        this.shardCurrentPos[i * 3] = x;
        this.shardCurrentPos[i * 3 + 1] = ry;
        this.shardCurrentPos[i * 3 + 2] = rz;
      }

      // 2. Torus: Sweeping 3D toroidal ribbon knot
      {
        const u = t * Math.PI * 2 * 3.0;
        const v = t * Math.PI * 2 * 13.0;
        const R = 2.85;
        const r = 0.72 + Math.sin(u * 2.0) * 0.18;
        const x = (R + r * Math.cos(v)) * Math.cos(u);
        const z = (R + r * Math.cos(v)) * Math.sin(u);
        const y = r * Math.sin(v) * 1.15;
        this.morphTargets.torus[i * 3] = x;
        this.morphTargets.torus[i * 3 + 1] = y;
        this.morphTargets.torus[i * 3 + 2] = z;
      }

      // 3. Helix: Twin ascending crystalline vortex strands
      {
        const strand = i % 2 === 0 ? 1 : -1;
        const idx = Math.floor(i / 2) / (SHARD_COUNT / 2);
        const theta = idx * Math.PI * 6.5 + (strand === -1 ? Math.PI : 0);
        const radius = 1.65 + Math.sin(idx * Math.PI) * 1.35;
        const x = Math.cos(theta) * radius;
        const z = Math.sin(theta) * radius;
        const y = (idx - 0.5) * 5.2;
        this.morphTargets.helix[i * 3] = x;
        this.morphTargets.helix[i * 3 + 1] = y;
        this.morphTargets.helix[i * 3 + 2] = z;
      }

      // 4. Matrix: Precision 8x8x5 architectural crystal lattice
      {
        const ix = i % 8;
        const iy = Math.floor(i / 8) % 8;
        const iz = Math.floor(i / 64);
        const x = (ix - 3.5) * 0.74;
        const y = (iy - 3.5) * 0.74;
        const z = (iz - 2.0) * 0.92;
        // Push inner core points slightly outward so they frame the glowing core cleanly
        const len = Math.hypot(x, y, z);
        const push = len < 1.8 ? 1.8 / Math.max(len, 0.25) : 1.0;
        this.morphTargets.matrix[i * 3] = x * push;
        this.morphTargets.matrix[i * 3 + 1] = y * push;
        this.morphTargets.matrix[i * 3 + 2] = z * push;
      }
    }
  }

  _buildShockwaves() {
    this.shockwaves = [];
    const ringGeo = new THREE.TorusGeometry(1.2, 0.022, 12, 96);

    for (let i = 0; i < 3; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: this.activePalette.coreB.clone(),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(ringGeo, mat);
      mesh.visible = false;
      this.sculptureGroup.add(mesh);
      this.shockwaves.push({ mesh, mat, age: 99, active: false });
    }
    this._nextShockwave = 0;
  }

  _buildParticles() {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const scales = new Float32Array(PARTICLE_COUNT);
    const phases = new Float32Array(PARTICLE_COUNT);
    const mixes = new Float32Array(PARTICLE_COUNT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Uniform-ish spherical shell from r=3.2 to r=16.5
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const r = 3.2 + Math.pow(Math.random(), 0.72) * 13.5;

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.82;
      positions[i * 3 + 2] = r * Math.cos(phi);

      scales[i] = 0.45 + Math.random() * 1.45;
      phases[i] = Math.random() * 10.0;
      mixes[i] = Math.random();
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aMix', new THREE.BufferAttribute(mixes, 1));

    this.particleUniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      uExpansion: { value: 1.0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uColorA: { value: this.activePalette.particleA.clone() },
      uColorB: { value: this.activePalette.particleB.clone() },
    };

    const mat = new THREE.ShaderMaterial({
      vertexShader: particleVertexShader,
      fragmentShader: particleFragmentShader,
      uniforms: this.particleUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.particles = new THREE.Points(geo, mat);
    this.root.add(this.particles);
  }

  setMorph(morphKey) {
    if (MORPH_KEYS.includes(morphKey)) {
      this.currentMorph = morphKey;
    }
  }

  setPalette(paletteKey) {
    if (PALETTES[paletteKey]) {
      this.activePalette = PALETTES[paletteKey];
    }
  }

  setWireframe(enabled) {
    this.wireframeTarget = enabled ? 1.0 : 0.0;
  }

  triggerPulse(worldOrigin = null) {
    this.pulseAge = 0.0;
    this.pulseEnergy = 1.0;

    if (worldOrigin) {
      this._tmpVecA.copy(worldOrigin);
      this.coreMesh.worldToLocal(this._tmpVecA).normalize();
      this.coreUniforms.uPulseOrigin.value.copy(this._tmpVecA);
    } else {
      this.coreUniforms.uPulseOrigin.value.set(
        (Math.random() - 0.5) * 1.4,
        (Math.random() - 0.5) * 1.4,
        1.0
      ).normalize();
    }

    // Spawn expanding shockwave ring
    const sw = this.shockwaves[this._nextShockwave];
    this._nextShockwave = (this._nextShockwave + 1) % this.shockwaves.length;
    sw.age = 0.0;
    sw.active = true;
    sw.mesh.visible = true;
    sw.mesh.scale.setScalar(1.0);
    sw.mesh.rotation.set(
      (Math.random() - 0.5) * 0.9,
      (Math.random() - 0.5) * 0.9,
      Math.random() * Math.PI
    );
  }

  update(dt, elapsed, params) {
    const { turbulence, speed, expansion, scrollProgress, pointer } = params;

    // 1. Update pulse & wireframe interpolation
    this.pulseAge += dt;
    this.pulseEnergy = Math.max(0, this.pulseEnergy - dt * 0.85);
    this.wireframeCurrent += (this.wireframeTarget - this.wireframeCurrent) * Math.min(1, dt * 6);

    // 2. Smooth color palette transitions
    const colorLerp = Math.min(1, dt * 3.8);
    const pal = this.activePalette;
    this.coreUniforms.uColorA.value.lerp(pal.coreA, colorLerp);
    this.coreUniforms.uColorB.value.lerp(pal.coreB, colorLerp);
    this.coreUniforms.uColorRim.value.lerp(pal.coreRim, colorLerp);
    this.particleUniforms.uColorA.value.lerp(pal.particleA, colorLerp);
    this.particleUniforms.uColorB.value.lerp(pal.particleB, colorLerp);
    this.ringMetalMat.color.lerp(pal.ringMetal, colorLerp);
    this.ringAccentMat.color.lerp(pal.ringAccent, colorLerp);
    this.ringAccentMat.emissive.lerp(pal.ringAccent, colorLerp);
    this.beaconMat.color.lerp(pal.coreB, colorLerp);
    this.shardMat.color.lerp(pal.shardTint, colorLerp);
    this.shardMat.emissive.lerp(pal.coreA, colorLerp);
    this.cageMat.color.lerp(pal.ringAccent, colorLerp);

    // 3. Core uniforms
    this.coreUniforms.uTime.value = elapsed;
    this.coreUniforms.uTurbulence.value = turbulence + this.pulseEnergy * 0.35;
    this.coreUniforms.uPulseAge.value = this.pulseAge;
    this.coreUniforms.uPointer.value.copy(pointer);

    // Lattice shell glow
    this.cageMat.opacity = 0.055 + this.wireframeCurrent * 0.58 + this.pulseEnergy * 0.25;
    this.cageMesh.rotation.y = elapsed * 0.16 * speed;
    this.cageMesh.rotation.x = Math.sin(elapsed * 0.22) * 0.25;
    const cageScale = 1.0 + this.wireframeCurrent * 0.14 + this.pulseEnergy * 0.08;
    this.cageMesh.scale.setScalar(cageScale);

    // 4. Gimbal animations + scroll choreography expansion
    const kineticBoost = speed * (1.0 + this.pulseEnergy * 1.45);
    const chapterOpen = Math.sin(scrollProgress * Math.PI) * 0.45; // opens wide mid-scroll
    const gimbalScale = expansion * (1.0 + chapterOpen * 0.24);
    this.gimbalGroup.scale.setScalar(gimbalScale);

    this.ring1.rotation.z += dt * 0.36 * kineticBoost;
    this.ring1.rotation.x = 0.42 + Math.sin(elapsed * 0.4) * 0.18 + scrollProgress * 0.8;

    this.ring2.rotation.y -= dt * 0.28 * kineticBoost;
    this.ring2.rotation.x = -0.58 + Math.cos(elapsed * 0.35) * 0.22 - scrollProgress * 1.1;

    this.ring3.rotation.x += dt * 0.18 * kineticBoost;
    this.ring3.rotation.z -= dt * 0.22 * kineticBoost;

    this.ring4.rotation.y += dt * 0.12 * kineticBoost;
    this.ring4.rotation.z = -0.3 + Math.sin(elapsed * 0.2) * 0.15 + scrollProgress * 0.6;

    // 5. Morph weights blending across 4 shard formations
    const weightLerp = Math.min(1, dt * 4.5);
    for (const key of MORPH_KEYS) {
      const targetW = key === this.currentMorph ? 1.0 : 0.0;
      this.morphWeights[key] += (targetW - this.morphWeights[key]) * weightLerp;
    }

    // 6. Update 320 Instanced Crystal Shards
    const posLerp = Math.min(1, dt * 5.2);
    const swirlSpeed = elapsed * 0.26 * speed;
    const cosS = Math.cos(swirlSpeed);
    const sinS = Math.sin(swirlSpeed);
    const waveRadius = this.pulseAge * 5.6;

    for (let i = 0; i < SHARD_COUNT; i++) {
      const i3 = i * 3;
      const phase = this.shardMeta[i * 2];
      const baseScale = this.shardMeta[i * 2 + 1];

      // Blended target position
      const tx =
        this.morphTargets.orrery[i3] * this.morphWeights.orrery +
        this.morphTargets.torus[i3] * this.morphWeights.torus +
        this.morphTargets.helix[i3] * this.morphWeights.helix +
        this.morphTargets.matrix[i3] * this.morphWeights.matrix;
      const ty =
        this.morphTargets.orrery[i3 + 1] * this.morphWeights.orrery +
        this.morphTargets.torus[i3 + 1] * this.morphWeights.torus +
        this.morphTargets.helix[i3 + 1] * this.morphWeights.helix +
        this.morphTargets.matrix[i3 + 1] * this.morphWeights.matrix;
      const tz =
        this.morphTargets.orrery[i3 + 2] * this.morphWeights.orrery +
        this.morphTargets.torus[i3 + 2] * this.morphWeights.torus +
        this.morphTargets.helix[i3 + 2] * this.morphWeights.helix +
        this.morphTargets.matrix[i3 + 2] * this.morphWeights.matrix;

      this.shardCurrentPos[i3] += (tx - this.shardCurrentPos[i3]) * posLerp;
      this.shardCurrentPos[i3 + 1] += (ty - this.shardCurrentPos[i3 + 1]) * posLerp;
      this.shardCurrentPos[i3 + 2] += (tz - this.shardCurrentPos[i3 + 2]) * posLerp;

      // Apply expansion + smooth global swirl + harmonic float
      const cx = this.shardCurrentPos[i3] * expansion;
      const cy = this.shardCurrentPos[i3 + 1] * expansion;
      const cz = this.shardCurrentPos[i3 + 2] * expansion;

      let rx = cx * cosS - cz * sinS;
      let rz = cx * sinS + cz * cosS;
      let ry = cy + Math.sin(elapsed * 1.1 + phase) * 0.08;

      // Radial shockwave displacement through shard cloud
      const dist = Math.hypot(rx, ry, rz);
      let pulsePush = 0;
      if (this.pulseAge < 2.2 && dist > 0.01) {
        const ringBand = Math.exp(-Math.pow((dist - waveRadius) * 1.25, 2));
        pulsePush = ringBand * Math.exp(-this.pulseAge * 1.1) * 0.55;
        const factor = 1 + pulsePush / dist;
        rx *= factor;
        ry *= factor;
        rz *= factor;
      }

      this._tmpVecA.set(rx, ry, rz);
      this._dummy.position.copy(this._tmpVecA);

      // Orient shard smoothly along radial / orbital tangent
      this._tmpVecB.copy(this._tmpVecA).normalize();
      this._dummy.quaternion.setFromUnitVectors(this._up, this._tmpVecB);
      this._dummy.rotateY(elapsed * 0.6 + phase);

      const s = baseScale * (1.0 + pulsePush * 0.85 + this.wireframeCurrent * 0.15);
      this._dummy.scale.setScalar(s);
      this._dummy.updateMatrix();
      this.shards.setMatrixAt(i, this._dummy.matrix);
    }
    this.shards.instanceMatrix.needsUpdate = true;

    // 7. Update expanding shockwave rings
    for (const sw of this.shockwaves) {
      if (!sw.active) continue;
      sw.age += dt;
      const progress = sw.age / 1.45;
      if (progress >= 1.0) {
        sw.active = false;
        sw.mesh.visible = false;
        continue;
      }
      const easeOut = 1 - Math.pow(1 - progress, 3);
      sw.mesh.scale.setScalar(1.0 + easeOut * 3.8);
      sw.mat.color.copy(pal.coreB);
      sw.mat.opacity = (1 - progress) * 0.68;
    }

    // 8. Volumetric particle field uniforms
    this.particleUniforms.uTime.value = elapsed;
    this.particleUniforms.uExpansion.value = 0.92 + expansion * 0.12 + scrollProgress * 0.18;
    this.particleUniforms.uPointer.value.copy(pointer);
    this.particles.rotation.y = elapsed * 0.024 * speed;
  }

  setPixelRatio(pr) {
    this.particleUniforms.uPixelRatio.value = pr;
  }
}
