// Small scene assemblies. Only parts that move relative to one another need separate draws.
import * as THREE from 'three';
import { B, one, matKit, matOut } from '../kit.js';

export const tau = Math.PI * 2, sides = [-1, 1], brass = '#da9e43', dark = '#25343f', ivory = '#fff0cd';
export const metal = { metal: .55 }, glow = { glow: 1.65 };
export const series = (n, f) => Array.from({ length: n }, (_, i) => f(i, i * tau / n));
export const smooth = x => (x = Math.max(0, Math.min(1, x)), x * x * (3 - 2 * x));

export function mount(parent, x, y, z, k = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(k);
  parent.add(g);
  return g;
}

export function part(parent, build, x = 0, y = 0, z = 0, out = false) {
  const m = one(parent, build, { mat: out ? matOut : matKit, shadow: false });
  m.position.set(x, y, z);
  return m;
}

// Repeated moving parts, such as a whole cascade of droplets, share one buffer.
// Use absolute model time so opening a scene, pausing and replaying agree.
export function copies(parent, count, build, pose) {
  const b = new B();
  build(b);
  const m = new THREE.InstancedMesh(b.geo(), matKit, count), node = new THREE.Object3D();
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  m.frustumCulled = false;
  parent.add(m);
  return t => {
    for (let i = 0; i < count; i++) {
      pose(node, i, t);
      node.updateMatrix();
      m.setMatrixAt(i, node.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  };
}
