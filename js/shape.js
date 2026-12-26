// Shape helpers: hull skins, deck slabs with holes, thick walls that show a solid section when cut.
import * as THREE from 'three';
import { B, one, slab, put, stats, matOut, matKit, depthMesh, shapeOf } from './kit.js';
import { hb, patch, GLSL_COMMON, U, lerp, rnd } from './core.js';

const PI = Math.PI;
export const ease = s => .5 - .5 * Math.cos(PI * s);
let nth = 0;   // meshes that share a plane take turns too, see layer() in kit.js
export function mesh(g, mat, scene, o = {}) { if (!g.attributes.aR && !g.attributes.aM) g.setAttribute('aR', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(o.layer ?? nth++ % 4), 1)); const m = new THREE.Mesh(g, mat); m.customDepthMaterial = depthMesh; m.castShadow = o.shadow !== false; m.receiveShadow = true; stats.tris += (g.index ? g.index.count : g.attributes.position.count) / 3; if (scene) scene.add(m); return m; }
export function gridMesh(P, nu, nv, flip, mat, scene) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  const I = []; for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) { const a = j * nu + i, b = a + 1, c = a + nu, d = c + 1; flip ? I.push(a, b, d, a, d, c) : I.push(a, d, b, a, c, d); }
  g.setIndex(I); g.computeVertexNormals(); return mesh(g, mat, scene);
}
// both sides of a hull between the heights ys; xr(y) gives its ends; off = how far inside the form
export function skin(scene, ys, xr, off, mat, inner, form = hb, nu = 200) {
  for (const side of [-1, 1]) { const P = []; for (const y of ys) { const [a, b] = xr(y); for (let i = 0; i < nu; i++) { const s = i / (nu - 1), x = lerp(a, b, lerp(s, ease(s), .75)); P.push(x, y, side * Math.max(0, form(x, y) - off)); } } gridMesh(P, nu, ys.length, (side > 0) !== inner, mat, scene); }
}
function fixNormals(g, y, th) { const N = g.attributes.normal, P = g.attributes.position; for (let i = 0; i < N.count; i++) if (Math.hypot(N.getX(i), N.getY(i), N.getZ(i)) < .5) N.setXYZ(i, 0, P.getY(i) > y - th / 2 ? 1 : -1, 0); }
// flat plate from an outline [[x, z], ...]; holes: [x0, x1, z0, z1] or [cx, cz, r]
export function plateGeo(pts, y, th, holes = []) {
  const clean = pts.filter((p, i) => { const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length]; return Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) > 1e-5; });
  const sh = new THREE.Shape(clean.map(([x, z]) => new THREE.Vector2(x, -z))); if (THREE.ShapeUtils.area(sh.getPoints()) < 0) sh.curves.reverse && 0;
  for (const h of holes) { const p = new THREE.Path(); if (h.length === 3) p.absarc(h[0], -h[1], h[2], 0, PI * 2, true); else { p.moveTo(h[0], -h[3]); p.lineTo(h[0], -h[2]); p.lineTo(h[1], -h[2]); p.lineTo(h[1], -h[3]); p.closePath(); } sh.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false, curveSegments: 28 }); g.rotateX(-PI / 2); g.translate(0, y - th, 0); g.deleteAttribute('uv'); fixNormals(g, y, th); return g;
}
export function outline(y, xa, xb, inset = .2, maxW = 99, form = hb, n = 100) {
  const pts = [], w = x => Math.min(maxW, Math.max(.02, form(x, y) - inset)); for (let i = 0; i <= n; i++) { const x = lerp(xa, xb, lerp(i / n, ease(i / n), .7)); pts.push([x, w(x)]); } return [...pts, ...pts.slice().reverse().map(([x, z]) => [x, -z])];
}
export const deck = (scene, mat, y, xa, xb, holes = [], o = {}) => mesh(plateGeo(outline(o.hy ?? y, xa, xb, o.inset ?? .2, o.w, o.form), y, o.th ?? .16, holes), mat, scene);

const tri = (b, p, col, ref, inward, o) => { // polygon (planar, convex) facing away from ref, or toward it
  const v = p.map(q => new THREE.Vector3(...q)), n = v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).normalize(); if (n.lengthSq() < .5) return; const c = v.reduce((a, q) => a.add(q), new THREE.Vector3()).multiplyScalar(1 / v.length);
  let flip = n.dot(c.sub(new THREE.Vector3(...ref))) < 0; if (inward) flip = !flip; if (flip) { n.negate(); v.reverse(); }
  const g = new THREE.BufferGeometry(), P = [], N = []; for (let i = 1; i < v.length - 1; i++) for (const q of [v[0], v[i], v[i + 1]]) { P.push(q.x, q.y, q.z); N.push(n.x, n.y, n.z); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); b.add(g, col, 0, 0, 0, o);
};
export { tri as poly };
const centre = p => p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]);
const inset = (p, t) => { const c = centre(p); return p.map(q => { const d = [q[0] - c[0], q[1] - c[1]], L = Math.hypot(...d); return [c[0] + d[0] * (1 - t * 1.25 / L), c[1] + d[1] * (1 - t * 1.25 / L)]; }); };
// thick walls standing on outline A (at y0) and leaning in to outline T (at y1): outer faces go to bo, inner ones to bi
export function ring(bo, bi, A, T, y0, y1, t, col, colIn = col) {
  const a = inset(A, t), q = inset(T, t), n = A.length, c = centre(A), ref = [c[0], (y0 + y1) / 2, c[1]];
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, P = (p, y) => [p[0], y, p[1]];
    tri(bo, [P(A[i], y0), P(A[j], y0), P(T[j], y1), P(T[i], y1)], col, ref); tri(bi, [P(a[i], y0), P(a[j], y0), P(q[j], y1), P(q[i], y1)], colIn, ref, true);
    tri(bo, [P(T[i], y1), P(T[j], y1), P(q[j], y1), P(q[i], y1)], col, [T[i][0], y0, T[i][1]]); tri(bo, [P(A[i], y0), P(A[j], y0), P(a[j], y0), P(a[i], y0)], col, [A[i][0], y1, A[i][1]]); }
}
// rectangle with rounded (chamfered) corners as an outline
export const rrect = (x0, x1, w, r = 1.2, n = 3) => { const p = []; for (const [cx, cz, a] of [[x1 - r, w - r, 0], [x0 + r, w - r, 1], [x0 + r, -w + r, 2], [x1 - r, -w + r, 3]]) for (let i = 0; i <= n; i++) { const t = (a + i / n) * PI / 2; p.push([cx + Math.cos(t) * r, cz + Math.sin(t) * r]); } return p; };
// a deckhouse level: outer skin in outdoor paint, inner skin lit by its lamps, a roof, and windows or ports
export function house(scene, A, y0, y1, col, o = {}) {
  const T = o.top || A, bo = new B(), bi = new B(), t = o.t ?? .14; ring(bo, bi, A, T, y0, y1, t, col, o.inner || '#d5d3c8');
  const g = bo.geo(), h = bi.geo(); mesh(g, matOut, scene); mesh(h, matKit, scene);
  if (o.roof !== false) mesh(paint(plateGeo(o.roofPts || T, y1 + (o.rt ?? .12), o.rt ?? .12, o.holes || []), o.roofCol || col), matOut, scene);
  if (o.trim !== false) trim(A, T, y0, y1, col, o);
  if (o.win) { const [name, dy, gap, tint, skip = 0] = o.win, n = A.length; for (let i = 0; i < n; i++) { const p = A[i], q = A[(i + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]); const m = L < gap * .8 ? (L > gap * .45 ? 1 : 0) : Math.floor(L / gap); const c = centre(A); for (let k = 0; k < m; k++) { if (rnd() < skip) continue; const s = (k + .5) / m, f = dy / (y1 - y0), P = (e, r) => lerp(lerp(e[i][r], e[(i + 1) % n][r], s), 0, 0), x = lerp(P(A, 0), P(T, 0), f), z = lerp(P(A, 1), P(T, 1), f); let nx = q[1] - p[1], nz = p[0] - q[0]; if (nx * (x - c[0]) + nz * (z - c[1]) < 0) { nx = -nx; nz = -nz; } const l = Math.hypot(nx, nz); put(name, x + nx / l * .03, y0 + dy, z + nz / l * .03, Math.atan2(nx, nz), tint, o.winS || 1, { zone: 'O' }); } } }
}
// doors, ladders, lockers, hoses, vents and wiring along the walls of a deckhouse
export function trim(A, T, y0, y1, col, o = {}) {
  const n = A.length, c = centre(A), h = y1 - y0; for (let i = 0; i < n; i++) { const j = (i + 1) % n, p = A[i], q = A[j], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 2.4) continue; let nx = (q[1] - p[1]) / L, nz = (p[0] - q[0]) / L; if (nx * (p[0] - c[0]) + nz * (p[1] - c[1]) < 0) { nx = -nx; nz = -nz; } const a = Math.atan2(nx, nz), m = Math.max(1, Math.floor(L / (o.gap || 2.3))); let last = '';
    for (let k = 0; k < m; k++) { const s = (k + .5) / m, x = lerp(p[0], q[0], s) + nx * .03, z = lerp(p[1], q[1], s) + nz * .03; let t; do t = ['wdoor', 'dklocker', 'walladder', 'junct', 'louvre', 'firepost', 'dklocker', 'junct'][rnd() * 8 | 0]; while (t === last); last = t; if ((t === 'wdoor' || t === 'walladder') && h < 2.3) t = 'junct'; put(t, x, y0 + (t === 'louvre' ? .5 : 0), z, a, t === 'dklocker' ? '#8f9a9c' : col, [1, h < 2.5 && t !== 'dklocker' && t !== 'louvre' ? h / 2.6 : 1, 1], { zone: 'O' }); } }
}
// loose gear along both edges of an open deck
export function deckGear(y, x0, x1, w, kit, o = {}) { const g = o.gap || 3.4; for (const s of [-1, 1]) for (let x = x0 + rnd() * g; x < x1; x += g * (.75 + rnd() * .5)) { const z = w(x) - rnd() * (o.spread ?? .8); if (z < 1.6 || (o.skip && o.skip(x, s * z))) continue; const t = kit[rnd() * kit.length | 0]; put(t, x, y, s * z, (t === 'dklocker' ? (s > 0 ? PI : 0) : rnd() < .5 ? 0 : PI / 2) + (rnd() - .5) * .1, o.col || '#8f9a9c', 1, { zone: 'O' }); } }
// strings of signal flags on their halyards
export function hoist(p, q, n, cols = ['#c1332b', '#2f62ad', '#e6c33a', '#f0ead8', '#23262a']) { for (let i = 0; i < n; i++) { const t = (i + .6) / (n + .4); put('sigflag', lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t), PI / 2 * (p[2] > 0 ? .8 : 1.1), cols[rnd() * cols.length | 0], 1, { zone: 'O' }); } }
// the long fins at the turn of the bilge that damp the roll
export function bilgeKeel(scene, x0, x1, y, col, d = 1.1, form = hb) { one(scene, b => { for (const s of [-1, 1]) for (let x = x0; x < x1; x += 4) { const e = Math.min(x1, x + 4), z0 = form(x, y) - .1, z1 = form(e, y) - .1; b.box(Math.hypot(e - x, z1 - z0) + .02, .14, d, (x + e) / 2, y - .3, s * ((z0 + z1) / 2 + d * .42), col, { ry: -s * Math.atan2(z1 - z0, e - x), rx: s * .5 }); } }, { mat: matOut }); }
const _c = new THREE.Color();
export function paint(g, col, metal = 0, glow = 0) { _c.set(col); const n = g.attributes.position.count, c = new Float32Array(n * 3), m = new Float32Array(n * 3); for (let i = 0; i < n; i++) { c[i * 3] = _c.r; c[i * 3 + 1] = _c.g; c[i * 3 + 2] = _c.b; m[i * 3] = metal; m[i * 3 + 1] = glow; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('aM', new THREE.BufferAttribute(m, 3)); return g; }
// hollow drum: a barbette, a tank, a mast ring
export function drum(b, x, z, r, t, y0, y1, col, o = {}) {
  const s = o.seg || 40, L = (p, q) => b.add(new THREE.LatheGeometry([new THREE.Vector2(...p), new THREE.Vector2(...q)], s), col, x, 0, z, o), ri = r - t, r1 = o.r1 ?? r, ri1 = r1 - t;
  L([r, y0], [r1, y1]); L([r1, y1], [ri1, y1]); L([ri1, y1], [ri, y0]); L([ri, y0], [r, y0]);
}
export function lines(scene, segs, col = '#2a2a2c', a = .55, whole = false) { // thin rigging: [[p, q], ...], split so it follows the sheer
  const P = []; for (const [p, q] of segs) { const n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / 12)); for (let i = 0; i < n; i++) for (const t of [i / n, (i + 1) / n]) P.push(lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  const L = new THREE.LineSegments(g, new THREE.ShaderMaterial({ uniforms: { ...U, uInk: { value: new THREE.Color(col) }, uAl: { value: a } }, transparent: true, depthWrite: false,
    vertexShader: `${GLSL_COMMON} varying vec3 vF; void main(){vec3 p=position;vF=p;p.y+=sheerF(p);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: `${GLSL_COMMON} uniform vec3 uInk; uniform float uAl; varying vec3 vF; void main(){ ${whole ? '' : 'if(cutAway(vF)) discard;'} gl_FragColor=vec4(uInk,uAl);}` })); L.frustumCulled = false; scene.add(L); return L;
}
export const railRun = (x0, z0, x1, z1, y, name = 'lifeline', len = 2) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / len)), a = -Math.atan2(z1 - z0, x1 - x0); for (let i = 0; i < n; i++) { const t = (i + .5) / n; put(name, lerp(x0, x1, t), y, lerp(z0, z1, t), a, null, [L / n / len, 1, 1], { zone: 'O' }); } };
export const railCurve = (xa, xb, y, w, skip = () => false) => { for (const s of [-1, 1]) for (let x = xa; x < xb - .01; x += 2) { const e = Math.min(xb, x + 2); if (!skip((x + e) / 2)) railRun(x, s * w(x), e, s * w(e), y); } };
export const railAround = (pts, y) => { for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; railRun(p[0], p[1], q[0], q[1], y); } };
// a prop as a mesh of its own, so that it can move
export function mover(scene, name, tint = '#fff', o = {}) { _c.set(tint); const { r, g, b } = _c; return one(scene, k => { shapeOf(name)(k); for (let i = 0; i < k.m.length; i += 3) if (k.m[i + 2] % 2) { k.c[i] *= r; k.c[i + 1] *= g; k.c[i + 2] *= b; } }, { mat: o.mat || matOut, ...o }); }
export { patch };
