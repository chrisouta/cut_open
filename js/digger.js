// The digger: carves extra rooms, caves, shafts and slides out of the solid part of a model after it has been built.
// A model's digs live in js/dig/<id>.js and are written as short lists: what stands along the back wall, what stands in
// rows, what hangs from the ceiling and who is there.
import * as THREE from 'three';
import { put, slab, one, matKit, boxOf } from './kit.js';
import { R, F, W, L, rooms } from './plan.js';
import { NOW, water, fb } from './solid.js';
import { lightRoom, fireGlow, lerp, clamp, rnd, rr, pick, patch } from './core.js';
import { poly, mover } from './shape.js';
import { moving } from './navy.js';
import { PI, H, T, M, WD, WD2, DK, seq, D } from './props5.js';
import './props2.js'; import './props3.js'; import './props4.js'; import './props6.js';
export { put, slab, one, matKit, F, W, L, rooms, water, fb, lightRoom, fireGlow, lerp, clamp, rnd, rr, pick, poly, mover, moving, PI, H, T, M, WD, WD2, DK, seq, D, THREE };

export const DUG = []; // places dug since the model was opened, for the place finder
const Z = { zone: 'M' }, ZW = { zone: 'M', whole: 1 };
const mCave = patch(new THREE.MeshStandardMaterial({ roughness: .95, vertexColors: true, side: THREE.DoubleSide }), { hull: 1, id: 'dgcv', cap: false, interior: 1, fColor: '{vec3 c=vColor.rgb*(1.02+.26*hs(vF.xy*1.7+vF.z)+.16*hs(vF.xy*6.));c*=1.-.22*ln(vF.y*.8+sin(vF.x*.25)*.6+vF.z*.05,.04);diffuseColor.rgb=c;}' });

// how a room is finished: floor, wall, ceiling, the frame around it, light
export const LOOK = {
  timber: { floor: F.plank, wall: [1, '#b98a5a', '#a87a4c'], ceil: '#9a7448', fr: [1, WD2, '#5a3d24'], light: L.warm },
  log: { floor: F.plank, wall: [1, '#c89a68', '#b08050'], ceil: '#a8845a', fr: [1, '#7a5230', '#54391f'], light: L.gold },
  stone: { floor: [18, '#a89f8c', '#958c7a'], wall: [14, '#a89f8c', '#938a78'], ceil: '#8f8674', fr: [18, '#9a917e', '#877e6c'], light: L.gold },
  dark: { floor: [18, '#6a6470', '#5a5460'], wall: [14, '#6e6874', '#5c5662'], ceil: '#4c4654', fr: [18, '#5a5260', '#4c4552'], light: L.gold },
  brick: { floor: [2, '#a59a88', '#8d8372'], wall: W.brick, ceil: '#7a5a4a', fr: [9, '#8f5a48', '#6f4236'], light: L.warm },
  tile: { floor: F.tileB, wall: W.tile, ceil: '#e2e6e2', fr: [0, '#cfccc2', '#c2bfb4'], light: L.cool },
  lab: { floor: F.linoB, wall: [6, '#e4eaea', '#c4d2d4'], ceil: '#e8ecea', fr: [0, '#cfd2ce', '#bfc3c0'], light: L.cool },
  conc: { floor: F.conc, wall: [17, '#b8b5aa', '#aeaba0'], ceil: '#a8a59a', fr: [17, '#b5b2a8', '#a5a298'], light: L.work },
  steel: { floor: F.steel, wall: W.steel, ceil: '#7a8284', fr: [0, '#7a8284', '#6a7274'], light: L.work },
  velvet: { floor: F.carpetR, wall: W.mahog, ceil: '#5a3a2a', fr: [1, '#5a3a2a', '#4a2f22'], light: L.gold },
  cream: { floor: F.parquet, wall: W.cream, ceil: '#e8e0cc', fr: [0, '#d8d0bc', '#c8c0ac'], light: L.warm },
  ice: { floor: [0, '#b8e0ee', '#a8d4e6'], wall: [14, '#c4e8f4', '#a4d4e8'], ceil: '#c8ecf6', fr: [14, '#b0dcec', '#98cce0'], light: [196, 230, 250] },
  night: { floor: F.carpetB, wall: [0, '#1f2a44', '#1a2438'], ceil: '#141c2e', fr: [0, '#2a3448', '#222a3c'], light: [120, 140, 200] },
  white: { floor: F.lino, wall: [0, '#eceae4', '#e0ded6'], ceil: '#f0eee8', fr: [0, '#d8d6ce', '#c8c6be'], light: L.day },
  gold: { floor: [12, '#c89a4a', '#a87a34'], wall: [6, '#e0c078', '#c8a050'], ceil: '#e8cc88', fr: [0, '#b89048', '#a07a38'], light: L.gold },
};
const depth = [-8, 5];
let C = null;

// put a list of things into a room; every entry is made by B, V, G, A or is a function
const run = (r, items) => { for (const it of items || []) it?.(r); };
const nm = (n, i) => Array.isArray(n) ? n[i % n.length] : n;
export const B = (list, step = 2.2, o = {}) => r => { const a = r.x0 + (o.x?.[0] ?? .5), b = o.x?.[1] !== undefined ? r.x0 + o.x[1] : r.x1 - .5, n = Math.max(1, Math.round((b - a) / step)); for (let i = 0; i < n; i++) { const p = nm(list, i); if (!p) continue; const bx = boxOf(p), k = o.k ?? 1, kz = Array.isArray(k) ? k[2] : k; C.put(p, lerp(a, b, (i + .5) / n), r.y + (o.y ?? .04), r.zb + .1 - bx[2] * kz + (o.z ?? 0), o.ry ?? 0, nm(o.tint ?? null, i), k); } };
export const V = (list, z, step, o = {}) => r => { const a = r.x0 + (o.x?.[0] ?? .5), b = o.x?.[1] !== undefined ? r.x0 + o.x[1] : r.x1 - .5, n = Math.max(1, Math.round((b - a) / step)); for (let i = 0; i < n; i++) { const p = nm(list, i); if (p) C.put(p, lerp(a, b, (i + .5) / n), r.y + (o.y ?? .04), z, (o.ry ?? 0) + (o.wob ? rr(-o.wob, o.wob) : 0), nm(o.tint ?? null, i), o.k ?? 1); } };
export const G = (list, z, step, o = {}) => r => { const a = r.x0 + (o.x?.[0] ?? .4), b = o.x?.[1] !== undefined ? r.x0 + o.x[1] : r.x1 - .4, n = Math.max(1, Math.round((b - a) / step)); for (let i = 0; i < n; i++) { const p = nm(list, i); if (p) C.force(p, lerp(a, b, (i + .5) / n), r.y + r.h - (o.dy ?? .06) - (o.jit ? rnd() * o.jit : 0), z, o.ry ?? 0, nm(o.tint ?? null, i), o.k ?? 1); } };
export const A = (n, x, z, o = {}) => r => C.force(n, x < 0 ? r.x1 + x : r.x0 + x, r.y + (o.y ?? .04), z, o.ry ?? 0, o.tint ?? null, o.k ?? 1);
// people: roles, how many, what they do, what is said about them
export const P = (roles, n, act, note, o = {}) => r => C.folk(Array.isArray(roles) ? roles : [roles], [r.x0 + (o.x?.[0] ?? .8), o.x?.[1] !== undefined ? r.x0 + o.x[1] : r.x1 - .8], o.z || [r.zb + 2, -.2], () => r.y + .04 + (o.y ?? 0), n, { act, where: r.name, note: note ? [].concat(note) : '', tool: o.tool, must: o.must ?? Math.min(3, n), yaw: o.yaw });
// somebody in one exact spot
export const one1 = (role, x, z, act, note, o = {}) => r => C.who(role, x < 0 ? r.x1 + x : r.x0 + x, r.y + .04 + (o.y ?? 0), z, { act, where: r.name, note, yaw: o.yaw ?? 0, tool: o.tool || '', to: o.to ? [r.x0 + o.to[0], r.y + .04 + (o.y ?? 0), o.to[1]] : undefined });
// something built on the spot: f(b, r)
export const X = (f, o) => r => C.build(b => f(b, r), o);
// something that moves: f(mesh, t, r)
export const Mv = (name, tint, f, o = {}) => r => { const m = mover(C.s, name, tint || '#fff', { mat: matKit, ...o }); m.frustumCulled = false; moving.push(t => f(m, t, r)); };

const place = (name, x0, x1, y, h, note) => DUG.push([name, (x0 + x1) / 2, y + h * .46, -3, Math.max(15, (x1 - x0) * .86 + 4, h * 2.4), 10, 6, null, note || 'Dug out of the solid, and moved into at once.']);

// a built room
export function room(name, x0, x1, y, h, look, items, o = {}) {
  const k = LOOK[look] || LOOK.stone, z0 = o.z0 ?? depth[0], z1 = o.z1 ?? depth[1], t = .35;
  NOW.G.hole(x0 - t, y - t, x1 + t, y + h + t, z0 - t, z1 + t); slab(x0 - t, y - t, z0 - t, x1 + t, y, z1 + t, ...k.fr, .6, { ...ZW, out: NOW.G.out }); slab(x0 - t, y + h, z0 - t, x1 + t, y + h + t, z1 + t, ...k.fr, .6, { ...ZW, out: NOW.G.out });
  const r = R('', x0, x1, z0, z1, name, { y, h, zone: 'M', floor: k.floor, wall: k.wall, ceil: k.ceil, light: k.light, sides: 'NEW', wt: t, k: 1.08, dress: false, lampAt: null, out: NOW.G.out, ...o }); r.zb = z0 + t; r.look = look;
  if (!o.bare && h > 3.4 && ['timber', 'log', 'stone', 'dark', 'brick'].includes(look)) C.build(b => { const n = Math.max(2, Math.round((x1 - x0) / 4)), stone = look === 'stone' || look === 'dark' || look === 'brick'; for (let i = 0; i <= n; i++) { const x = clamp(lerp(x0, x1, i / n), x0 + .2, x1 - .2); if (stone) { b.box(.5, h - .7, .34, x, y, z0 + t + .16, k.fr[1]); b.box(.7, .22, .5, x, y + h - .9, z0 + t + .2, k.fr[2]); b.box(.44, .3, z1 - z0 - 1, x, y + h - .36, (z0 + z1) / 2, k.fr[2]); } else { b.box(.26, h - .3, .26, x, y, z0 + t + .14, k.fr[1]); b.box(.24, .3, z1 - z0 - 1, x, y + h - .36, (z0 + z1) / 2, k.fr[1]); b.bar([x, y + h - 1.4, z0 + t + .2], [x, y + h - .3, z0 + t + 1.2], .1, k.fr[2], { seg: 4 }); } } });
  run(r, items); place(name, x0, x1, y, h, o.note); return r;
}

// a natural cave with a flat floor; cols are the colours of its rock
export function cave(name, x0, x1, y, h, cols, items, o = {}) {
  const zb = o.z0 ?? -9, zf = 6, n = Math.max(12, Math.round((x1 - x0) * .55)), cx = (x0 + x1) / 2, cy = y + h * .42, w = (x1 - x0) / 2, Q = [], fl = Math.max(3, Math.round((x1 - x0) / 5));
  for (let i = 0; i <= fl; i++) Q.push([lerp(x0 + w * .06, x1 - w * .06, i / fl), y]); for (let i = 1; i < n; i++) { const a = i / n * PI, e = .84 + .3 * (fb(i * 1.7 + x0, y) + .5) * .5; Q.push([cx + Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), .6) * w, y + .25 + Math.pow(Math.sin(a), .5) * (h - .25) * e]); }
  NOW.G.holeP(Q, zb, zf); const m = Q.length, S = 5;
  C.build(b => {
    const pt = (i, j) => { const [px, py] = Q[i % m], k = j / S, q = 1 - .12 * k * k, v = j ? (fb(px * .5 + j * 3.1, py * .5 + j) ) * .9 : 0; return [cx + (px - cx) * q + v * .5, py === y ? y : Math.max(y + .1, cy + (py - cy) * q + v), lerp(zf, zb, k)]; };
    for (let i = 0; i < m; i++) for (let j = 0; j < S; j++) poly(b, [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)], cols[(i * 7 + j * 3 + (i >> 1)) % cols.length], [cx + (Q[i][0] - cx) * 9, cy + (Q[i][1] - cy) * 9, 0]);
// the back wall: a crumpled sheet of facets that fills the outline, a little deeper in the middle
    const E = Array.from({ length: m }, (_, i) => pt(i, S)), lo = Math.min(...E.map(p => p[0])) - .3, hi = Math.max(...E.map(p => p[0])) + .3, nc = Math.max(6, Math.round((hi - lo) / 1.9)), nr = Math.max(3, Math.round(h / 1.5));
    const roof = x => { let t = y; for (let i = 0; i < m; i++) { const a = E[i], c = E[(i + 1) % m]; if ((a[0] - x) * (c[0] - x) <= 0 && a[0] !== c[0]) t = Math.max(t, lerp(a[1], c[1], (x - a[0]) / (c[0] - a[0]))); } return t; };
    const bk = (i, j) => { const u = i / nc, v = j / nr, x = lerp(lo, hi, u) + (j % 2 && i && i < nc ? .5 : 0) * (hi - lo) / nc, t = roof(clamp(x, lo + .31, hi - .31)) + .35, e = i === 0 || i === nc || j === nr; return [x + (e ? 0 : fb(i * 3.7 + x0, j * 5.1) * 1.3), j ? lerp(y, t, v) + (e ? 0 : fb(i * 2.3, j * 3.9 + y) * .9) : y - .02, e ? zb + .04 : zb - 1.3 * Math.sin(u * PI) * Math.sin(Math.min(1, v + .3) * H) + fb(i * 1.9 + x0, j * 2.7 + 5) * 1.9]; };
    for (let i = 0; i < nc; i++) for (let j = 0; j < nr; j++) { const A = bk(i, j), B = bk(i + 1, j), C2 = bk(i + 1, j + 1), D2 = bk(i, j + 1), q = (i * 5 + j * 7 + ((i * j) % 3)) % cols.length; if ((i + j) % 2) { poly(b, [A, B, C2], cols[q], [cx, cy, zb - 60]); poly(b, [A, C2, D2], cols[(q + 1) % cols.length], [cx, cy, zb - 60]); } else { poly(b, [A, B, D2], cols[q], [cx, cy, zb - 60]); poly(b, [B, C2, D2], cols[(q + 1) % cols.length], [cx, cy, zb - 60]); } }
  }, { mat: mCave });
  const top = x => { let best = y + h * .6; for (let i = fl; i < m; i++) { const a = Q[i], b = Q[(i + 1) % m]; if ((a[0] - x) * (b[0] - x) <= 0 && a[1] !== y) best = Math.min(a[1], b[1]); } return best; };
  C.build(b => { const N = o.drip ?? Math.round((x1 - x0) * .9); for (let i = 0; i < N; i++) { const x = rr(x0 + 1.5, x1 - 1.5), z = rr(zb + 1, -.4), t = top(x) - .3 - (z < -5 ? .5 : .1), l = rr(.4, h * .3); b.cyl(rr(.12, .3), .02, l, x, t - l, z, cols[i % cols.length], { seg: 6 }); if (i % 3 === 0 && !o.clear) b.cyl(.02, rr(.14, .32), l * .6, x, y, Math.min(z, -5.4), cols[(i + 1) % cols.length], { seg: 6 }); } for (let i = 0; i < (x1 - x0) * .7; i++) b.rock(rr(.2, .7), rr(x0 + 1, x1 - 1), y + .05, zb + rr(.2, 1.4), cols[i % cols.length]); });
  lightRoom(x0, x1, y, y + h, o.light || L.warm, o.k ?? 1.3, false); const r = { deck: '', x0: x0 + w * .08, x1: x1 - w * .08, z0: zb, z1: zf, y, h, name, open: 1, zb: zb + 1.2, L: x1 - x0, top }; rooms.push(r); run(r, items); place(name, x0, x1, y, h, o.note); return r;
}

// water on the floor of a room or a cave, from x0 to x1 measured from its left end
export const pool = (x0, x1, dep = .5, a = [.25, .70, .80], b = [.08, .38, .52], z = [-7, 5]) => r => { const l = r.x0 + x0, q = x1 < 0 ? r.x1 + x1 : r.x0 + x1; water(C.s, l, r.y + .05, z[0], q, r.y + dep, z[1], a, b); };

// a shaft straight up and down with a ladder and somebody climbing it, or with a cage that goes up and down
export function shaft(x, y0, y1, o = {}) {
  const w = o.w ?? .9, cols = o.cols || ['#6d655d', '#5f5850']; NOW.G.hole(x - w, y0, x + w, y1, -3, 3);
  C.build(b => { const h = y1 - y0; b.box(w * 2, h, .2, x, y0, -3.1, cols[0]); for (const e of [-1, 1]) b.box(.16, h, 6, x + e * (w + .02), y0, 0, cols[1]); if (o.cage) { for (const e of [-1, 1]) b.box(.08, h, .12, x + e * (w - .14), y0, -1.6, '#8f979d'); } else { for (const e of [-.22, .22]) b.box(.05, h, .05, x + e, y0, -1.2, o.lad || '#c8a060'); for (let v = .2; v < h; v += .34) b.box(.44, .045, .05, x, y0 + v, -1.2, o.lad || '#c8a060'); } for (let v = 2; v < h; v += 5) b.box(.3, .12, .1, x, y0 + v, -2.9, '#ffe9b0', { glow: 2 }); }); lightRoom(x - w, x + w, y0, y1, o.light || L.warm, .85, false);
  if (o.cage) { C.build(b => {}); const m = one(C.s, b => { const q = w - .16; b.box(q * 2, .1, 2, 0, 0, -1, o.cage); b.box(q * 2, .1, 2, 0, 2.3, -1, o.cage); for (const e of [-1, 1]) for (const z of [-1.9, -.1]) b.box(.08, 2.3, .08, e * (q - .04), .05, z, o.cage); b.bar([0, 2.4, -1], [0, 3.4, -1], .03, DK); }, { mat: matKit }); m.frustumCulled = false; const T0 = (y1 - y0 - 3.4); moving.push(t => { const u = (Math.sin(t * .22 + x) + 1) / 2, s = u * u * (3 - 2 * u); m.position.set(x, y0 + .1 + T0 * s, 0); }); }
  else if (o.who) for (let i = 0; i < (o.n ?? 1); i++) C.who(o.who, x, y0 + (y1 - y0) * (i + .6) / ((o.n ?? 1) + .4), -.86, { act: 'climb', to: [x, Math.min(y1 - 2, y0 + (y1 - y0) * (i + .6) / ((o.n ?? 1) + .4) + 4), -.86], where: o.name || 'Ladder shaft', yaw: PI, note: o.note || 'Halfway. The worst place to forget something.' });
  rooms.push({ deck: '', x0: x - w, x1: x + w, z0: -3, z1: 3, y: y0, h: y1 - y0, name: o.name || 'Ladder shaft', open: 1 });
}

// a sloping tunnel: rails, steps or a slide; ride is the name of a thing that runs along it
export function slope(name, x0, y0, x1, y1, h, o = {}) {
  const c = o.cols || ['#6a625a', '#776e66', '#5a534d'], z = [-4, 4]; NOW.G.holeP([[x0, y0], [x1, y1], [x1, y1 + h], [x0, y0 + h]], z[0], z[1]); const N = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 1.2)), a = Math.atan2(y1 - y0, x1 - x0), my = Math.min(y0, y1);
  C.build(b => { poly(b, [[x0, y0, z[0]], [x1, y1, z[0]], [x1, y1, z[1]], [x0, y0, z[1]]], c[0], [x0, my - 90, 0]); poly(b, [[x0, y0 + h, z[0]], [x1, y1 + h, z[0]], [x1, y1 + h, z[1]], [x0, y0 + h, z[1]]], c[2], [x0, my + 190, 0]); poly(b, [[x0, y0, z[0]], [x1, y1, z[0]], [x1, y1 + h, z[0]], [x0, y0 + h, z[0]]], c[1], [x0, y0, -60]);
    for (let i = 0; i < N; i++) { const u = (i + .5) / N, x = lerp(x0, x1, u), y = lerp(y0, y1, u); if (o.steps) b.box(Math.abs(x1 - x0) / N + .02, .3, 2.6, x, y - .1, -1.6, o.steps); else if (o.rail) b.box(.24, .1, 1.6, x, y + .02, -1.6, '#6a4a30', { rz: a }); if (i % 4 === 1) { b.box(.4, .14, .14, x, y + h - .24, -3.6, '#ffe9b0', { glow: 2.2 }); if (o.prop) { b.box(.24, h - .1, .24, x, y + .05, -3.6, o.prop); b.box(.24, h - .1, .24, x, y + .05, -.1 - .3, o.prop); b.box(.26, .26, 3.8, x, y + h - .3, -2, o.prop); } } }
    if (o.rail) for (const e of [-2.1, -1.1]) b.bar([x0, y0 + .16, e], [x1, y1 + .16, e], .04, '#8f979d', M); if (o.slide) { for (const e of [-2.4, -.8]) b.bar([x0, y0 + .5, e], [x1, y1 + .5, e], .09, o.slide); poly(b, [[x0, y0 + .2, -2.4], [x1, y1 + .2, -2.4], [x1, y1 + .2, -.8], [x0, y0 + .2, -.8]], o.slide, [x0, my - 90, 0]); } });
  lightRoom(Math.min(x0, x1), Math.max(x0, x1), my, Math.max(y0, y1) + h, o.light || L.warm, .85, false);
  if (o.ride) for (let i = 0; i < (o.n ?? 1); i++) { const m = mover(C.s, o.ride, o.tint || '#fff', { mat: matKit }); m.frustumCulled = false; const len = Math.hypot(x1 - x0, y1 - y0); moving.push(t => { let u = ((t * (o.v ?? 2.4) / len + i / (o.n ?? 1)) % 1 + 1) % 1; if (o.back) u = Math.abs(u * 2 - 1); m.position.set(lerp(x0, x1, .04 + u * .92), lerp(y0, y1, .04 + u * .92) + (o.dy ?? .2), -1.6); m.rotation.z = a; }); }
  if (o.who) for (let i = 0; i < (o.m ?? 3); i++) { const u = (i + .4) / (o.m ?? 3), v = Math.min(.98, u + .14); C.who(nm(o.who, i), lerp(x0, x1, u), lerp(y0, y1, u) + (o.steps ? .2 : .1), -.6, { act: 'walk', where: name, note: nm(o.note || '', i), to: [lerp(x0, x1, v), lerp(y0, y1, v) + (o.steps ? .2 : .1), -.6], tool: nm(o.tool || '', i) }); }
  rooms.push({ deck: '', x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: z[0], z1: z[1], y: my, h: Math.abs(y1 - y0) + h, name, open: 1 });
}

// hands the digger a set of tools directly, for a model that is dug and built with it from the start
export const useC = c => { C = c; DUG.length = 0; };
// opens the digger for one model
export const dig = (f, title = 'Deeper down') => c => { C = c; DUG.length = 0; DUG.title = title; c.zone = 'M'; if (NOW.G) f(c); };

// ---- shared furniture for the deep
D('dgKeg', b => { b.box(2.0, .3, .7, 0, 0, 0, WD2); for (const x of [-.5, .5]) { b.cyl(.44, .44, .9, x, .74, 0, '#a8743c', { rx: H, mid: 1, seg: 14 }); for (const z of [-.3, .3]) b.cyl(.455, .455, .06, x, .74, z, '#5a5f64', { rx: H, mid: 1, seg: 14 }); b.cyl(.03, .03, .14, x, .46, .5, '#d8a84a', { rx: H, mid: 1, seg: 6 }); } b.cyl(.44, .44, .9, 0, 1.5, 0, '#a8743c', { rx: H, mid: 1, seg: 14 }); for (const z of [-.3, .3]) b.cyl(.455, .455, .06, 0, 1.5, z, '#5a5f64', { rx: H, mid: 1, seg: 14 }); });
D('dgLamp', b => { b.bar([0, 0, 0], [0, -.5, 0], .012, DK, { seg: 3 }); b.cyl(.06, .26, .16, 0, -.66, 0, '#3a5a4a', { seg: 12 }); b.sph(.09, 0, -.68, 0, '#fff0c8', { glow: 2.2, seg: 8 }); });
D('dgStage', b => { b.box(7, .5, 3.4, 0, 0, 0, WD); b.box(7.1, .1, .1, 0, .42, 1.7, '#d8a84a', M); for (const e of [-1, 1]) { seq(5, i => b.box(.22, 3.2, .16, e * (3.4 - i * .2), .5, -1.2 + (i % 2) * .1, i % 2 ? '#a8242e' : '#8a1a24')); } b.box(7, .5, .2, 0, 3.4, -1.1, '#a8242e'); seq(12, i => b.sph(.12, -3.2 + i * .58, 3.4, -.98, '#d8a84a', { seg: 5 })); seq(7, i => b.sph(.07, -3 + i, .56, 1.6, '#fff0c0', { glow: 1.8, seg: 5 })); });
D('dgSeats', b => { seq(4, i => { const x = -.9 + i * .6; b.box(.52, .1, .46, x, .38, 0, '#a8242e'); b.box(.52, .6, .1, x, .42, .24, '#a8242e'); b.box(.06, .6, .5, x - .29, 0, 0, WD2); }); b.box(.06, .6, .5, 1.21, 0, 0, WD2); });
D('dgBowl', b => { b.box(1.1, .06, 6.4, 0, 0, 0, '#d8a860'); for (const e of [-.68, .68]) b.box(.2, .04, 6.4, e, 0, 0, DK); for (const e of [-.82, .82]) b.box(.1, .3, 6.4, e, 0, 0, '#7a4a2a'); seq(10, i => { const r = i < 1 ? 0 : i < 3 ? 1 : i < 6 ? 2 : 3, k = i - [0, 1, 3, 6][r]; const x = (k - r / 2) * .24, z = -2.3 - r * .2; b.cyl(.03, .06, .3, x, .06, z, '#fbfaf5', { seg: 7 }); b.sph(.045, x, .4, z, '#fbfaf5', { seg: 6 }); b.cyl(.036, .036, .03, x, .32, z, '#d8262a', { seg: 7 }); }); b.sph(.12, .1, .18, .6, '#2f4a9a', { seg: 9 }); });
D('dgForge', b => { b.box(2.4, .8, 1.2, 0, 0, 0, '#6a5a50'); b.box(1.7, .12, .8, 0, .78, .05, '#ff7a2a', { glow: 1.7 }); seq(8, i => b.rock(.12, -.7 + i * .2, .9, .05 + (i % 2) * .2, i % 2 ? '#ffb04a' : '#3a2a24', i % 2 ? { glow: 1.6 } : {})); b.cyl(.5, 1.1, 1.0, 0, 2.0, -.1, '#5a4a42', { seg: 4, ry: PI / 4 }); b.box(.6, 2.2, .5, 0, 2.9, -.2, '#6a5a50'); });
D('dgTank', b => { b.cyl(.9, .9, 2.4, 0, .3, 0, '#c9d2d6', { ...M, seg: 18 }); b.sph(.9, 0, 2.7, 0, '#c9d2d6', { ...M, half: 1, sy: .4, seg: 18 }); for (const y of [.7, 1.6, 2.4]) b.cyl(.92, .92, .06, 0, y, 0, '#8d969b', { ...M, seg: 18 }); b.cyl(.16, .16, .1, 0, 1.4, .92, '#fbfaf5', { rx: H, mid: 1, seg: 12 }); b.cyl(.06, .06, .8, .5, 2.8, 0, '#8d969b', M); for (const x of [-.6, .6]) b.box(.14, .4, .14, x, 0, .5, DK); });
D('dgCart', b => { b.box(1.6, .1, .9, 0, .4, 0, DK); b.box(1.7, .7, 1.0, 0, .5, 0, '#fff', T); b.box(1.5, .06, .8, 0, 1.16, 0, '#3a3430'); for (const x of [-.5, .5]) for (const z of [-.44, .44]) b.cyl(.2, .2, .08, x, .2, z, '#5a6064', { ...M, rx: H, mid: 1, seg: 10 }); seq(9, i => b.rock(.2, -.6 + (i % 5) * .3, 1.18, (i % 3 - 1) * .24, ['#8a8078', '#e8c04a', '#6d655d'][i % 3])); });
D('dgLad', b => { for (const x of [-.24, .24]) b.bar([x, 0, .5], [x, 3.4, 0], .035, '#c8a060', { seg: 4 }); seq(9, i => b.box(.48, .05, .05, 0, .3 + i * .36, .46 - i * .053, '#c8a060')); });
