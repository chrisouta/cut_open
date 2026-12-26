// Contact patches follow the animated feet, independent of the static sun shadow map.
import * as THREE from 'three';
import { sheer } from './core.js';
import { posOf, ACT } from './people.js';

const aboveFloor = new Set([ACT.climb, ACT.float, ACT.swim, ACT.esc, ACT.lift, ACT.sleep, ACT.row]);
export function contactShadows(scene, people) {
  if (!people.length) return;
  const capacity = Math.min(420, people.length);
  const geo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
    vertexShader: `varying vec2 coord;
      void main() {
        vec4 mv = modelViewMatrix * instanceMatrix * vec4(position,1.);
        gl_Position = projectionMatrix * mv;
        coord = uv * 2. - 1.;
      }`,
    fragmentShader: `varying vec2 coord;
      void main() {
        float a = max(0., 1. - dot(coord,coord));
        gl_FragColor = vec4(.017,.011,.007,.32*a*a);
      }`
  });
  const patches = new THREE.InstancedMesh(geo, mat, capacity);
  patches.frustumCulled = false;
  patches.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  patches.renderOrder = -1;
  scene.add(patches);
  const m = new THREE.Matrix4(), q = new THREE.Vector3();
  return (t, eye, crowd, shown) => {
    let n = 0;
    for (const c of crowd) {
      if (eye.distanceTo(c.s.center) > c.s.radius + 32) continue;
      for (const p of c.list) {
        if (aboveFloor.has(p.act)) continue;
        posOf(p, t, q);
        if (!shown(q)) continue;
        q.y += sheer(q.x, q.y) + .022;
        const d2 = q.distanceToSquared(eye);
        if (d2 > 1024) continue;
        const size = p.scale * Math.min(1, (1024 - d2) / 400);
        m.makeScale(size * 1.16, 1, size * .92).setPosition(q);
        patches.setMatrixAt(n++, m);
        if (n === capacity) break;
      }
      if (n === capacity) break;
    }
    patches.count = n;
    patches.visible = n > 0;
    if (n) patches.instanceMatrix.needsUpdate = true;
  };
}
