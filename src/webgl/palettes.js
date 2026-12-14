import * as THREE from 'three';

export const PALETTES = {
  amber: {
    name: 'Solar Corona',
    cssAccent: '#f4be75',
    cssSecondary: '#8dd8ff',
    cssRgb: '244, 190, 117',
    coreA: new THREE.Color('#ff9d3b'),
    coreB: new THREE.Color('#ffe5a8'),
    coreRim: new THREE.Color('#70cfff'),
    ringMetal: new THREE.Color('#20222b'),
    ringAccent: new THREE.Color('#f7c377'),
    shardTint: new THREE.Color('#ffd99b'),
    keyLight: new THREE.Color('#ffd394'),
    fillLight: new THREE.Color('#4db8ff'),
    bgGlow: new THREE.Color('#09070d'),
    particleA: new THREE.Color('#ffcf86'),
    particleB: new THREE.Color('#77cbff'),
  },
  cyan: {
    name: 'Abyssal Glass',
    cssAccent: '#6ee2ff',
    cssSecondary: '#8b7dff',
    cssRgb: '110, 226, 255',
    coreA: new THREE.Color('#1982ff'),
    coreB: new THREE.Color('#9ff5ff'),
    coreRim: new THREE.Color('#9a7dff'),
    ringMetal: new THREE.Color('#151c29'),
    ringAccent: new THREE.Color('#5be0ff'),
    shardTint: new THREE.Color('#a9f2ff'),
    keyLight: new THREE.Color('#73e5ff'),
    fillLight: new THREE.Color('#8069ff'),
    bgGlow: new THREE.Color('#040812'),
    particleA: new THREE.Color('#6ee2ff'),
    particleB: new THREE.Color('#9a7dff'),
  },
  rose: {
    name: 'Velvet Quartz',
    cssAccent: '#f598d8',
    cssSecondary: '#ffbd8a',
    cssRgb: '245, 152, 216',
    coreA: new THREE.Color('#b63dff'),
    coreB: new THREE.Color('#ffc4ea'),
    coreRim: new THREE.Color('#ffae80'),
    ringMetal: new THREE.Color('#211828'),
    ringAccent: new THREE.Color('#f28fd4'),
    shardTint: new THREE.Color('#ffc4ee'),
    keyLight: new THREE.Color('#ff9ce0'),
    fillLight: new THREE.Color('#ff9f6e'),
    bgGlow: new THREE.Color('#0b0510'),
    particleA: new THREE.Color('#f598d8'),
    particleB: new THREE.Color('#ffbe8f'),
  },
  emerald: {
    name: 'Borealis Matrix',
    cssAccent: '#5cf2b6',
    cssSecondary: '#73b8ff',
    cssRgb: '92, 242, 182',
    coreA: new THREE.Color('#09b882'),
    coreB: new THREE.Color('#baffdf'),
    coreRim: new THREE.Color('#61b8ff'),
    ringMetal: new THREE.Color('#12221e'),
    ringAccent: new THREE.Color('#5ef5ba'),
    shardTint: new THREE.Color('#adffdc'),
    keyLight: new THREE.Color('#67f7be'),
    fillLight: new THREE.Color('#4ca6ff'),
    bgGlow: new THREE.Color('#040b09'),
    particleA: new THREE.Color('#5cf2b6'),
    particleB: new THREE.Color('#6fb8ff'),
  },
};

export function applyCssPalette(key) {
  const p = PALETTES[key];
  if (!p) return;
  const root = document.documentElement;
  root.style.setProperty('--accent', p.cssAccent);
  root.style.setProperty('--accent-secondary', p.cssSecondary);
  root.style.setProperty('--accent-rgb', p.cssRgb);
}
