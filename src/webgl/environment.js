import * as THREE from 'three';

/**
 * Generates a high-contrast procedural studio environment cubemap via PMREMGenerator
 * so metallic rings and crystal shards have crisp specular reflections with zero external HDR fetches.
 */
export function createStudioEnvironment(renderer) {
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#04050a');

  // Overhead warm softbox strip
  const overhead = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 4),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe5be').multiplyScalar(2.4), side: THREE.DoubleSide })
  );
  overhead.position.set(0, 7, 1);
  overhead.rotation.x = Math.PI / 2;
  envScene.add(overhead);

  // Side cool rim strip
  const leftStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(3, 12),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#74ccff').multiplyScalar(2.2), side: THREE.DoubleSide })
  );
  leftStrip.position.set(-8, 1, -2);
  leftStrip.lookAt(0, 0, 0);
  envScene.add(leftStrip);

  // Warm diagonal accent strip
  const rightStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(2.5, 10),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffaa5b').multiplyScalar(2.0), side: THREE.DoubleSide })
  );
  rightStrip.position.set(8, -1, 3);
  rightStrip.lookAt(0, 0, 0);
  envScene.add(rightStrip);

  // Subtle top-back violet rim
  const backRim = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 2),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#c88bff').multiplyScalar(1.6), side: THREE.DoubleSide })
  );
  backRim.position.set(0, 4, -8);
  backRim.lookAt(0, 0, 0);
  envScene.add(backRim);

  const renderTarget = pmremGenerator.fromScene(envScene, 0.04);
  pmremGenerator.dispose();

  // Dispose temporary geometries & materials
  envScene.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) obj.material.dispose();
  });

  return renderTarget;
}
