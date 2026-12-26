// Geometry builder + instancing registry.
// Every prop is a small vertex-coloured mesh, registered once and placed thousands of
// times. Instances are bucketed by position, by depth from the cut, and by size, so whatever
// can't be seen (off screen, behind a wall, too small) is never sent to the GPU.
import * as THREE from 'three';
import { U, GLSL_COMMON, patch, watch, M } from './core.js';

const _c = new THREE.Color(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(),
  _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _n = new THREE.Matrix3();

const unitBox = new THREE.BoxGeometry(1, 1, 1);
const cache = {};
const cached = (k, f) => cache[k] || (cache[k] = f());

// A tagged Three colour can also be used as an ordinary tint in the same palettes.
export const timber = hex => Object.assign(new THREE.Color(hex), { isTimber: true });

// Parts that share a plane would flicker as the camera moves, so every part has a place in a fixed order, 0 (in front) to 5: the big ones give way
// to the small ones, neighbours of one size take turns. The shader in core.js turns it into a few steps of depth. Kept in aM.z, with the tint.
const layer = (size, k) => Math.max(0, Math.min(4, Math.round(Math.log2(size + .01)))) + (k & 1);
export class B {
  constructor() { this.p = []; this.n = []; this.c = []; this.m = []; this.i = []; this.t = 0; this.x = []; this.bb = []; }
  // o: rx ry rz (rotation), metal, glow, tint (takes the instance colour)
  add(g, col, x = 0, y = 0, z = 0, o = {}) {
    _e.set(o.rx || 0, o.ry || 0, o.rz || 0, o.order || 'XYZ');
    _m.compose(_v.set(x, y, z), _q.setFromEuler(_e), _s.set(o.sx ?? 1, o.sy ?? 1, o.sz ?? 1));
    return this.addM(g, col, _m, o);
  }
  addM(g, col, m, o = {}) {
    _n.getNormalMatrix(m); _c.set(col);
    const P = g.attributes.position, N = g.attributes.normal, base = this.p.length / 3, q = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], at = this.m.length;
    for (let i = 0; i < P.count; i++) {
      _v.fromBufferAttribute(P, i).applyMatrix4(m); this.p.push(_v.x, _v.y, _v.z);
      if (_v.x < q[0]) q[0] = _v.x; if (_v.y < q[1]) q[1] = _v.y; if (_v.z < q[2]) q[2] = _v.z; if (_v.x > q[3]) q[3] = _v.x; if (_v.y > q[4]) q[4] = _v.y; if (_v.z > q[5]) q[5] = _v.z;
      _v.fromBufferAttribute(N, i).applyMatrix3(_n).normalize(); this.n.push(_v.x, _v.y, _v.z);
      this.c.push(_c.r, _c.g, _c.b); this.m.push(o.metal || 0, o.glow || 0, o.tint ? 1 : 0);
      if (this.extra) this.x.push(...this.extra);
    }
    // Sparse joint IDs for props with rigid moving parts. Static meshes pay no attribute cost.
    if (o.joint) {
      this.joints ??= [];
      for (let i = base; i < base + P.count; i++) this.joints[i] = o.joint;
    }
    // aM.z stores tint in bit 0, depth order in bits 1..3 and timber grain axis in bits 4..5.
    const dx = q[3] - q[0], dy = q[4] - q[1], dz = q[5] - q[2];
    const axis = col?.isTimber && !o.metal && !o.glow ? (dx >= dy && dx >= dz ? 1 : dy >= dz ? 2 : 3) : 0;
    const bits = 2 * layer(Math.max(dx, dy, dz), this.bb.length) + axis * 16;
    if (bits) for (let i = at + 2; i < this.m.length; i += 3) this.m[i] += bits;
    if (g.index) for (let i = 0; i < g.index.count; i++) this.i.push(base + g.index.getX(i));
    else for (let i = 0; i < P.count; i++) this.i.push(base + i);
    if (o.line) { const [a, c, r] = o.line, n = Math.max(1, Math.ceil(Math.max(Math.abs(a[0] - c[0]), Math.abs(a[1] - c[1]), Math.abs(a[2] - c[2])))); for (let i = 0; i < n; i++) { const e = [], h = []; for (let k = 0; k < 3; k++) { const u = a[k] + (c[k] - a[k]) * i / n, w = a[k] + (c[k] - a[k]) * (i + 1) / n; e.push(Math.min(u, w) - r); h.push(Math.max(u, w) + r); } this.bb.push([...e, ...h]); } }
    else this.bb.push(q);
    return this;
  }
  // finer copies of round things, for close-up figures
  sg(n) { return this.q ? Math.min(28, Math.round(n * this.q)) : n; }
  // box sits ON y (bottom), centred on x, z
  box(w, h, d, x, y, z, col, o = {}) { return this.add(unitBox, col, x, y + h / 2, z, { ...o, sx: w, sy: h, sz: d }); }
  // cylinder standing on y; r2 = bottom radius
  cyl(r1, r2, h, x, y, z, col, o = {}) {
    const s = this.sg(o.seg || 8), op = !!o.open;
    const g = cached(`c${r1.toFixed(3)},${r2.toFixed(3)},${h.toFixed(3)},${s},${op}`, () => new THREE.CylinderGeometry(r1, r2, h, s, 1, op));
    return this.add(g, col, x, y + (o.mid ? 0 : h / 2), z, o);
  }
  // cylinder along an axis, centred
  rod(r, len, x, y, z, axis, col, o = {}) {
    return this.cyl(o.r2 ?? r, r, len, x, y, z, col, { seg: 6, ...o, mid: true, rx: axis === 'z' ? Math.PI / 2 : 0, rz: axis === 'x' ? Math.PI / 2 : 0 });
  }
  // cylinder between two points
  bar(a, b, r, col, o = {}) {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    const sg = this.sg(o.seg || 5), g = cached(`u${sg}`, () => new THREE.CylinderGeometry(1, 1, 1, sg, 1));
    const m = new THREE.Matrix4().compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, new THREE.Vector3(r, L, r));
    return this.addM(g, col, m, { ...o, line: [a, b, r] });
  }
  sph(r, x, y, z, col, o = {}) {
    const sg = this.sg(o.seg || 8), g = cached(`s${sg},${o.half ? 1 : 0}`, () => new THREE.SphereGeometry(1, sg, Math.max(4, sg * .6 | 0), 0, Math.PI * 2, 0, o.half ? Math.PI / 2 : Math.PI));
    return this.add(g, col, x, y, z, { ...o, sx: r * (o.sx || 1), sy: r * (o.sy || 1), sz: r * (o.sz || 1) });
  }
  tor(r, t, x, y, z, col, o = {}) {
    return this.add(cached(`t${r},${t},${o.seg || 14},${o.arc || 0}`, () => new THREE.TorusGeometry(r, t, o.ts || 5, o.seg || 14, o.arc || Math.PI * 2)), col, x, y, z, o);
  }
  lathe(pts, x, y, z, col, o = {}) {
    return this.add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), o.seg || 12), col, x, y, z, o);
  }
  rock(r, x, y, z, col, o = {}) { return this.add(cached('rock', () => new THREE.IcosahedronGeometry(1, 0)), col, x, y, z, { ...o, sx: r, sy: r * .8, sz: r }); }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('aM', new THREE.Float32BufferAttribute(this.m, 3));
    if (this.joints) {
      this.joints.length = this.p.length / 3;
      g.setAttribute('aJoint', new THREE.Uint8BufferAttribute(this.joints, 1));
    }
    if (this.extra) g.setAttribute('aP', new THREE.Float32BufferAttribute(this.x, this.extra.length));
    g.setIndex(this.i);
    return g;
  }
}

// ---- materials ----
const base = { vertexColors: true, roughness: .82, metalness: 0 };
export const matKit = patch(new THREE.MeshStandardMaterial(base), { kit: 1, interior: 1 });               // sliced by the cut
export const matOut = patch(new THREE.MeshStandardMaterial(base), { kit: 1 });                              // outside, out of reach of the lamps
export const matProp = patch(new THREE.MeshStandardMaterial(base), { kit: 1, interior: 1, cull: 1 });     // kept or dropped whole
export const matSurf = patch(new THREE.MeshStandardMaterial({ roughness: .85 }), { surface: 1, interior: 1, inHull: 1 });
export const matSurfOut = patch(new THREE.MeshStandardMaterial({ roughness: .85 }), { surface: 1, interior: 1 });

export const matBig = patch(new THREE.MeshStandardMaterial(base), { kit: 1, interior: 1, cullR: 1.2 });  // sliced, but dropped once its middle is well past the cut

function depthMat(cull, inst, big) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${GLSL_COMMON}\nvarying vec3 vF;`)
      .replace('#include <project_vertex>', `
        vec4 wp4=vec4(transformed,1.);
        ${inst ? 'wp4=instanceMatrix*wp4;' : ''}
        wp4=modelMatrix*wp4; vF=wp4.xyz;
        ${cull ? 'if(cutAway((modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz+vec3(0.,.12,-.05))) vF=vec3(0.,1e6,0.);' : ''}
        ${big ? 'if((modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).z-1.2>uCut) vF=vec3(0.,1e6,0.);' : ''}
        wp4.y+=sheerF(wp4.xyz);
        vec4 mvPosition=viewMatrix*wp4; gl_Position=projectionMatrix*mvPosition;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${GLSL_COMMON}\nvarying vec3 vF;`)
      .replace('#include <clipping_planes_fragment>', 'if(cutAway(vF)) discard;');
  };
  m.customProgramCacheKey = () => `depth${cull}${inst}${big}` + M.indoors;
  return watch(m);
}
export const depthKit = depthMat(0, 1), depthProp = depthMat(1, 1), depthMesh = depthMat(0, 0), depthBig = depthMat(0, 1, 1);

// ---- registry ----
const defs = {};                       // name -> {geo, cull, lod}
export function def(name, build, o = {}) { defs[name] = { build, cull: true, lod: 0, shadow: true, ...o }; }
export const shapeOf = n => defs[n].build;
const buckets = new Map();
const at = (x, y) => Math.floor((x + 1000) / M.chunk[0]) + ',' + Math.floor((y + 1000) / M.chunk[1]);
// depth zones: S/P = outboard of the corridors (hidden unless the cut goes there), M = middle, O = open air
let zoneOverride = null, oneMat = matKit;
export const setZone = z => { zoneOverride = z; };
const zoneOf = (y, z) => zoneOverride || (y > M.zone.top ? 'O' : z > M.zone.s ? 'S' : z < M.zone.p ? 'P' : 'M');

const white = [1, 1, 1];
export function put(name, x, y, z, ry = 0, tint = null, s = 1, o = {}) {
  const d = defs[name]; if (!d) throw new Error('no prop ' + name);
  const zone = o.zone || zoneOf(y, z), k = `${name}|${at(x, y)}|${zone}${z > M.cut.def + 1 ? 'F' : ''}`;
  let b = buckets.get(k);
  if (!b) buckets.set(k, b = { name, zone, m: [], c: [] });
  _e.set(o.rx || 0, ry, o.rz || 0, 'YXZ');
  if (typeof s === 'number') _s.set(s, s, s); else _s.set(s[0], s[1], s[2]);
  _m.compose(_v.set(x, y, z), _q.setFromEuler(_e), _s);
  b.m.push(..._m.elements);
  if (tint != null) { _c.set(tint); b.c.push(_c.r, _c.g, _c.b); } else b.c.push(...white);
}

// flat boxes: walls, floors, ceilings. (x0,y0,z0)-(x1,y1,z1), pattern id, two colours, cap 0..1
const surf = new Map();
export function slab(x0, y0, z0, x1, y1, z1, pat, a, b = a, cap = .85, o = {}) {
  // Split for culling but keep the original offset and width for a continuous pattern.
  const CH = M.chunk[0];
  if (x1 - x0 > CH * 1.4 && !o.whole) {
    const n = Math.ceil((x1 - x0) / CH);
    for (let i = 0; i < n; i++) slab(x0 + (x1 - x0) * i / n, y0, z0, x0 + (x1 - x0) * (i + 1) / n, y1, z1, pat, a, b, cap, { ...o, whole: 1, offsetX: (x1 - x0) * i / n, fullX: x1 - x0 });
    return;
  }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2;
  const span = z1 - z0 > M.zone.span;
  const zone = o.zone || zoneOverride || (y0 > M.zone.top - .1 && y1 > M.zone.top + .4 ? 'O' : span ? 'M' : zoneOf(cy, cz)), out = o.out ? 1 : 0;
  const k = `${at(cx, cy)}|${zone}|${out}${z0 > M.cut.def ? 'F' : ''}`;
  let s = surf.get(k); if (!s) surf.set(k, s = { zone, out, m: [], S: [], A: [], B: [], P: [] });
  _m.compose(_v.set(cx, cy, cz), _q.identity(), _s.set(x1 - x0, y1 - y0, z1 - z0));
  s.m.push(..._m.elements); s.S.push(x1 - x0, y1 - y0, z1 - z0);
  _c.set(a); s.A.push(_c.r, _c.g, _c.b); _c.set(b); s.B.push(_c.r, _c.g, _c.b);
  s.P.push(pat, cap, o.offsetX || 0, o.fullX || (o.seam ? -1 : 0));
}

export const groups = [];              // {mesh, zone, lod, center, radius}
export const stats = { props: 0, kinds: 0, tris: 0 };
export function resetKit() { buckets.clear(); surf.clear(); groups.length = 0; Object.assign(stats, { props: 0, kinds: 0, tris: 0 }); zoneOverride = null; oneMat = matKit; }

const fac = name => {
  const d = defs[name];
  if (!d.geo) { const b = new B(); d.build(b); d.geo = b.geo(); d.tris = b.i.length / 3; d.bb = b.bb; d.box = b.bb.reduce((a, q) => [Math.min(a[0], q[0]), Math.min(a[1], q[1]), Math.min(a[2], q[2]), Math.max(a[3], q[3]), Math.max(a[4], q[4]), Math.max(a[5], q[5])], [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]); }
  return d;
};
// for the dresser: how big a prop is, and everything placed so far as boxes
export const boxOf = n => fac(n).box;
export function eachBox(scene, f) {
  const e = new THREE.Vector3(), m = new THREE.Matrix4(), go = (q, mt) => { let a = 1e9, b = 1e9, c = 1e9, d = -1e9, g = -1e9, h = -1e9; for (let i = 0; i < 8; i++) { e.set(i & 1 ? q[3] : q[0], i & 2 ? q[4] : q[1], i & 4 ? q[5] : q[2]).applyMatrix4(mt); a = Math.min(a, e.x); b = Math.min(b, e.y); c = Math.min(c, e.z); d = Math.max(d, e.x); g = Math.max(g, e.y); h = Math.max(h, e.z); } f(a, b, c, d, g, h); };
  for (const b of buckets.values()) { const d = fac(b.name), big = d.box[3] - d.box[0] > 3.2 || d.box[4] - d.box[1] > 3.2 || d.box[5] - d.box[2] > 3.2; for (let i = 0; i < b.m.length; i += 16) { m.fromArray(b.m, i); if (big) for (const q of d.bb) go(q, m); else go(d.box, m); } }
  for (const s of surf.values()) for (let i = 0, k = 0; i < s.m.length; i += 16, k += 3) { const x = s.m[i + 12], y = s.m[i + 13], z = s.m[i + 14], w = s.S[k] / 2, h = s.S[k + 1] / 2, d = s.S[k + 2] / 2; f(x - w, y - h, z - d, x + w, y + h, z + d); }
  scene.updateMatrixWorld(true);
  scene.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.material.isShaderMaterial || !o.frustumCulled) return;
    if (o.userData.bb) { for (const q of o.userData.bb) go(q, o.matrixWorld); return; }
    const P = o.geometry.attributes.position, I = o.geometry.index, n = I ? I.count : P.count; if (n > 240000) return;
    for (let i = 0; i < n; i += 3) { const q = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let k = 0; k < 3; k++) { e.fromBufferAttribute(P, I ? I.getX(i + k) : i + k).applyMatrix4(o.matrixWorld); q[0] = Math.min(q[0], e.x); q[1] = Math.min(q[1], e.y); q[2] = Math.min(q[2], e.z); q[3] = Math.max(q[3], e.x); q[4] = Math.max(q[4], e.y); q[5] = Math.max(q[5], e.z); } if (Math.max(q[3] - q[0], q[4] - q[1], q[5] - q[2]) < 9) f(...q); }
  });
}
export function buildAll(scene) {
  const kinds = new Set();
  for (const b of buckets.values()) {
    const d = fac(b.name), n = b.m.length / 16;
    kinds.add(b.name); stats.props += n; stats.tris += n * d.tris;
    const mesh = new THREE.InstancedMesh(d.geo, d.big ? matBig : d.cull ? matProp : matKit, n);
    mesh.name = b.name; mesh.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(b.m), 16);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(b.c), 3);
    mesh.customDepthMaterial = d.big ? depthBig : d.cull ? depthProp : depthKit;
    mesh.castShadow = d.shadow && !d.lod; mesh.receiveShadow = true;
    mesh.computeBoundingSphere(); mesh.boundingSphere.radius += 4;
    scene.add(mesh);
    const q = d.box, R = Math.hypot(Math.max(-q[0], q[3]), Math.max(-q[1], q[4]), Math.max(-q[2], q[5])), g = { mesh, zone: b.zone, lod: d.lod, s: mesh.boundingSphere, z0: 1e9, z1: -1e9, x0: 1e9, x1: -1e9 };
    for (let i = 0; i < b.m.length; i += 16) { const m = b.m, r = R * Math.sqrt(Math.max(m[i] ** 2 + m[i + 1] ** 2 + m[i + 2] ** 2, m[i + 4] ** 2 + m[i + 5] ** 2 + m[i + 6] ** 2, m[i + 8] ** 2 + m[i + 9] ** 2 + m[i + 10] ** 2)); g.z0 = Math.min(g.z0, m[i + 14] - r); g.z1 = Math.max(g.z1, m[i + 14] + 1); g.x0 = Math.min(g.x0, m[i + 12] - r); g.x1 = Math.max(g.x1, m[i + 12] + r); }
    groups.push(g);
  }
  stats.kinds = kinds.size;
  for (const s of surf.values()) {
    const n = s.m.length / 16, g = unitBox.clone();
    for (const [k, a] of [['iS', s.S], ['iA', s.A], ['iB', s.B], ['iP', s.P]]) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(a), k === 'iP' ? 4 : 3));
    const mesh = new THREE.InstancedMesh(g, s.out ? matSurfOut : matSurf, n);
    mesh.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(s.m), 16);
    mesh.customDepthMaterial = depthKit; mesh.castShadow = mesh.receiveShadow = true;
    mesh.computeBoundingSphere(); mesh.boundingSphere.radius += 4;
    scene.add(mesh); stats.tris += n * 12;
    const g2 = { mesh, zone: s.zone, lod: 0, s: mesh.boundingSphere, z0: 1e9, x0: 1e9, x1: -1e9 };
    for (let i = 0, k = 0; i < s.m.length; i += 16, k += 3) { g2.z0 = Math.min(g2.z0, s.m[i + 14] - s.S[k + 2] / 2); g2.x0 = Math.min(g2.x0, s.m[i + 12] - s.S[k] / 2); g2.x1 = Math.max(g2.x1, s.m[i + 12] + s.S[k] / 2); }
    groups.push(g2);
  }
}

// one-off mesh built with the same vocabulary
export const setOneMat = m => { oneMat = m || matKit; };
export function one(scene, build, o = {}) {
  const b = new B(); build(b);
  const m = new THREE.Mesh(b.geo(), o.mat || oneMat); m.userData.bb = b.bb;
  m.customDepthMaterial = depthMesh; m.castShadow = o.shadow !== false; m.receiveShadow = true;
  stats.tris += b.i.length / 3;
  if (scene) scene.add(m);
  return m;
}
