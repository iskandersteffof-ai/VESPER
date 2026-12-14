// Custom GLSL Shaders for VESPER Kinetic Sculpture & Volumetric Particle Field

const SIMPLEX_NOISE_GLSL = /* glsl */ `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod289(i);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));

  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
`;

export const coreVertexShader = /* glsl */ `
uniform float uTime;
uniform float uTurbulence;
uniform float uPulseAge;
uniform vec3 uPulseOrigin;
uniform vec2 uPointer;

varying vec3 vNormal;
varying vec3 vWorldPosition;
varying vec3 vViewDir;
varying float vDisplacement;
varying float vVein;
varying float vShockwave;

${SIMPLEX_NOISE_GLSL}

float evaluateField(vec3 p, out float veinVal, out float shockVal) {
  float t = uTime * 0.42;
  float n1 = snoise(p * 1.45 + vec3(t * 0.6, -t * 0.4, t * 0.35));
  float n2 = snoise(p * 2.9 - vec3(t * 0.5, t * 0.7, -t * 0.4)) * 0.45;
  veinVal = snoise(p * 4.4 + vec3(-t * 0.8, t * 0.4, t * 0.6));

  // Traveling shockwave ripple across core surface
  float distToOrigin = distance(normalize(p), normalize(uPulseOrigin));
  float waveFront = uPulseAge * 3.4;
  float ring = exp(-pow((distToOrigin - waveFront) * 5.2, 2.0)) * exp(-uPulseAge * 1.5);
  shockVal = ring * step(0.001, 2.6 - uPulseAge);

  // Subtle magnetic pull toward cursor direction
  float pointerInfluence = dot(normalize(p), normalize(vec3(uPointer.x, uPointer.y, 0.8))) * 0.06;

  return (n1 + n2) * uTurbulence * 0.24 + shockVal * 0.24 * sin(distToOrigin * 16.0 - uPulseAge * 14.0) + pointerInfluence;
}

void main() {
  vec3 dir = normalize(position);
  float veinVal = 0.0;
  float shockVal = 0.0;
  float disp = evaluateField(dir, veinVal, shockVal);

  vec3 displacedPos = position + dir * disp;

  // Compute perturbed normal via orthogonal tangent frame
  vec3 upVec = abs(dir.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 tangent = normalize(cross(upVec, dir));
  vec3 bitangent = normalize(cross(dir, tangent));

  float eps = 0.025;
  float v1, s1, v2, s2;
  vec3 pT = normalize(dir + tangent * eps);
  vec3 pB = normalize(dir + bitangent * eps);
  vec3 posT = (pT * length(position)) + pT * evaluateField(pT, v1, s1);
  vec3 posB = (pB * length(position)) + pB * evaluateField(pB, v2, s2);

  vec3 perturbedNormal = normalize(cross(posT - displacedPos, posB - displacedPos));
  // Ensure normal points outward
  if (dot(perturbedNormal, dir) < 0.0) perturbedNormal = -perturbedNormal;

  vec4 worldPosition = modelMatrix * vec4(displacedPos, 1.0);
  vWorldPosition = worldPosition.xyz;
  vNormal = normalize(mat3(modelMatrix) * perturbedNormal);
  vViewDir = normalize(cameraPosition - worldPosition.xyz);
  vDisplacement = disp;
  vVein = veinVal;
  vShockwave = shockVal;

  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`;

export const coreFragmentShader = /* glsl */ `
uniform float uTime;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorRim;
uniform float uIridescence;

varying vec3 vNormal;
varying vec3 vWorldPosition;
varying vec3 vViewDir;
varying float vDisplacement;
varying float vVein;
varying float vShockwave;

// Cosine thin-film spectral iridescence
vec3 spectralShift(float t) {
  vec3 a = vec3(0.55, 0.52, 0.58);
  vec3 b = vec3(0.45, 0.42, 0.48);
  vec3 c = vec3(1.0, 1.0, 1.0);
  vec3 d = vec3(0.05, 0.25, 0.55);
  return a + b * cos(6.28318 * (c * t + d));
}

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(vViewDir);

  float ndotv = clamp(dot(N, V), 0.0, 1.0);
  float fresnel = pow(1.0 - ndotv, 2.7);

  // Two studio lights for crisp liquid-metal / glass highlights
  vec3 keyDir = normalize(vec3(3.5, 4.2, 4.0));
  vec3 fillDir = normalize(vec3(-4.0, -2.5, 2.5));

  float keyDiff = max(dot(N, keyDir), 0.0);
  float fillDiff = max(dot(N, fillDir), 0.0);

  vec3 halfKey = normalize(keyDir + V);
  vec3 halfFill = normalize(fillDir + V);
  float specKey = pow(max(dot(N, halfKey), 0.0), 48.0);
  float specFill = pow(max(dot(N, halfFill), 0.0), 28.0);

  // Base fluid gradient from deep obsidian shadow to sculpted luminous crests
  float crest = smoothstep(-0.18, 0.24, vDisplacement);
  vec3 baseCol = mix(uColorA * 0.14, mix(uColorA, uColorB, 0.45) * 0.72, crest);

  // Thin-film iridescent sheen concentrated near curved slopes
  vec3 irid = spectralShift(ndotv * 1.15 + vDisplacement * 1.8 + uTime * 0.08);
  baseCol = mix(baseCol, baseCol * 0.55 + irid * 0.42, uIridescence * (0.25 + fresnel * 0.65));

  // Crisp glowing plasma veins along narrow zero-crossings
  float veinMask = 1.0 - smoothstep(0.0, 0.085, abs(vVein));
  vec3 veinGlow = mix(uColorA, uColorB, 0.65) * veinMask * 0.95;

  // Combine diffuse + sharp specular + Fresnel corona + shockwave burst
  vec3 color = baseCol * (0.32 + keyDiff * 0.78 + fillDiff * 0.32);
  color += uColorB * specKey * 0.85;
  color += uColorRim * specFill * 0.45;
  color += uColorRim * fresnel * 1.35;
  color += veinGlow;
  color += mix(uColorB, vec3(1.0), 0.5) * vShockwave * 1.75;

  gl_FragColor = vec4(color, 1.0);
}
`;

export const particleVertexShader = /* glsl */ `
uniform float uTime;
uniform float uPixelRatio;
uniform float uExpansion;
uniform vec2 uPointer;

attribute float aScale;
attribute float aPhase;
attribute float aMix;

varying float vAlpha;
varying float vMix;

void main() {
  vec3 pos = position * uExpansion;

  // Smooth orbital & harmonic float
  float angle = uTime * 0.08 + aPhase;
  float s = sin(angle * 0.7);
  float c = cos(angle * 0.5);
  pos.x += sin(uTime * 0.35 + aPhase * 2.0) * 0.18;
  pos.y += cos(uTime * 0.28 + aPhase * 1.7) * 0.22;
  pos.z += (s + c) * 0.12;

  // Gentle cursor breeze in view space
  pos.x += uPointer.x * 0.22 * (0.4 + fract(aPhase));
  pos.y += uPointer.y * 0.22 * (0.4 + fract(aPhase * 1.3));

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  float twinkle = 0.55 + 0.45 * sin(uTime * 1.4 + aPhase * 6.2831);
  vAlpha = twinkle * smoothstep(28.0, 4.0, -mvPosition.z);
  vMix = aMix;

  gl_PointSize = aScale * uPixelRatio * (52.0 / max(-mvPosition.z, 1.0));
}
`;

export const particleFragmentShader = /* glsl */ `
uniform vec3 uColorA;
uniform vec3 uColorB;

varying float vAlpha;
varying float vMix;

void main() {
  vec2 uv = gl_PointCoord - vec2(0.5);
  float dist = length(uv);
  if (dist > 0.5) discard;

  // Soft Gaussian bokeh disc
  float radial = pow(1.0 - dist * 2.0, 2.2);
  vec3 col = mix(uColorA, uColorB, vMix);

  gl_FragColor = vec4(col * 1.15, radial * vAlpha * 0.85);
}
`;
