// Big parts that several of the newer models share: hulls, lattice girders, towers, things that run along a track or a belt.
import * as THREE from 'three';
import { one, matOut, matKit } from './kit.js';
import { patch, lerp, clamp, rr } from './core.js';
import { poly, mover } from './shape.js';
import { moving } from './navy.js';
import { ROLE } from './people.js';
import { room, cave, LOOK } from './digger.js';
import { F, W, L } from './plan.js';
import { STONE, water } from './solid.js';
import { mesh } from './shape.js';
const PI = Math.PI, H = PI / 2, ME = { metal: .7 }, DK = '#23272c';
const MED = ['#e3b390', '#d49f7c', '#c98f6c', '#dba987', '#b57a55', '#8a5a3e'], MEH = ['#2b1d14', '#1b1613', '#4a3018', '#8a5a2a', '#777069'];
Object.assign(ROLE, {   // people any place can use
  gvis: ['Visitor', 'guest', 'man', ['none', 'long', 'cap', 'bob', 'bun', 'none'], ['', 'pack', '', 'scarf'], ['#c25b4e', '#4f7f8f', '#e0b24a', '#6a8a5a', '#7a6a9a', '#d8d5cc', '#3e5a74'], ['#33485a', '#5a5046', '#3a3f4a'], ['#c25b4e', '#33485a'], MED, MEH],
  gkid: ['Child', 'guest', 'kid', ['none', 'cap', 'bob', 'none'], ['', 'pack'], ['#e84a5a', '#4a8ae0', '#e0c040', '#4ab07a', '#e88a3a'], ['#33485a', '#5a3f6a'], ['#e84a5a', '#4a8ae0'], MED, MEH],
  gwor: ['Worker', 'staff', 'man', ['hard', 'helmet', 'cap', 'none'], 'hivis', ['#ee7a1f', '#c7d42a', '#2f6a9a'], ['#2f3d5a', '#3a3f4a'], ['#f4f1e8', '#e9c63a'], MED, MEH],
  geng: ['Engineer', 'staff', 'man', ['none', 'bun', 'hard'], 'shirt', ['#dfe6ea', '#c9d8e6', '#8aa07a'], ['#3a3f4a', '#33456b'], ['#f4f1e8'], MED, MEH],
  gcoo: ['Cook', 'staff', 'man', ['toque', 'cloth', 'toque'], 'apron', ['#f4f1e8'], ['#4a5058', '#33383d'], ['#fff'], MED, MEH],
  ggua: ['Guard', 'staff', 'man', ['peak', 'cap'], 'belt', ['#2b3550', '#23262e'], ['#1f2636'], ['#2b3550'], MED, MEH],
  gcle: ['Cleaner', 'staff', 'man', ['none', 'bun', 'cap'], 'apron', ['#5a9a9a', '#6a8ab0'], ['#33404e'], ['#5a9a9a'], MED, MEH],
  gsci: ['Scientist', 'staff', 'man', ['none', 'bun', 'bob', 'none'], '', ['#f4f6f6', '#e8eef0'], ['#3a4a5a', '#5a5046'], ['#fff'], MED, MEH],
  gdoc: ['Doctor', 'staff', 'man', ['none', 'bun'], 'shirt', ['#f4f6f6', '#a8d0c8'], ['#3a6a7a'], ['#fff'], MED, MEH],
  ggar: ['Gardener', 'staff', 'man', ['straw', 'wide', 'none'], 'apron', ['#6aa85a', '#8a9a4a'], ['#5a4a3a'], ['#e8d08a'], MED, MEH],
  gwai: ['Waiter', 'staff', 'man', ['none', 'bun'], 'apron', ['#23262a', '#f4f1e8'], ['#23262a'], ['#fff'], MED, MEH],
  gmus: ['Musician', 'staff', 'man', ['none', 'bun', 'fedora'], 'shirt', ['#1c1e24', '#5a2a3a'], ['#1c1e24'], ['#23262a'], MED, MEH]
});
// kept whole wherever the cut is
export const matKeep = patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82 }), { kit: 1, noclip: 1, cap: false });
export const keep = (a, f, o = {}) => { const m = one(a.s, f, { mat: matKeep, ...o }); m.frustumCulled = false; return m; };

// a lattice girder from p to q: four chords w apart and h high, with bracing
export function truss(b, p, q, w, h, col, o = {}) {
  const d = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]), L = d.length(), u = d.clone().normalize(), up = Math.abs(u.y) > .9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0), s = new THREE.Vector3().crossVectors(u, up).normalize(), v = new THREE.Vector3().crossVectors(s, u).normalize(), n = Math.max(1, Math.round(L / (o.bay || Math.max(w, h) * 1.1))), r = o.r || .08, r2 = o.r2 || r * .6;
  const at = (k, i, j) => [p[0] + d.x * k + s.x * i * w / 2 + v.x * j * h / 2, p[1] + d.y * k + s.y * i * w / 2 + v.y * j * h / 2, p[2] + d.z * k + s.z * i * w / 2 + v.z * j * h / 2];
  const C = o.flat ? [[0, -1], [0, 1]] : [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (const [i, j] of C) b.bar(at(0, i, j), at(1, i, j), r, col, { seg: o.seg || 5 });
  for (let k = 0; k < n; k++) { const m = C.length; for (let c = 0; c < (m === 2 ? 1 : 4); c++) { const A = C[c], B = C[(c + 1) % m], z = (k + c) % 2; b.bar(at(k / n, ...(z ? A : B)), at((k + 1) / n, ...(z ? B : A)), r2, col, { seg: 4 }); if (o.posts !== 0) b.bar(at(k / n, ...A), at(k / n, ...B), r2, col, { seg: 4 }); } }
}
// a round tower with rings of windows and a pointed roof
export function tower(b, x, z, r, y0, y1, col, o = {}) {
  const sg = o.seg || 18; b.cyl(o.r2 ?? r, r, y1 - y0, x, y0, z, col, { seg: sg }); if (o.band) for (const y of [y0 + .1, y1 - .5]) b.cyl(r + .16, r + .16, .4, x, y, z, o.band, { seg: sg }); if (o.crown) { b.cyl(r + .5, r + .1, .8, x, y1, z, col, { seg: sg }); const n = Math.round(r * 4); for (let i = 0; i < n; i += 1) b.box(.55, .8, .4, x + Math.sin(i / n * PI * 2) * (r + .3), y1 + .8, z + Math.cos(i / n * PI * 2) * (r + .3), col, { ry: i / n * PI * 2 }); }
  if (o.roof) { b.cyl(0, r + .7, o.rh || r * 2, x, y1 + (o.crown ? .8 : 0), z, o.roof, { seg: sg }); b.cyl(.04, .05, 1.2, x, y1 + (o.rh || r * 2), z, '#d8a84a', ME); b.sph(.18, x, y1 + (o.rh || r * 2) + 1.2, z, '#d8a84a', ME); }
  if (o.win) for (let y = y0 + 2; y < y1 - 1.6; y += o.step || 3.4) for (let i = 0; i < (o.nw || 5); i++) { const q = i * PI * 2 / (o.nw || 5) + y * .7, k = lerp(r, o.r2 ?? r, (y - y0) / (y1 - y0)); b.box(.7, 1.2, .2, x + Math.sin(q) * k, y, z + Math.cos(q) * k, (i * 3 + Math.round(y)) % 4 ? o.win : '#ffd98a', { ry: q, glow: (i * 3 + Math.round(y)) % 4 ? .1 : .9 }); }
}
export function gearwheel(b, r, n, w, x, y, z, col, o = {}) { b.cyl(r * .92, r * .92, w, x, y, z, col, { rx: H, mid: 1, seg: 28, ...ME }); for (let i = 0; i < n; i++) { const q = i * PI * 2 / n; b.box(r * PI * .95 / n, r * .2, w, x + Math.cos(q) * r, y + Math.sin(q) * r - r * .1, z, col, { rz: q + H, ...ME }); } b.cyl(r * .16, r * .16, w * 1.8, x, y, z, o.hub || '#6a5a3a', { rx: H, mid: 1, seg: 12, ...ME }); if (o.holes !== 0) for (let i = 0; i < 5; i++) b.cyl(r * .17, r * .17, w * 1.04, x + Math.cos(i * 1.257) * r * .55, y + Math.sin(i * 1.257) * r * .55, z, o.dark || '#3a2f24', { rx: H, mid: 1, seg: 10 }); }

// a ship's hull as a closed shell: half breadth from form(u, v) with u 0 (stern) to 1 (bow) and v 0 (keel) to 1 (deck)
export function hull(b, h) {
  const { x0, x1, y0, y1, hw, nu = 44, nv = 7, t = .35 } = h, form = h.form || ((u, v) => Math.pow(clamp(1 - Math.pow(clamp((u - .72) / (.28 + .02 * v), 0, 1), 2.1), 0, 1), .8) * Math.pow(clamp(1 - Math.pow(clamp((.16 - u) / .18, 0, 1), 2.4) * (1 - v * .55), 0, 1), .7) * Math.pow(clamp(v * 6 + .12, 0, 1), .45));
  const rk = h.rake ?? 0, P = (i, j, s, k) => { const u = i / nu, v = j / nv, y = lerp(y0, y1, v) + (h.sheer ? h.sheer * Math.pow(Math.abs(u - .45) * 2, 2.4) * v : 0); return [lerp(x0, x1, u) + rk * v * Math.pow(u, 6), y + (k ? (j ? 0 : t) : 0), s * Math.max(.02, form(u, v) * hw - (k ? t : 0))]; };
  const col = (v, k) => k ? (h.inner || '#8a9296') : typeof h.col === 'function' ? h.col(v) : h.col; const mid = [(x0 + x1) / 2, 0, 0];
  for (const s of [-1, 1]) for (let i = 0; i < nu; i++) { for (let j = 0; j < nv; j++) { poly(b, [P(i, j, s, 0), P(i + 1, j, s, 0), P(i + 1, j + 1, s, 0), P(i, j + 1, s, 0)], col(j / nv, 0), [mid[0], (y0 + y1) / 2, 0]); const q = [P(i, j, s, 1), P(i + 1, j, s, 1), P(i + 1, j + 1, s, 1), P(i, j + 1, s, 1)], c = q.reduce((m, p) => [m[0] + p[0] / 4, m[1] + p[1] / 4, m[2] + p[2] / 4], [0, 0, 0]); poly(b, q, col(0, 1), [c[0], c[1], c[2] + s * 9]); } poly(b, [P(i, nv, s, 0), P(i + 1, nv, s, 0), P(i + 1, nv, s, 1), P(i, nv, s, 1)], h.rail || col(1, 0), [lerp(x0, x1, i / nu), y0 - 99, 0]); }
  for (let i = 0; i < nu; i++) { poly(b, [P(i, 0, 1, 0), P(i + 1, 0, 1, 0), P(i + 1, 0, -1, 0), P(i, 0, -1, 0)], col(0, 0), [mid[0], y1 + 50, 0]); }
  return { hb: (x, v = 1) => form(clamp((x - x0) / (x1 - x0), 0, 1), v) * hw - t };
}
// a deck that follows the hull
export function deckOf(b, H2, x0, x1, y, v, col, o = {}) { const n = Math.max(2, Math.round((x1 - x0) / 3)); for (let i = 0; i < n; i++) { const xa = lerp(x0, x1, i / n), xb = lerp(x0, x1, (i + 1) / n), za = Math.max(.05, H2.hb(xa, v)), zb = Math.max(.05, H2.hb(xb, v)); for (const [yy, c] of [[y, 1], [y - (o.t || .2), -1]]) poly(b, [[xa, yy, -za], [xb, yy, -zb], [xb, yy, zb], [xa, yy, za]], c > 0 ? (Array.isArray(col) ? col[i % col.length] : col) : (o.under || '#6a7276'), [(xa + xb) / 2, yy - c * 60, 0]); } }

// something that follows a closed or open line of points; n of them, v metres a second
export function ride(a, what, pts, o = {}) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), !o.open, 'catmullrom', o.tension ?? .5), L = c.getLength(), n = o.n || 1, list = [], p = new THREE.Vector3(), q = new THREE.Vector3(); c.arcLengthDivisions = Math.min(1200, pts.length * 40); c.updateArcLengths();
  for (let i = 0; i < n; i++) { const w = Array.isArray(what) ? what[i % what.length] : what, m = typeof w === 'function' ? one(a.s, b => w(b, i), { mat: o.mat || matKeep }) : mover(a.s, w, Array.isArray(o.tint) ? o.tint[i % o.tint.length] : o.tint || '#fff', { mat: o.mat || matKeep }); m.frustumCulled = false; m.rotation.order = 'YXZ'; list.push(m); }
  moving.push(t => { const s = o.speed ? o.speed(t) : t * (o.v || 4) / L; list.forEach((m, i) => { let u = ((s - (o.gap ? i * o.gap / L : i / n)) % 1 + 1) % 1; if (o.back) u = 1 - Math.abs(u * 2 - 1); c.getPointAt(u, p); m.position.set(p.x, p.y + (o.dy || 0), p.z); if (o.turn !== 0) { c.getPointAt(o.open ? Math.min(1, u + .002) : (u + .002) % 1, q); const dx = q.x - p.x, dy = q.y - p.y, dz = q.z - p.z, h = Math.hypot(dx, dz); if (h + Math.abs(dy) > 1e-5) { m.rotation.y = Math.atan2(-dz, dx) + (o.back && ((s * 2) % 2 + 2) % 2 > 1 ? 0 : 0); m.rotation.z = Math.atan2(dy, h) * (o.pitch ?? 1); } } if (o.open && !o.back) m.visible = u > .004 && u < .996; }); }); return { curve: c, list };
}
// the track itself: rails and sleepers along the same line
export function track(b, curve, o = {}) {
  const n = o.n || Math.round(curve.getLength() / 1.2), g = (o.gauge || 1.1) / 2, up = new THREE.Vector3(0, 1, 0), s = new THREE.Vector3(); let pl = null;
  for (let i = 0; i <= n; i++) { const u = i / n, p = curve.getPointAt(Math.min(1, u)), t = curve.getTangentAt(Math.min(1, u)); s.crossVectors(t, up); if (s.length() < .05) s.set(0, 0, 1); s.normalize(); const L = [p.x + s.x * g, p.y, p.z + s.z * g], R = [p.x - s.x * g, p.y, p.z - s.z * g]; if (pl) { b.bar(pl[0], L, o.r || .07, o.col || '#c0392b', { seg: 5 }); b.bar(pl[1], R, o.r || .07, o.col || '#c0392b', { seg: 5 }); } if (o.tie !== 0) b.bar(L, R, .05, o.tie || '#e8e4da', { seg: 4 }); if (o.post && i % o.post === 0 && p.y - (o.floor || 0) > 1) b.bar([p.x, o.floor || 0, p.z], [p.x, p.y - .1, p.z], .12, o.pc || '#f1ede2', { seg: 6 }); pl = [L, R]; }
}
// things on a belt from x0 to x1, coming round again
export function belt(a, list, x0, x1, y, z, o = {}) {
  const n = o.n || Math.max(1, Math.round(Math.abs(x1 - x0) / (o.gap || 3))), L = Math.abs(x1 - x0), d = Math.sign(x1 - x0), ms = [];
  if (o.table !== 0) a.build(b => { const w = o.w || 1, cx = (x0 + x1) / 2; b.box(L, .12, w, cx, y - .16, z, o.col || '#33383d'); for (const e of [-1, 1]) b.box(L, .16, .08, cx, y - .16, z + e * (w / 2 + .04), o.edge || '#8f979d', ME); const k = Math.max(2, Math.round(L / 2.4)); for (let i = 0; i < k; i++) for (const e of [-1, 1]) if (y - .2 > (o.floor ?? -1e9)) b.box(.1, y - .16 - (o.floor ?? y - 1), .1, lerp(x0, x1, (i + .5) / k), o.floor ?? y - 1, z + e * w * .4, '#6a7278'); });
  for (let i = 0; i < n; i++) { const w = list[i % list.length], m = typeof w === 'function' ? one(a.s, b => w(b, i), { mat: matKit }) : mover(a.s, w, Array.isArray(o.tint) ? o.tint[i % o.tint.length] : o.tint || '#fff', { mat: matKit }); m.frustumCulled = false; if (o.k) m.scale.setScalar(o.k); if (o.ry) m.rotation.y = o.ry; ms.push(m); }
  moving.push(t => { ms.forEach((m, i) => { const step = o.step ? Math.floor(t * (o.v || 1) / o.step) * o.step + Math.min(1, ((t * (o.v || 1) / o.step) % 1) * 3) * o.step : t * (o.v || 1), u = ((step / L + i / n) % 1 + 1) % 1; m.position.set(x0 + d * u * L, y + (o.lift ? o.lift(u) : 0), z); m.visible = u > .01 && u < .99; o.each?.(m, u, i, t); }); }); return ms;
}
// something that swings, turns or bobs: f(mesh, t)
export const spin = (a, f, build, o = {}) => { const m = one(a.s, build, { mat: o.mat || matKeep }); m.frustumCulled = false; if (o.at) m.position.set(...o.at); moving.push(t => f(m, t)); return m; };

// more ways to finish a room
Object.assign(LOOK, {
  pink: { floor: [2, '#f6dfe2', '#e8b8c4'], wall: [4, '#f0c4cc', '#f8dce0'], ceil: '#fbeef0', fr: [0, '#f1d8dc', '#e4bcc4'], light: L.warm }, mint: { floor: [2, '#eaf4ec', '#a8d4bc'], wall: [4, '#bfe0cc', '#d8efe0'], ceil: '#f0f8f2', fr: [0, '#d4e8da', '#b4d4c0'], light: L.warm },
  sky: { floor: F.lino, wall: [4, '#a8cce4', '#c4deee'], ceil: '#e6f2fa', fr: [0, '#d0e2ee', '#b0ccde'], light: L.day }, choc: { floor: [2, '#c89a6a', '#8a5a34'], wall: [6, '#a8744a', '#7a4a2a'], ceil: '#e8d0b0', fr: [0, '#8a5a34', '#6a4226'], light: L.gold },
  space: { floor: F.steel, wall: [0, '#c4d0d8', '#aab8c2'], ceil: '#d8e2e8', fr: [0, '#9aa8b2', '#8494a0'], light: [200, 228, 250] }, marble: { floor: [2, '#efe9dc', '#c9b894'], wall: W.marble, ceil: '#f2ecdf', fr: [0, '#e6dcc6', '#d2c4a6'], light: L.gold },
  sand: { floor: [2, '#d8c090', '#c8ac78'], wall: [14, '#e0c894', '#ccb07a'], ceil: '#c8ac78', fr: [2, '#d2b680', '#bea068'], light: L.gold }, red: { floor: F.plank, wall: [0, '#b83a30', '#a83026'], ceil: '#7a2a22', fr: [1, '#8a2a22', '#6a1f1a'], light: L.gold },
  green: { floor: F.parquet, wall: [4, '#4a7a5a', '#5a8a6a'], ceil: '#d8d0b8', fr: [1, '#6a4a30', '#543a24'], light: L.gold }, plaster: { floor: F.plank, wall: [0, '#efe6d2', '#e2d6bc'], ceil: '#d8c8a4', fr: [1, '#7a5636', '#5e4028'], light: L.warm },
  iron: { floor: F.steel, wall: [9, '#7a5a4a', '#5a4236'], ceil: '#4a4440', fr: [0, '#5a504a', '#48403c'], light: [255, 180, 110] }, violet: { floor: F.carpetB, wall: [4, '#5a4a7a', '#6e5c90'], ceil: '#3a3054', fr: [1, '#4a3c64', '#3a2e50'], light: L.gold },
  mud: { floor: [0, '#b08a5c', '#b08a5c'], wall: [0, '#c49a68', '#b48a58'], ceil: '#8a6a44', fr: [0, '#a8804e', '#947044'], light: L.gold }, wax: { floor: [0, '#e8b050', '#d89a3a'], wall: [6, '#f0c060', '#d89a34'], ceil: '#e8b048', fr: [0, '#e0a43c', '#c88a2a'], light: [255, 214, 130] }
});
// a whole floor from one list: [name, share of the width, look, things, note, other options]; null leaves a gap
export function storey(y, h, x0, x1, list, o = {}) { const g = o.gap ?? .7, n = list.length, W2 = x1 - x0 - g * (n - 1), sum = list.reduce((s, q) => s + (Array.isArray(q) ? q[1] : q), 0), { gap, ...rest } = o; let x = x0; for (const q of list) { const w = W2 * (Array.isArray(q) ? q[1] : q) / sum; if (Array.isArray(q)) room(q[0], x, x + w, q[5]?.y ?? y, q[5]?.h ?? h, q[2], q[3], { ...rest, note: q[4], ...q[5] }); x += w + g; } }
// a row of caves in the same way: [name, share, things, note, colours, other options]
export function hollow(y, h, x0, x1, cols, list, o = {}) { const g = o.gap ?? 2.4, n = list.length, W2 = x1 - x0 - g * (n - 1), sum = list.reduce((s, q) => s + (Array.isArray(q) ? q[1] : q), 0), { gap, ...rest } = o; let x = x0; for (const q of list) { const w = W2 * (Array.isArray(q) ? q[1] : q) / sum; if (Array.isArray(q)) cave(q[0], x, x + w, q[5]?.y ?? y, q[5]?.h ?? h, q[4] || cols, q[2], { drip: 0, ...rest, note: q[3], ...q[5] }); x += w + g; } }
// round-topped trees, firs and so on are props; this is a quick hill of them
export const wheelOf = (r, n, col, cab) => b => { for (const z of [-1.1, 1.1]) { b.tor(r, .16, 0, 0, z, col, { seg: n * 3, ts: 5 }); b.tor(r * .84, .08, 0, 0, z, col, { seg: n * 3, ts: 4 }); for (let i = 0; i < n; i++) { const q = i * PI * 2 / n; b.bar([0, 0, z], [Math.cos(q) * r, Math.sin(q) * r, z], .07, col, { seg: 4 }); } } b.cyl(.6, .6, 3.2, 0, 0, 0, cab || '#e8b03a', { rx: H, mid: 1, seg: 14 }); };
// a solid block of masonry with any outline in x, y: a body from z0 to z1 with coursed sides, and its cut face in the skin named
let mN = 0; export function mass(a, pts, skin, z0, z1, ca = [.62, .59, .53], cb = [.54, .51, .46], w = 1.6, h = .8, o = {}) {
  const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))); for (const q of o.holes || []) sh.holes.push(new THREE.Path(q.map(p => new THREE.Vector2(p[0], p[1])))); const g = new THREE.ExtrudeGeometry(sh, { depth: z1 - z0, bevelEnabled: false, curveSegments: 8 }); g.translate(0, 0, z0); g.deleteAttribute('uv');
  const v = c => c.map(x => (x * .8).toFixed(3)).join(','), m = patch(new THREE.MeshStandardMaterial({ roughness: .95 }), { hull: 1, id: 'mass' + mN++, capColor: v(ca), fColor: (o.col || STONE(ca, cb, w, h)).replace(/vF\.x(?![yz])/g, '(vF.x+vF.z)') }); const q = mesh(g, m, a.s); q.frustumCulled = false; if (skin) a.G.sheet(a.s, pts, a.skins[skin] || a.soil, z0, z1); return q;
}
// painted scenery on a wall: bands of sky from low to high, a sun or moon, then ridges one in front of the other
const SCN = {
  desert: [['#f6d49a', '#f4c487', '#e8b48c', '#bcb4b8', '#94aec8', '#7a9ec4'], [[.34, .22, 'mesa', '#c47a5a'], [.2, .2, 'mesa', '#a85a3c'], [.1, .05, 'hill', '#d8a468']], [.74, .56, .1, '#fff0c0']],
  alps: [['#dcecf4', '#c4dff0', '#a4cce8', '#84b8e0', '#6aa4d4'], [[.4, .4, 'peak', '#c4d4e4'], [.26, .3, 'peak', '#8aa4b8'], [.16, .1, 'hill', '#6a9a5a'], [.08, .05, 'hill', '#5a8a46']], [.2, .8, .07, '#fff6d0']],
  sea: [['#f2e4c8', '#d8e4e0', '#b4d8e4', '#8cc4e0', '#74b0d8'], [[.3, 0, 'hill', '#3a8aa8'], [.2, .015, 'hill', '#2f7a98'], [.1, .02, 'hill', '#4a9ab0']], [.7, .6, .08, '#fff4c8']],
  dusk: [['#f0a060', '#e88068', '#b8628a', '#6a4a8a', '#3a3468', '#23244a'], [[.2, .16, 'hill', '#4a3a5a'], [.1, .1, 'hill', '#2f2a44']], [.5, .3, .12, '#ffe0a0']],
  city: [['#e8dcc8', '#d0d8dc', '#b0ccdc', '#90b8d4'], [[.3, .4, 'city', '#a8b4c0'], [.18, .34, 'city', '#7a8a9a'], [.08, .2, 'city', '#5a6a78']], null],
  mars: [['#f0c8a0', '#e8b088', '#d89870', '#c08468', '#a07468'], [[.24, .2, 'mesa', '#b86a48'], [.14, .12, 'hill', '#a05434'], [.06, .05, 'hill', '#c0704a']], [.3, .7, .05, '#f4f4ff']],
  polar: [['#e8f0f4', '#d0e2ec', '#b0d0e4', '#90bcdc', '#7aa8d0'], [[.2, .2, 'peak', '#d4e2ec'], [.12, .06, 'hill', '#eef4f8']], [.6, .4, .06, '#fff8e0']],
  jungle: [['#d8e8c8', '#b8dcc4', '#90c8c0', '#74b4c4'], [[.4, .2, 'hill', '#6aa27a'], [.3, .16, 'tree', '#4a8a52'], [.16, .14, 'tree', '#34723e']], null],
  hell: [['#ffb050', '#f07a3a', '#c8482a', '#7a2a24', '#3a1a20'], [[.3, .3, 'peak', '#5a2a24'], [.12, .14, 'peak', '#2f1a1a']], null]
};
export function scenery(b, x0, x1, y0, y1, z, kind = 'alps', sd = 1) {
  const w = x1 - x0, h = y1 - y0, [sky, rid, sun] = SCN[kind], C = [(x0 + x1) / 2, (y0 + y1) / 2, z - 99], hs = i => { const v = Math.sin((i + sd * 7.3) * 127.1) * 43758.5; return v - Math.floor(v); }; let k = 0;
  const f = (pts, c) => poly(b, pts.map(p => [x0 + p[0] * w, y0 + p[1] * h, z + k * .05]), c, C);
  sky.forEach((c, i) => f([[0, i / sky.length], [1, i / sky.length], [1, (i + 1) / sky.length], [0, (i + 1) / sky.length]], c));
  if (sun) { k++; const [sx, sy, r, c] = sun, n = 22, R = r * h; for (let i = 0; i < n; i++) f([[sx, sy], [sx + Math.cos(i / n * PI * 2) * R / w, sy + Math.sin(i / n * PI * 2) * r], [sx + Math.cos((i + 1) / n * PI * 2) * R / w, sy + Math.sin((i + 1) / n * PI * 2) * r]], c); }
  rid.forEach(([base, amp, t, c], q) => { k++; const n = Math.max(6, Math.round(w / (t === 'city' ? 1.6 : t === 'tree' ? 1.4 : t === 'hill' ? 1.2 : 2.6))), y = i => t === 'hill' ? base + amp * (.5 + .5 * Math.sin(i * .5 + q * 2 + sd)) : base + amp * hs(i + q * 31) * (t === 'peak' ? (i % 2 ? 1 : .35) : 1); for (let i = 0; i < n; i++) { const a = i / n, d = (i + 1) / n, ya = y(i), yb = y(i + 1); if (t === 'mesa' || t === 'city') f([[a, 0], [d, 0], [d - (t === 'mesa' ? .12 / n : 0), ya], [a + (t === 'mesa' ? .12 / n : 0), ya]], c); else if (t === 'tree') { f([[a, 0], [d, 0], [d, ya], [a, ya]], c); f([[a - .3 / n, ya], [d + .3 / n, ya], [(a + d) / 2, ya + .1]], c); } else f([[a, 0], [d, 0], [d, yb], [a, ya]], c); if (t === 'peak' && base > .25 && i % 2 && ya > base + amp * .5) f([[a - .3 / n, ya - (ya - y(i - 1)) * .3], [a + .3 / n, ya - (ya - yb) * .3], [a, ya]], '#f6fafc'); } });
}
// a big pair of doors with a frame, steps and a lamp each side, on the wall at z
export function portal(b, x, y, z, w, h, o = {}) { const c = o.col || '#7a4a28', f = o.frame || '#e6dcc4'; b.box(w + .9, h + .5, .3, x, y, z, f); b.box(w + 1.5, .4, .7, x, y + h + .5, z + .1, f); for (const e of [-1, 1]) { b.box(w / 2 - .06, h, .2, x + e * w / 4, y, z + .16, c); b.box(w / 2 - .6, h * .36, .1, x + e * w / 4, y + h * .54, z + .26, o.panel || c, {}); b.box(w / 2 - .6, h * .34, .1, x + e * w / 4, y + h * .1, z + .26, o.panel || c); b.sph(.1, x + e * .28, y + h * .46, z + .36, '#d8a84a', ME); b.cyl(.2, .14, .5, x + e * (w / 2 + 1.1), y + h * .62, z + .4, '#ffe0a0', { glow: 1.4, seg: 8 }); } if (o.sign) b.box(w + 1, .8, .2, x, y + h + 1.1, z + .2, o.sign); }
// the sea with a hole in the shape of a ship's waterline: half breadth hb(x) from x0 to x1 round the centre line z = cz. No walls round the hole, so under the ship one looks straight through the water
export function sea0(a, o) {
  const { x0, x1, hb, cz = 0, y0, y1 = 0 } = o, X = a.X - .2, zf = a.ZF - .2, zb = a.ZB + .3, sh = new THREE.Shape([[-X, zf], [X, zf], [X, zb], [-X, zb]].map(([x, z]) => new THREE.Vector2(x, -z))), hp = []; for (let i = 0; i <= 60; i++) { const x = lerp(x0, x1, i / 60); hp.push([x, Math.max(.02, hb(x))]); }
  sh.holes.push(new THREE.Path([...hp.map(([x, z]) => new THREE.Vector2(x, -(cz + z))), ...hp.reverse().map(([x, z]) => new THREE.Vector2(x, -(cz - z)))])); const e = new THREE.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: false }); e.rotateX(-H); e.translate(0, y0, 0); const s = e.index ? e.toNonIndexed() : e, Q = s.attributes.position, N = s.attributes.normal, P = [], M = [];
  for (let i = 0; i < Q.count; i += 3) { let rim = 0; for (let k = 0; k < 3; k++) if (Math.abs(Math.abs(Q.getX(i + k)) - X) < .01 || Math.abs(Q.getZ(i + k) - zf) < .01 || Math.abs(Q.getZ(i + k) - zb) < .01) rim++; if ((Math.abs(N.getY(i)) < .5 && rim < 3) || N.getY(i) < -.5) continue; for (let k = 0; k < 3; k++) { P.push(Q.getX(i + k), Q.getY(i + k), Q.getZ(i + k)); M.push(N.getX(i + k), N.getY(i + k), N.getZ(i + k)); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(M, 3)); g.setAttribute('aR', new THREE.BufferAttribute(new Float32Array(P.length / 3), 1)); const w = water(a.s, -X, y0, zb, X, y1, zf, o.top, o.deep); w.geometry = g; return w;
}
